import React, { useState, useEffect, useRef } from 'react';
import {
  Mic, PhoneOff, Volume2, VolumeX, Send,
  CheckCircle2, RefreshCw, Settings, User, CloudSun,
  Play, Square, MapPin, Sprout
} from 'lucide-react';
import { api } from '../api';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocation } from '../context/LocationContext';
import CustomAgriLogo from './CustomAgriLogo';
import AiMessageContent from './AiMessageContent';
import {
  unlockAudioOutput,
  getSharedAudioElement,
  startMicRecorder,
  speakWithBrowserChunks,
  stopBrowserSpeech,
} from '../utils/audioRecorder';

const SARVAM_SPEAKERS = [
  { id: 'shubh', label: 'Shubh (Natural Male)' },
  { id: 'priya', label: 'Priya (Natural Female)' },
  { id: 'neha', label: 'Neha (Warm Female)' },
  { id: 'ritu', label: 'Ritu (Clear Female)' },
  { id: 'kavya', label: 'Kavya (Expressive Female)' },
  { id: 'aditya', label: 'Aditya (Warm Male)' },
  { id: 'dev', label: 'Dev (Clear Male)' },
  { id: 'rahul', label: 'Rahul (Conversational Male)' },
];

export default function VoiceAssistant({ variant = 'compact' }) {
  const { currentLanguageObj, languages, setLanguage } = useLanguage();
  const { location } = useLocation();

  const [voiceConfig, setVoiceConfig] = useState(null);
  const [farmerContext, setFarmerContext] = useState(null);
  const [messages, setMessages] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(
    currentLanguageObj?.code || 'en'
  );

  useEffect(() => {
    if (currentLanguageObj?.code && currentLanguageObj.code !== selectedLanguage) {
      setSelectedLanguage(currentLanguageObj.code);
    }
  }, [currentLanguageObj?.code]);
  const [isMuted, setIsMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [voiceSessionActive, setVoiceSessionActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [liveSpeechText, setLiveSpeechText] = useState('');
  const [lastAiResponseText, setLastAiResponseText] = useState('');

  // Optional session keys for Gemini & Sarvam AI + optional Render Backend URL override
  const [sarvamKey, setSarvamKey] = useState(
    () => sessionStorage.getItem('agriwise_sarvam_key') || localStorage.getItem('agriwise_sarvam_key') || ''
  );
  const [sarvamSpeaker, setSarvamSpeaker] = useState(
    () => sessionStorage.getItem('agriwise_sarvam_speaker') || localStorage.getItem('agriwise_sarvam_speaker') || 'shubh'
  );
  const [backendUrlOverride, setBackendUrlOverride] = useState(() => {
    try { return localStorage.getItem('agriwise_api_base_url') || ''; } catch { return ''; }
  });
  const [geminiKey, setGeminiKey] = useState(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem('agriwise_llm_config') || localStorage.getItem('agriwise_llm_config') || '{}'
      );
      return saved.provider === 'gemini' ? (saved.apiKey || '') : '';
    } catch {
      return '';
    }
  });

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const micRecorderRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const sessionActiveRef = useRef(false);
  const isMutedRef = useRef(isMuted);
  const voiceConfigRef = useRef(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, transcribing]);

  useEffect(() => {
    loadConfigAndContext();
    return () => {
      stopAllAudioAndStreams();
    };
  }, [location?.city, location?.state]);

  const stopAllAudioAndStreams = () => {
    sessionActiveRef.current = false;
    isSpeakingRef.current = false;
    setMicLevel(0);
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
    if (micRecorderRef.current) {
      try { micRecorderRef.current.cancel(); } catch {}
      micRecorderRef.current = null;
    }
    try {
      const audio = getSharedAudioElement();
      audio.pause();
    } catch {}
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const loadConfigAndContext = async () => {
    try {
      const locLabel = location?.city ? `${location.city}, ${location.state}` : 'Meerut, Uttar Pradesh';
      const [cfg, ctx] = await Promise.all([
        api.getVoiceConfig().catch(() => null),
        api.getVoiceFarmerContext(locLabel, location?.latitude, location?.longitude).catch(() => null),
      ]);

      if (cfg) {
        voiceConfigRef.current = cfg;
        setVoiceConfig(cfg);
      } else {
        voiceConfigRef.current = null;
      }
      if (ctx) setFarmerContext(ctx);

      const farmerName = (ctx?.farmer_name || 'Ramesh Patel').replace(/\(.*?\)/g, '').trim();
      const isHindi = selectedLanguage === 'hi';
      const greetingMsg = isHindi
        ? `नमस्ते **${farmerName}** जी! मैं आपका **रक्षक AI** वॉइस सहायक हूँ (**${locLabel}**)।\n\nमाइक बटन दबाकर हिंदी या अंग्रेजी में बोलें — बोलने के बाद अपने-आप या लाल बटन दबाने पर जवाब आवाज़ में मिलेगा।`
        : `Namaste **${farmerName}** ji! I am your **Rakshak AI** Voice Copilot for **${locLabel}**.\n\nTap the microphone button and speak in Hindi or English — your voice is processed directly via Sarvam AI and answered aloud.`;

      setMessages([
        {
          id: 'welcome-1',
          sender: 'agent',
          text: greetingMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setLastAiResponseText(greetingMsg);
    } catch (err) {
      console.warn('Error loading voice assistant config:', err);
    }
  };

  const handleSaveVoiceKeys = () => {
    const cleanSarvam = sarvamKey.trim();
    const cleanGemini = geminiKey.trim();
    try {
      if (cleanSarvam) {
        sessionStorage.setItem('agriwise_sarvam_key', cleanSarvam);
        localStorage.setItem('agriwise_sarvam_key', cleanSarvam);
      } else {
        sessionStorage.removeItem('agriwise_sarvam_key');
        localStorage.removeItem('agriwise_sarvam_key');
      }
      sessionStorage.setItem('agriwise_sarvam_speaker', sarvamSpeaker);
      localStorage.setItem('agriwise_sarvam_speaker', sarvamSpeaker);

      if (cleanGemini) {
        const serialized = JSON.stringify({ provider: 'gemini', apiKey: cleanGemini });
        sessionStorage.setItem('agriwise_llm_config', serialized);
        localStorage.setItem('agriwise_llm_config', serialized);
      } else if (!cleanSarvam) {
        sessionStorage.removeItem('agriwise_llm_config');
        localStorage.removeItem('agriwise_llm_config');
      } else {
        const serialized = JSON.stringify({ provider: 'sarvam', apiKey: cleanSarvam });
        sessionStorage.setItem('agriwise_llm_config', serialized);
        localStorage.setItem('agriwise_llm_config', serialized);
      }
    } catch {
      // ignore storage errors
    }
    api.setBackendUrlOverride(backendUrlOverride);
    setConnectionError(null);
    setShowConfigDrawer(false);
    loadConfigAndContext();
  };

  const hasSarvamVoice = Boolean(voiceConfig?.has_sarvam || sarvamKey.trim().length > 10);
  const hasGeminiBrain = Boolean(voiceConfig?.has_gemini || geminiKey.trim().length > 10);

  // Stop active Sarvam recording and send WAV to STT -> AI -> TTS
  const finishSarvamRecordingAndSend = async () => {
    const recorder = micRecorderRef.current;
    micRecorderRef.current = null;
    sessionActiveRef.current = false;
    setVoiceSessionActive(false);
    setMicLevel(0);

    if (!recorder) return;

    setTranscribing(true);
    setConnectionError(null);
    try {
      const { blob, filename } = await recorder.stop();
      if (!blob) {
        setConnectionError('No audio captured. Please speak closer to your microphone and try again.');
        return;
      }

      const sttRes = await api.transcribeVoiceAudio(
        blob,
        selectedLanguage,
        {
          sarvam_api_key: sarvamKey.trim() || undefined,
          gemini_api_key: geminiKey.trim() || undefined,
        },
        filename
      );

      if (sttRes?.success && sttRes.transcript) {
        setTranscribing(false);
        await handleSendTextMessage(sttRes.transcript);
      } else if (sttRes?.requires_setup || sttRes?.network_error) {
        setTranscribing(false);
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRec) {
          setConnectionError(
            sttRes?.network_error
              ? 'Sarvam AI voice server is unreachable (network/DNS issue). Switched to browser voice — speak now.'
              : 'Server Sarvam/Gemini key is not loaded yet (restart backend server or set SARVAM_API_KEY). Switching to browser speech...'
          );
          startBrowserSpeechLoop(SpeechRec);
        } else {
          setConnectionError(
            sttRes?.error ||
              'SARVAM_API_KEY is not active on the backend server. Restart `npm run dev` (or add SARVAM_API_KEY in Render env / Voice Settings).'
          );
        }
      } else {
        setConnectionError(
          sttRes?.error ||
            'Could not hear clear speech. Speak loudly after tapping the mic, or type your question below.'
        );
      }
    } catch (err) {
      setConnectionError(err?.message || 'Voice transcription failed. Please verify backend connection.');
    } finally {
      setTranscribing(false);
    }
  };

  // Start Mic Recording (Prefer Sarvam AI saaras:v3 WAV STT; fallback to browser SpeechRecognition)
  const handleStartCall = async () => {
    // 1. Unlock HTMLAudioElement & speechSynthesis on synchronous click gesture
    unlockAudioOutput();
    handleStopSpeaking();
    setConnectionError(null);
    setLiveSpeechText('');

    // Re-check voice config if it wasn't loaded yet or server keys weren't detected earlier
    let cfg = voiceConfigRef.current || voiceConfig;
    if (!cfg || (!cfg.has_sarvam && !cfg.has_gemini)) {
      const freshCfg = await api.getVoiceConfig().catch(() => null);
      if (freshCfg) {
        cfg = freshCfg;
        voiceConfigRef.current = freshCfg;
        setVoiceConfig(freshCfg);
      }
    }
    const canUseServerStt = Boolean(
      cfg?.has_sarvam ||
      cfg?.has_gemini ||
      sarvamKey.trim().length > 10 ||
      geminiKey.trim().length > 10
    );

    // 2. Primary Path: Direct WAV Microphone Capture -> Sarvam AI saaras:v3 STT (works reliably in every browser)
    if (canUseServerStt) {
      try {
        const recHandle = await startMicRecorder({
          onLevel: (rms) => setMicLevel(rms),
          onAutoSilence: () => {
            if (micRecorderRef.current && sessionActiveRef.current) {
              finishSarvamRecordingAndSend();
            }
          },
          autoSilenceMs: 1700,
        });

        micRecorderRef.current = recHandle;
        sessionActiveRef.current = true;
        setVoiceSessionActive(true);
        return;
      } catch (micErr) {
        console.warn('Mic recorder error, checking Web Speech fallback:', micErr);
        if (micErr?.name === 'NotAllowedError' || micErr?.name === 'PermissionDeniedError') {
          setConnectionError('Microphone permission denied. Please allow mic access in your browser address bar.');
          return;
        }
      }
    }

    // 3. Fallback Path: Browser Web SpeechRecognition (when no server STT key is configured)
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setConnectionError('Speech recognition is unavailable in this browser. Open ⚙️ Settings above to add a Sarvam AI key, or type below.');
      return;
    }

    startBrowserSpeechLoop(SpeechRec, cfg);
  };

  const startBrowserSpeechLoop = (SpeechRec, resolvedCfg = voiceConfigRef.current) => {
    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
        recognitionRef.current = null;
      }

      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      const activeLangObj = (languages || []).find((l) => l.code === selectedLanguage);
      rec.lang = activeLangObj?.speechCode || (selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN');
      let accumulated = '';

      rec.onstart = () => {
        sessionActiveRef.current = true;
        setVoiceSessionActive(true);
      };

      rec.onresult = (event) => {
        if (isSpeakingRef.current) return;
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const trans = event.results[i][0].transcript;
          if (event.results[i].isFinal) final += trans;
          else interim += trans;
        }

        const currentLive = (final || interim).trim();
        if (currentLive) setLiveSpeechText(currentLive);
        if (final && final.trim()) accumulated = (accumulated + ' ' + final.trim()).trim();

        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          const textToSubmit = (accumulated || currentLive).trim();
          if (textToSubmit && textToSubmit.length >= 2 && !isSpeakingRef.current) {
            setLiveSpeechText('');
            accumulated = '';
            sessionActiveRef.current = false;
            setVoiceSessionActive(false);
            if (recognitionRef.current) {
              try { recognitionRef.current.abort(); } catch {}
              recognitionRef.current = null;
            }
            handleSendTextMessage(textToSubmit);
          }
        }, 1250);
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setConnectionError('Microphone permission blocked by browser settings.');
          sessionActiveRef.current = false;
          setVoiceSessionActive(false);
        } else if (event.error === 'network') {
          const isLocal =
            typeof window !== 'undefined' &&
            (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
          const hasRemoteBackend = api.hasConfiguredRemoteBackend();
          const activeCfg = resolvedCfg || voiceConfigRef.current;
          const sarvamAvailableNow = Boolean(activeCfg?.has_sarvam || sarvamKey.trim().length > 10);
          const msg = !activeCfg && !isLocal && !hasRemoteBackend
            ? 'Live site has no Backend API URL configured (VITE_API_BASE_URL is missing on Vercel), and browser speech is blocked/offline. Open ⚙️ Settings to paste your Render backend URL, or type below.'
            : !activeCfg && !isLocal && hasRemoteBackend
              ? `Could not reach backend server (${api.getEffectiveApiBase()} — Render may be waking up or offline) and browser speech is blocked. Wait 30s and tap Mic again, or type below.`
              : !activeCfg && !sarvamKey.trim()
                ? 'Local backend server is unreachable and browser Web Speech is offline/blocked. Ensure backend is running (`npm run dev`), or type below.'
                : !sarvamAvailableNow
                  ? 'Browser speech is blocked (Brave/offline) and SARVAM_API_KEY is not set on Render yet. Tap ⚙️ Settings to paste your Sarvam key (`sk_...`) or set it on Render, or type below (AI text chat works!).'
                  : 'Network error: neither Sarvam AI nor browser speech could connect. Check your internet connection or type below.';
          setConnectionError(msg);
          sessionActiveRef.current = false;
          setVoiceSessionActive(false);
        }
      };

      rec.onend = () => {
        if (sessionActiveRef.current && recognitionRef.current && !isSpeakingRef.current) {
          try { rec.start(); } catch {}
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setConnectionError('Could not start browser speech recognition.');
      sessionActiveRef.current = false;
      setVoiceSessionActive(false);
    }
  };

  const handleEndCall = () => {
    if (micRecorderRef.current) {
      finishSarvamRecordingAndSend();
      return;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
    sessionActiveRef.current = false;
    setVoiceSessionActive(false);
    setLiveSpeechText('');
    setMicLevel(0);
  };

  const handleStopSpeaking = () => {
    stopBrowserSpeech();
    try {
      const audio = getSharedAudioElement();
      audio.pause();
      audio.currentTime = 0;
    } catch {}
    isSpeakingRef.current = false;
    setIsSpeaking(false);
  };

  const speakWithBrowser = (text) => {
    if (!('speechSynthesis' in window) || isMutedRef.current) return;
    speakWithBrowserChunks(text, {
      onStart: () => {
        isSpeakingRef.current = true;
        setIsSpeaking(true);
      },
      onEnd: () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      },
      onError: () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      },
    });
  };

  const playAiVoiceReply = async (replyText) => {
    if (isMutedRef.current || !replyText) return;

    const shouldTrySarvam = Boolean(
      voiceConfig?.has_sarvam || sarvamKey.trim().length > 10 || voiceConfig === null
    );

    if (shouldTrySarvam) {
      try {
        const ttsRes = await api.synthesizeVoiceSpeech(replyText, {
          language: selectedLanguage,
          speaker: sarvamSpeaker,
          sarvam_api_key: sarvamKey.trim() || undefined,
        });
        if (ttsRes?.success && ttsRes?.audio_base64) {
          const audio = getSharedAudioElement();
          audio.src = ttsRes.audio_base64;
          isSpeakingRef.current = true;
          setIsSpeaking(true);

          audio.onended = () => {
            isSpeakingRef.current = false;
            setIsSpeaking(false);
          };
          audio.onerror = () => {
            isSpeakingRef.current = false;
            setIsSpeaking(false);
            speakWithBrowser(replyText);
          };

          await audio.play();
          return;
        }
      } catch (err) {
        console.warn('Sarvam audio playback fallback to browser speech:', err);
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      }
    }

    speakWithBrowser(replyText);
  };

  const handleSendTextMessage = async (queryText = textInput) => {
    const q = (queryText || '').trim();
    if (!q) return;

    unlockAudioOutput();
    setConnectionError(null);

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setTextInput('');
    setLoading(true);

    try {
      const activeLocLabel = location?.city ? `${location.city}, ${location.state}` : (farmerContext?.location || 'Meerut, Uttar Pradesh');
      const historySlice = messages.slice(-6).map((m) => ({
        sender_role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

      const res = await api.chatAssistant(q, null, {
        location: activeLocLabel,
        latitude: location?.latitude,
        longitude: location?.longitude,
        language: selectedLanguage,
        active_crops: farmerContext?.standing_crops || [],
        history: historySlice,
        llm_provider: geminiKey.trim() ? 'gemini' : (sarvamKey.trim() ? 'sarvam' : undefined),
        llm_api_key: geminiKey.trim() || sarvamKey.trim() || undefined,
      });

      const replyText = res?.response || res?.reply || 'Analysis completed for your query.';
      setMessages((prev) => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          sender: 'agent',
          text: replyText,
          sources: res?.sources || [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setLastAiResponseText(replyText);
      await playAiVoiceReply(replyText);
    } catch (err) {
      console.error(err);
      setConnectionError(err?.message || 'Error processing question. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const activeCity = location?.city || 'Meerut';
  const quickQuestions = [
    { label: `${activeCity} Weather`, q: selectedLanguage === 'hi' ? `${activeCity} में मौसम कैसा रहेगा?` : `What is the weather forecast for ${activeCity}?` },
    { label: 'Wheat NPK & Rust', q: selectedLanguage === 'hi' ? 'शरबती गेहूं में खाद और पीला रतुआ से बचाव का तरीका बताएं।' : 'What is the NPK fertilizer and yellow rust treatment for Wheat?' },
    { label: 'Tomato Blight Care', q: selectedLanguage === 'hi' ? 'टमाटर की पत्तियों पर भूरे धब्बे हैं, इसका क्या इलाज है?' : 'Brown spots on tomato leaves. What is the remedy for early blight?' },
  ];

  const hasUserQuery = messages.some((m) => m.sender === 'user');
  const showVoiceDock = voiceSessionActive || (!hasUserQuery && !transcribing && !loading);
  const visibleMessages = hasUserQuery
    ? messages.filter((m) => m.id !== 'welcome-1' && m.sender === 'agent')
    : messages;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      maxHeight: variant === 'full' ? '690px' : '100%',
      minHeight: variant === 'full' ? '560px' : 0,
      background: '#FFFFFF',
      borderRadius: variant === 'full' ? '18px' : '0px',
      overflow: 'hidden',
      border: variant === 'full' ? '1px solid rgba(24, 27, 24, 0.09)' : 'none',
      boxShadow: variant === 'full' ? 'var(--shadow-sm)' : 'none'
    }}>
      {/* 1. Compact Header (Gemini & Sarvam AI Engine) */}
      <div style={{
        background: variant === 'full' ? '#EAF6EC' : '#F8FBF9',
        color: variant === 'full' ? '#1D221B' : '#254D31',
        padding: variant === 'full' ? '12px 18px' : '8px 14px',
        borderBottom: '1px solid #C6E3CB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        gap: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <Mic size={15} color={variant === 'full' ? '#B45309' : '#2F6B3E'} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#1D221B' }}>Gemini & Sarvam Voice</span>
            <span style={{
              background: (hasGeminiBrain || hasSarvamVoice) ? '#FFFFFF' : '#FDF3D7',
              border: (hasGeminiBrain || hasSarvamVoice) ? '1px solid #96CFA3' : '1px solid #E9C46A',
              color: '#1D2B20',
              fontSize: '0.6rem',
              fontWeight: 800,
              padding: '1px 7px',
              borderRadius: '999px'
            }}>
              {hasSarvamVoice ? 'Sarvam Bulbul v3' : hasGeminiBrain ? 'Gemini Live' : 'Hybrid Voice'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <select
            data-no-translate="true"
            value={selectedLanguage}
            onChange={(e) => {
              const code = e.target.value;
              setSelectedLanguage(code);
              setLanguage(code);
            }}
            aria-label="Voice assistant language"
            style={{
              background: '#FFFFFF',
              color: '#1D221B',
              border: '1px solid #C6E3CB',
              borderRadius: '999px',
              padding: '3px 8px',
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {(languages || []).map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            title={isMuted ? 'Unmute voice' : 'Mute voice'}
            style={{
              background: '#FFFFFF',
              color: isMuted ? '#DC2626' : '#254D31',
              border: '1px solid #C6E3CB',
              borderRadius: '8px',
              padding: '5px',
              cursor: 'pointer',
              display: 'flex'
            }}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          <button
            type="button"
            onClick={() => setShowConfigDrawer(!showConfigDrawer)}
            title="Configure Gemini & Sarvam AI Keys"
            style={{
              background: showConfigDrawer ? '#FDF3D7' : '#FFFFFF',
              color: showConfigDrawer ? '#9A6309' : '#254D31',
              border: showConfigDrawer ? '1px solid #E9C46A' : '1px solid #C6E3CB',
              borderRadius: '8px',
              padding: '5px',
              cursor: 'pointer',
              display: 'flex'
            }}
          >
            <Settings size={14} />
          </button>
        </div>
      </div>

      {/* 2. Synced Telemetry Strip (full mode) */}
      {variant === 'full' && (
        <div style={{
          background: '#F6F8F1',
          borderBottom: '1px solid rgba(24, 27, 24, 0.06)',
          padding: '7px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.73rem',
          color: '#374151',
          flexShrink: 0,
          flexWrap: 'wrap',
          gap: '6px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={12} color="#4B915C" />
              <strong>{location?.city ? `${location.city}, ${location.state}` : (farmerContext?.location || 'Meerut, Uttar Pradesh')}</strong>
            </span>
            <span style={{ color: '#9CA3AF' }}>•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Sprout size={12} color="#4B915C" />
              <strong>{farmerContext?.dynamic_variables?.primary_crops || 'ICAR Advisory'}</strong>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#0369A1', fontWeight: 700 }}>
            <CloudSun size={13} />
            <span>{farmerContext?.current_temperature ? `${farmerContext.current_temperature}°C • ${farmerContext.weather_condition}` : 'Live Telemetry'}</span>
          </div>
        </div>
      )}

      {/* 3. Gemini & Sarvam AI Settings Drawer */}
      {showConfigDrawer && (
        <div style={{
          background: '#FFFBEB',
          borderBottom: '1px solid #F2DC9B',
          padding: '10px 14px',
          fontSize: '0.74rem',
          color: '#78350F',
          flexShrink: 0
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800 }}>Gemini AI, Sarvam AI & Backend Settings</span>
            <span style={{ fontSize: '0.68rem', color: voiceConfig ? '#4B915C' : '#B45309', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={12} /> {voiceConfig ? 'Backend Linked' : `API: ${api.getEffectiveApiBase()}`}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <input
              type="url"
              placeholder="Render Backend URL (e.g. https://agriwise-backend.onrender.com)"
              value={backendUrlOverride}
              onChange={(e) => setBackendUrlOverride(e.target.value)}
              style={{
                padding: '6px 9px',
                borderRadius: '8px',
                border: '1px solid #C98A1A',
                background: '#FFFFFF',
                fontSize: '0.73rem'
              }}
            />
            <input
              type="password"
              placeholder="Gemini API Key (AIza...) — Optional override"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              style={{
                padding: '6px 9px',
                borderRadius: '8px',
                border: '1px solid #C98A1A',
                background: '#FFFFFF',
                fontSize: '0.73rem'
              }}
            />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <input
                type="password"
                placeholder="Sarvam AI Key (sk_...) — Optional override"
                value={sarvamKey}
                onChange={(e) => setSarvamKey(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: '140px',
                  padding: '6px 9px',
                  borderRadius: '8px',
                  border: '1px solid #C98A1A',
                  background: '#FFFFFF',
                  fontSize: '0.73rem'
                }}
              />
              <select
                value={sarvamSpeaker}
                onChange={(e) => setSarvamSpeaker(e.target.value)}
                style={{
                  padding: '6px 8px',
                  borderRadius: '8px',
                  border: '1px solid #C98A1A',
                  background: '#FFFFFF',
                  fontSize: '0.72rem',
                  fontWeight: 600
                }}
              >
                {SARVAM_SPEAKERS.map((sp) => (
                  <option key={sp.id} value={sp.id}>{sp.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleSaveVoiceKeys}
                style={{
                  background: '#CBEAD1',
                  color: '#1D2B20',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Sleek Voice Orb & Live RMS Equalizer Dock (hidden once user completes speaking) */}
      {showVoiceDock && (
      <div style={{
        background: voiceSessionActive
          ? 'linear-gradient(180deg, #F6F8F1 0%, #FFFFFF 100%)'
          : 'linear-gradient(180deg, #F8FBF9 0%, #FFFFFF 100%)',
        padding: variant === 'compact' ? '10px 14px' : '16px 20px',
        borderBottom: '1px solid rgba(24, 27, 24, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        flexShrink: 0
      }}>
        <div style={{
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3.5px',
          marginBottom: '8px'
        }}>
          {[...Array(12)].map((_, i) => {
            const weights = [0.4, 0.7, 1.0, 0.6, 0.9, 1.1, 0.75, 0.95, 0.65, 1.0, 0.7, 0.45];
            const w = weights[i % weights.length];
            const dynamicH = voiceSessionActive
              ? Math.min(24, Math.max(5, Math.round(5 + micLevel * 180 * w)))
              : isSpeaking
                ? Math.round(10 + w * 11)
                : 4;

            return (
              <div
                key={i}
                style={{
                  width: '3.5px',
                  height: `${dynamicH}px`,
                  borderRadius: '999px',
                  background: isSpeaking
                    ? 'linear-gradient(180deg, #C98A1A 0%, #EF4444 100%)'
                    : voiceSessionActive
                      ? 'linear-gradient(180deg, #6EC081 0%, #6EC081 100%)'
                      : '#CBD5E1',
                  transition: 'height 0.08s ease',
                  animation: isSpeaking
                    ? `pulseWave ${0.45 + (i % 4) * 0.1}s infinite ease-in-out alternate`
                    : 'none'
                }}
              />
            );
          })}
        </div>

        {voiceSessionActive && liveSpeechText && (
          <div style={{
            background: '#EFF6FF',
            border: '1px solid #BFDBFE',
            borderRadius: '999px',
            padding: '2px 10px',
            marginBottom: '8px',
            fontSize: '0.72rem',
            color: '#1D4ED8',
            fontWeight: 700,
            maxWidth: '90%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            "{liveSpeechText}"
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
          <button
            type="button"
            onClick={() => {
              unlockAudioOutput();
              playAiVoiceReply(lastAiResponseText);
            }}
            disabled={!lastAiResponseText || isSpeaking}
            title="Play last AI voice response"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: !lastAiResponseText || isSpeaking ? '#E5E7EB' : '#CBEAD1',
              color: '#1D2B20',
              border: '2px solid #FFFFFF',
              cursor: !lastAiResponseText || isSpeaking ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Play size={16} fill="currentColor" />
          </button>

          <button
            type="button"
            onClick={voiceSessionActive ? handleEndCall : handleStartCall}
            disabled={transcribing || loading}
            title={voiceSessionActive ? 'Finish speaking & send' : 'Tap to speak'}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: voiceSessionActive
                ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)'
                : '#CBEAD1',
              border: voiceSessionActive ? '3px solid #FFFFFF' : '2px solid #7EC38D',
              boxShadow: voiceSessionActive
                ? '0 6px 16px rgba(239, 68, 68, 0.35)'
                : '0 6px 14px rgba(45, 106, 62, 0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: transcribing || loading ? 'wait' : 'pointer'
            }}
          >
            {transcribing || loading ? (
              <RefreshCw size={19} color={voiceSessionActive ? '#FFFFFF' : '#1D2B20'} className="animate-spin" />
            ) : voiceSessionActive ? (
              <PhoneOff size={19} color="#FFFFFF" />
            ) : (
              <Mic size={20} color="#1D2B20" />
            )}
          </button>

          <button
            type="button"
            onClick={handleStopSpeaking}
            disabled={!isSpeaking}
            title="Stop AI speaking"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: isSpeaking ? '#EF4444' : '#E5E7EB',
              color: '#FFFFFF',
              border: '2px solid #FFFFFF',
              cursor: isSpeaking ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Square size={15} fill="currentColor" />
          </button>
        </div>

        <div style={{ marginTop: '7px', textAlign: 'center', fontSize: '0.74rem', fontWeight: 700, color: voiceSessionActive ? '#DC2626' : '#4B915C' }}>
          {transcribing
            ? 'Transcribing voice via Sarvam AI...'
            : loading
              ? 'Generating AI response...'
              : isSpeaking
                ? 'Speaking response aloud...'
                : voiceSessionActive
                  ? (selectedLanguage === 'hi' ? 'सुन रहा हूँ — बोलने के बाद रुकें या लाल बटन दबाएं' : 'Recording mic — pause or tap red button to send')
                  : (selectedLanguage === 'hi' ? 'बोलने के लिए माइक दबाएं' : 'Tap mic to speak with Gemini & Sarvam Voice')}
        </div>

        {connectionError && (
          <div style={{
            marginTop: '8px',
            background: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#B91C1C',
            borderRadius: '8px',
            padding: '7px 10px',
            fontSize: '0.72rem',
            textAlign: 'center',
            maxWidth: '94%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span>{connectionError}</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {!hasSarvamVoice && (
                <button
                  type="button"
                  onClick={() => setShowConfigDrawer(true)}
                  style={{
                    background: '#FFFFFF',
                    color: '#991B1B',
                    border: '1px solid #FCA5A5',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Open ⚙️ Sarvam Key Settings
                </button>
              )}
              {!voiceConfig && (
                <button
                  type="button"
                  onClick={loadConfigAndContext}
                  style={{
                    background: '#DC2626',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Reconnect Backend
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      )}

      {/* 5. Transcript Feed */}
      <div style={{
        flex: '1 1 auto',
        minHeight: 0,
        overflowY: 'auto',
        padding: '12px 14px',
        background: '#F8FBF9',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {!showVoiceDock && connectionError && (
          <div style={{
            background: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#B91C1C',
            borderRadius: '10px',
            padding: '7px 10px',
            fontSize: '0.73rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexWrap: 'wrap'
          }}>
            <span style={{ flex: 1, minWidth: '180px' }}>{connectionError}</span>
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
              {!hasSarvamVoice && (
                <button
                  type="button"
                  onClick={() => setShowConfigDrawer(true)}
                  style={{
                    background: '#FFFFFF',
                    color: '#991B1B',
                    border: '1px solid #FCA5A5',
                    borderRadius: '999px',
                    padding: '3px 9px',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  ⚙️ Settings
                </button>
              )}
              <button
                type="button"
                onClick={handleStartCall}
                style={{
                  background: '#DC2626',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '3px 9px',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Speak Again
              </button>
            </div>
          </div>
        )}
        {visibleMessages.map((m, idx) => {
          if (m.sender === 'system') {
            return (
              <div key={m.id} style={{
                textAlign: 'center',
                fontSize: '0.68rem',
                color: '#4B915C',
                background: '#F6F8F1',
                border: '1px solid #C7DFC2',
                padding: '3px 10px',
                borderRadius: '999px',
                alignSelf: 'center',
                maxWidth: '92%'
              }}>
                {m.text}
              </div>
            );
          }

          const isUser = m.sender === 'user';
          const isFlashedAnswer = hasUserQuery && !isUser && idx === visibleMessages.length - 1;
          return (
            <div key={m.id} style={{
              display: 'flex',
              gap: '8px',
              alignSelf: isUser ? 'flex-end' : 'flex-start',
              maxWidth: hasUserQuery && !isUser ? '96%' : '88%',
              animation: isFlashedAnswer ? 'answerFlash 0.85s ease-out' : 'none',
            }}>
              {!isUser && (
                <div style={{
                  width: '26px', height: '26px', borderRadius: '8px', background: '#CBEAD1',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px'
                }}>
                  <CustomAgriLogo size={15} variant="icon" />
                </div>
              )}

              <div style={{
                background: isUser ? '#CBEAD1' : '#FFFFFF',
                color: isUser ? '#1D221B' : '#1F2937',
                padding: '9px 12px',
                borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
                border: isUser ? '1px solid #96CFA3' : '1px solid rgba(24, 27, 24, 0.09)',
                boxShadow: '0 2px 6px rgba(24, 27, 24, 0.03)',
                fontSize: '0.81rem'
              }}>
                <AiMessageContent text={m.text} inverted={isUser} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px', gap: '8px' }}>
                  <span style={{ fontSize: '0.62rem', color: isUser ? '#2F6B3E' : '#6B7280', fontWeight: isUser ? 600 : 400 }}>{m.timestamp}</span>
                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioOutput();
                        isSpeaking ? handleStopSpeaking() : playAiVoiceReply(m.text);
                      }}
                      style={{
                        background: isSpeaking ? '#FEE2E2' : '#F6F8F1',
                        border: isSpeaking ? '1px solid #FCA5A5' : '1px solid #C7DFC2',
                        color: isSpeaking ? '#B91C1C' : '#4B915C',
                        borderRadius: '999px',
                        padding: '2px 7px',
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                    >
                      {isSpeaking ? <Square size={9} fill="currentColor" /> : <Play size={9} fill="currentColor" />}
                      <span>{isSpeaking ? (selectedLanguage === 'hi' ? 'रोकें' : 'Stop') : (selectedLanguage === 'hi' ? 'सुनें' : 'Listen')}</span>
                    </button>
                  )}
                </div>
              </div>

              {isUser && (
                <div style={{
                  width: '26px', height: '26px', borderRadius: '8px', background: '#CBEAD1',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px'
                }}>
                  <User size={14} color="#1D2B20" />
                </div>
              )}
            </div>
          );
        })}

        {(loading || transcribing) && (
          <div style={{
            alignSelf: 'flex-start',
            background: '#FFFFFF',
            padding: '8px 12px',
            borderRadius: '12px',
            border: '1px solid rgba(24, 27, 24, 0.09)',
            fontSize: '0.78rem',
            color: '#4B5563',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <RefreshCw size={13} className="animate-spin" color="#4B915C" />
            <span>{transcribing ? 'Converting your speech via Sarvam AI...' : 'Thinking and generating voice reply...'}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 6. Quick Prompt Chips */}
      <div style={{
        padding: '6px 12px',
        background: '#FFFFFF',
        borderTop: '1px solid rgba(24, 27, 24, 0.04)',
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        flexShrink: 0
      }}>
        {quickQuestions.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendTextMessage(item.q)}
            style={{
              background: '#F6F8F1',
              border: '1px solid #C7DFC2',
              borderRadius: '999px',
              padding: '3px 9px',
              fontSize: '0.7rem',
              color: '#4B915C',
              cursor: 'pointer',
              fontWeight: 600,
              flexShrink: 0
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 7. Bottom Input Bar */}
      <div style={{ padding: '9px 12px', background: '#FFFFFF', borderTop: '1px solid rgba(24, 27, 24, 0.06)', flexShrink: 0 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: '#F9FAFB',
          border: '1.5px solid rgba(24, 27, 24, 0.12)',
          borderRadius: '14px',
          padding: '4px 6px'
        }}>
          <input
            type="text"
            placeholder={selectedLanguage === 'hi' ? 'यहाँ लिखें या माइक से पूछें...' : 'Type a question or use the mic above...'}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendTextMessage()}
            style={{
              flex: 1,
              padding: '6px 8px',
              border: 'none',
              fontSize: '0.82rem',
              outline: 'none',
              color: '#4B915C',
              background: 'transparent'
            }}
          />
          <button
            type="button"
            onClick={voiceSessionActive ? handleEndCall : handleStartCall}
            disabled={transcribing || loading}
            title={voiceSessionActive ? 'Finish speaking & send' : 'Ask by voice'}
            style={{
              width: '32px',
              height: '32px',
              background: voiceSessionActive ? '#EF4444' : '#F6F8F1',
              color: voiceSessionActive ? '#FFFFFF' : '#4B915C',
              border: voiceSessionActive ? 'none' : '1px solid rgba(45, 106, 62, 0.16)',
              borderRadius: '9px',
              cursor: transcribing || loading ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {voiceSessionActive ? <PhoneOff size={14} /> : <Mic size={14} />}
          </button>
          <button
            type="button"
            onClick={() => handleSendTextMessage()}
            disabled={!textInput.trim() || loading}
            style={{
              width: '32px',
              height: '32px',
              background: textInput.trim() && !loading ? '#CBEAD1' : '#D1D5DB',
              color: '#1D2B20',
              border: 'none',
              borderRadius: '9px',
              cursor: textInput.trim() && !loading ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Send size={14} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulseWave {
          0% { transform: scaleY(0.45); opacity: 0.65; }
          100% { transform: scaleY(1.25); opacity: 1; }
        }
        @keyframes answerFlash {
          0% {
            opacity: 0;
            transform: translateY(8px) scale(0.985);
            filter: drop-shadow(0 0 10px rgba(72, 142, 86, 0.35));
          }
          50% {
            opacity: 1;
            transform: translateY(0) scale(1.005);
            filter: drop-shadow(0 0 8px rgba(72, 142, 86, 0.2));
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: none;
          }
        }
      `}</style>
    </div>
  );
}
