import os
import shutil
import socket
import subprocess
import time
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from .config import settings


def _find_pg_bin(name: str) -> str | None:
    found = shutil.which(name)
    if found:
        return found
    for ver in ("18", "17", "16", "15", "14"):
        candidate = Path(rf"C:\Program Files\PostgreSQL\{ver}\bin\{name}.exe")
        if candidate.exists():
            return str(candidate)
    return None


def _ensure_local_postgres_running(db_url: str) -> None:
    """Start the project-local PostgreSQL cluster (.pgdata on port 5433) if needed."""
    if not ("127.0.0.1:5433" in db_url or "localhost:5433" in db_url):
        return

    pg_isready = _find_pg_bin("pg_isready")
    root_dir = Path(__file__).resolve().parent.parent.parent
    pgdata_dir = root_dir / ".pgdata"
    if not (pgdata_dir / "PG_VERSION").exists():
        return

    def _is_ready() -> bool:
        if pg_isready:
            res = subprocess.run(
                [pg_isready, "-h", "127.0.0.1", "-p", "5433", "-q"],
                timeout=3,
                check=False,
            )
            return res.returncode == 0
        try:
            with socket.create_connection(("127.0.0.1", 5433), timeout=0.4):
                return True
        except OSError:
            return False

    if _is_ready():
        return

    pg_ctl = _find_pg_bin("pg_ctl")
    if not pg_ctl:
        return

    # Keep log file OUTSIDE .pgdata so Windows fsync during crash recovery never locks on it
    log_file = root_dir / "postgres-local.log"
    try:
        creationflags = (
            getattr(subprocess, "DETACHED_PROCESS", 0)
            | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
            | getattr(subprocess, "CREATE_NO_WINDOW", 0)
        )
        subprocess.run(
            [pg_ctl, "-D", str(pgdata_dir), "-l", str(log_file), "-w", "-t", "20", "start"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=25,
            check=False,
            creationflags=creationflags,
        )
        for _ in range(20):
            if _is_ready():
                return
            time.sleep(0.25)
    except Exception:
        pass


is_sqlite = settings.DATABASE_URL.startswith("sqlite")
connect_args = {"check_same_thread": False} if is_sqlite else {}
engine_kwargs = {
    "connect_args": connect_args,
    "echo": False,
}
if not is_sqlite:
    _ensure_local_postgres_running(settings.DATABASE_URL)
    # Maintain healthy PostgreSQL connections across idle periods and cloud SSL drops
    engine_kwargs.update({
        "pool_pre_ping": True,
        "pool_recycle": 300,
        "pool_size": 10,
        "max_overflow": 20,
    })

engine = create_engine(
    settings.DATABASE_URL,
    **engine_kwargs,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
