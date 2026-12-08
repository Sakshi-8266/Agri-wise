/**
 * Browser Audio Capture, 16kHz PCM WAV Encoder, Silence VAD & Autoplay Unlocker
 * Ensures reliable Sarvam AI STT recording and immediate TTS playback across browsers.
 */

let sharedAudioEl = null;

/**
 * Unlocks HTMLAudioElement & Web Speech inside a synchronous user click handler
 * so async AI audio replies (2-4s later) are never blocked by browser autoplay policy.
 */
export function unlockAudioOutput() {
  try {
    if (!sharedAudioEl) {
      sharedAudioEl = new Audio();
    }
    // 1-sample silent WAV to unlock audio element on user gesture
    sharedAudioEl.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
    sharedAudioEl.volume = 0.01;
    const p = sharedAudioEl.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch {
    // ignore
  }
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  } catch {
    // ignore
  }
}

export function getSharedAudioElement() {
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
  }
  sharedAudioEl.volume = 1.0;
  return sharedAudioEl;
}

let browserSpeechSessionId = 0;

export function stopBrowserSpeech() {
  browserSpeechSessionId += 1;
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

function cleanTextForSpeech(text) {
  return String(text || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\|+/g, ', ')
    .replace(/[*#`_~•]+/g, ' ')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSpeechChunks(text, maxChars = 180) {
  if (!text) return [];
  if (text.length <= maxChars) return [text];

  const sentences = text.split(/(?<=[.।!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      let remaining = sentence;
      while (remaining.length > maxChars) {
        const cut = remaining.slice(0, maxChars);
        let splitAt = Math.max(cut.lastIndexOf(', '), cut.lastIndexOf('; '), cut.lastIndexOf(' '));
        if (splitAt < Math.floor(maxChars / 3)) splitAt = maxChars;
        chunks.push(remaining.slice(0, splitAt).trim());
        remaining = remaining.slice(splitAt).trim();
      }
      if (remaining) current = remaining;
    } else if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxChars) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks.filter(Boolean);
}

/**
 * Speaks long text sequentially in short sentence chunks so browsers (especially Chromium)
 * never silently truncate speech synthesis mid-answer.
 */
export function speakWithBrowserChunks(text, { lang, rate = 0.96, onStart, onEnd, onError } = {}) {
  if (!('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }

  stopBrowserSpeech();
  const sessionId = browserSpeechSessionId;

  try {
    window.speechSynthesis.resume();
  } catch {
    // ignore
  }

  const clean = cleanTextForSpeech(text);
  const chunks = splitSpeechChunks(clean, 180);
  if (!chunks.length) {
    if (onEnd) onEnd();
    return false;
  }

  const hasDevanagari = /[\u0900-\u097F]/.test(clean);
  const targetLang = lang || (hasDevanagari ? 'hi-IN' : 'en-IN');
  const voices = window.speechSynthesis.getVoices() || [];
  const matchedVoice =
    voices.find((v) => v.lang?.toLowerCase() === targetLang.toLowerCase()) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith(targetLang.split('-')[0])) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith('en'));

  let started = false;

  const playChunk = (index) => {
    if (sessionId !== browserSpeechSessionId) return;
    if (index >= chunks.length) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = targetLang;
    utterance.rate = rate;
    if (matchedVoice) utterance.voice = matchedVoice;

    utterance.onstart = () => {
      if (sessionId !== browserSpeechSessionId) return;
      if (!started) {
        started = true;
        if (onStart) onStart();
      }
    };
    utterance.onend = () => {
      if (sessionId !== browserSpeechSessionId) return;
      playChunk(index + 1);
    };
    utterance.onerror = () => {
      if (sessionId !== browserSpeechSessionId) return;
      if (onError) onError();
      else if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  };

  playChunk(0);
  return true;
}

function writeString(view, offset, str) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeMonoWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([view], { type: 'audio/wav' });
}

/**
 * Decodes recorded WebM/Ogg blob and resamples to 16kHz Mono PCM WAV
 * for universal compatibility with Sarvam AI saaras:v3 STT.
 */
export async function blobToWav16k(blob) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return { blob, filename: 'recording.webm' };

    const arrayBuf = await blob.arrayBuffer();
    const ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(arrayBuf);
    await ctx.close().catch(() => {});

    const targetRate = 16000;
    const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offline = new OfflineAudioContext(1, frameCount, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    const channelData = rendered.getChannelData(0);

    return {
      blob: encodeMonoWav(channelData, targetRate),
      filename: 'recording.wav',
    };
  } catch {
    return { blob, filename: 'recording.webm' };
  }
}

/**
 * Starts microphone recording with live RMS level telemetry and optional silence auto-stop.
 */
export async function startMicRecorder({ onLevel, onAutoSilence, autoSilenceMs = 1700 } = {}) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Microphone access requires a modern browser over HTTPS or localhost.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

  const mimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
  const supportedMime = mimeTypes.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  const recorder = supportedMime ? new MediaRecorder(stream, { mimeType: supportedMime }) : new MediaRecorder(stream);

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  let audioCtx = null;
  let rafId = null;
  let stopped = false;
  let detectedSpeech = false;
  let lastSpeechAt = Date.now();
  const startedAt = Date.now();

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (stopped) return;
        analyser.getByteTimeDomainData(dataArray);
        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const norm = (dataArray[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        if (onLevel) onLevel(rms);

        const now = Date.now();
        if (rms > 0.018) {
          detectedSpeech = true;
          lastSpeechAt = now;
        } else if (
          onAutoSilence &&
          detectedSpeech &&
          now - startedAt > 1100 &&
          now - lastSpeechAt > autoSilenceMs
        ) {
          onAutoSilence();
          return;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }
  } catch {
    // continue recording even if analyser fails
  }

  recorder.start(250);

  const stop = () =>
    new Promise((resolve) => {
      if (stopped) {
        resolve({ blob: null, filename: 'recording.wav', hadSpeech: false });
        return;
      }
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (audioCtx) audioCtx.close().catch(() => {});

      const finish = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const rawBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (rawBlob.size < 400) {
          resolve({ blob: null, filename: 'recording.wav', hadSpeech: detectedSpeech });
          return;
        }
        const wavRes = await blobToWav16k(rawBlob);
        resolve({ ...wavRes, hadSpeech: detectedSpeech });
      };

      if (recorder.state === 'inactive') {
        finish();
      } else {
        recorder.onstop = finish;
        try {
          recorder.stop();
        } catch {
          finish();
        }
      }
    });

  const cancel = () => {
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (audioCtx) audioCtx.close().catch(() => {});
    stream.getTracks().forEach((t) => t.stop());
    if (recorder.state !== 'inactive') {
      try { recorder.stop(); } catch {}
    }
  };

  return { stop, cancel };
}
