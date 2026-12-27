import React, { useState, useEffect, useRef } from 'react';
import {
  X, Minimize2, Maximize2, Send, ShieldCheck,
  MessageSquare, Mic, MicOff, RotateCcw, Play, Square,
  User, Copy, Check, Trash2
} from 'lucide-react';
import { api } from '../api';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocation } from '../context/LocationContext';
import CustomAgriLogo from './CustomAgriLogo';
import AiMessageContent from './AiMessageContent';
import WavyProgressLoader from './WavyProgressLoader';
import VoiceAssistant from './VoiceAssistant';
import {
  unlockAudioOutput,
  getSharedAudioElement,
  startMicRecorder,
  speakWithBrowserChunks,
  stopBrowserSpeech,
} from '../utils/audioRecorder';

export default function RakshakFabWidget() {
  const { t, currentLanguageObj, greeting } = useLanguage();
  const { location } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeMode, setActiveMode] = useState('chat'); // 'chat' | 'voice'
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [lastQuery, setLastQuery] = useState('');
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [farmerData, setFarmerData] = useState({ name: 'Ramesh Patel', farm: null, crops: [] });
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);

  const [isListening, setIsListening] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const recognitionRef = useRef(null);
  const micRecorderRef = useRef(null);

  const SPEECH_LANG_MAP = {
    hi: 'hi-IN', gu: 'gu-IN', pa: 'pa-IN', mr: 'mr-IN',
    te: 'te-IN', ta: 'ta-IN', bn: 'bn-IN', kn: 'kn-IN',
    ml: 'ml-IN', or: 'or-IN', en: 'en-IN'
  };
  const currentSpeechLang = SPEECH_LANG_MAP[currentLanguageObj?.code] || 'hi-IN';

  const startBrowserSpeechDictation = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorState('Microphone speech capture is not supported in this browser.');
      return false;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = currentSpeechLang;
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) setInput(transcript);
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        if (event?.error === 'network') {
          setErrorState('Browser speech was blocked (Brave/offline) and SARVAM_API_KEY is not active on Render yet. Switch to Voice Copilot ⚙️ Settings to paste your key or type below.');
        } else if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
          setErrorState('Microphone permission blocked by browser settings.');
        }
      };
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      return true;
    } catch {
      setIsListening(false);
      return false;
    }
  };

  const finishMicDictation = async () => {
    const rec = micRecorderRef.current;
    micRecorderRef.current = null;
    setIsListening(false);
    if (!rec) return;
    try {
      const { blob, filename } = await rec.stop();
      if (!blob) return;
      const sttRes = await api.transcribeVoiceAudio(
        blob,
        currentLanguageObj?.code || 'hi',
        { sarvam_api_key: sessionStorage.getItem('agriwise_sarvam_key') || localStorage.getItem('agriwise_sarvam_key') || undefined },
        filename
      );
      if (sttRes?.success && sttRes.transcript) {
        setInput(sttRes.transcript);
      } else if (sttRes?.requires_setup || sttRes?.network_error) {
        const started = startBrowserSpeechDictation();
        if (started) {
          setErrorState(
            sttRes?.network_error
              ? 'Sarvam voice server unreachable (network/DNS issue). Listening via browser mic...'
              : 'Server voice key not active (restart backend or set SARVAM_API_KEY). Listening via browser mic...'
          );
        } else {
          setErrorState(sttRes?.error || 'SARVAM_API_KEY is not active on the backend server. Restart the backend or configure your key in Voice Settings.');
        }
      } else {
        setErrorState(sttRes?.error || 'Could not capture clear speech.');
      }
    } catch (err) {
      setErrorState(err?.message || 'Voice transcription error.');
    }
  };

  const toggleSpeechRecognition = async () => {
    if (isListening) {
      if (micRecorderRef.current) {
        await finishMicDictation();
        return;
      }
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recHandle = await startMicRecorder({
        onAutoSilence: () => {
          if (micRecorderRef.current) finishMicDictation();
        },
        autoSilenceMs: 1600,
      });
      micRecorderRef.current = recHandle;
      setIsListening(true);
      return;
    } catch {
      // Fallback to browser SpeechRecognition
    }

    startBrowserSpeechDictation();
  };

  const handleSpeakMessage = async (text, idx) => {
    unlockAudioOutput();
    if (speakingIdx === idx) {
      stopBrowserSpeech();
      try { getSharedAudioElement().pause(); } catch {}
      setSpeakingIdx(null);
      return;
    }
    stopBrowserSpeech();
    try { getSharedAudioElement().pause(); } catch {}
    setSpeakingIdx(idx);

    try {
      const ttsRes = await api.synthesizeVoiceSpeech(text, {
        language: currentLanguageObj?.code || 'hi',
        speaker: sessionStorage.getItem('agriwise_sarvam_speaker') || localStorage.getItem('agriwise_sarvam_speaker') || 'shubh',
        sarvam_api_key: sessionStorage.getItem('agriwise_sarvam_key') || localStorage.getItem('agriwise_sarvam_key') || undefined,
      });
      if (ttsRes?.success && ttsRes?.audio_base64) {
        const audio = getSharedAudioElement();
        audio.src = ttsRes.audio_base64;
        audio.onended = () => setSpeakingIdx(null);
        audio.onerror = () => setSpeakingIdx(null);
        await audio.play();
        return;
      }
    } catch {
      // fall through to browser speech
    }

    speakWithBrowserChunks(text, {
      onEnd: () => setSpeakingIdx(null),
      onError: () => setSpeakingIdx(null),
    });
  };

  const handleCopyMessage = (text, idx) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    }).catch(() => {});
  };

  useEffect(() => {
    loadDossier();
  }, [location?.city, location?.state]);

  const loadDossier = async () => {
    try {
      const u = api.getUser();
      const [prof, farms] = await Promise.all([
        api.getProfile().catch(() => null),
        api.getFarms().catch(() => [])
      ]);

      let allCrops = [];
      if (farms && farms.length > 0) {
        allCrops = await api.getCrops(farms[0].id).catch(() => []);
      }

      const rawName = u?.name || prof?.name || 'Ramesh Patel';
      const cleanName = rawName.replace(/\(.*?\)/g, '').trim();
      const farmObj = farms && farms.length > 0 ? farms[0] : null;

      setFarmerData({ name: cleanName, farm: farmObj, crops: allCrops, profile: prof });

      const activeCity = location?.city || 'Meerut';
      const activeState = location?.state || 'Uttar Pradesh';
      const activeLocLabel = `${activeCity}, ${activeState}`;
      const greetWord = greeting || 'Namaste';

      setMessages([
        {
          sender_role: 'assistant',
          content: `${greetWord} **${cleanName}** ji! I am **Rakshak AI**, synced for **${activeLocLabel}**.\n\nAsk me anything about **any crop**, fertilizer NPK schedules, pest & disease remedies, live weather forecasts, or mandi prices.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearChat = () => {
    setActiveConversationId(null);
    setErrorState(null);
    setInput('');
    loadDossier();
  };

  const handleRetry = () => {
    if (lastQuery) handleSendMessage(lastQuery);
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized, loading]);

  useEffect(() => {
    return () => {
      if (micRecorderRef.current) micRecorderRef.current.cancel();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, []);

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    setLastQuery(query);
    setErrorState(null);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender_role: 'user', content: query, timestamp: nowTime };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const activeLocLabel = location?.city ? `${location.city}, ${location.state}` : 'Meerut, Uttar Pradesh';
      const activeCrops = (farmerData.crops || []).map(c => c.crop_name).filter(Boolean);
      const historySlice = messages.slice(-6).map(m => ({
        sender_role: m.sender_role,
        content: m.content
      }));

      const res = await api.chatAssistant(query, activeConversationId, {
        location: activeLocLabel,
        latitude: location?.latitude,
        longitude: location?.longitude,
        language: currentLanguageObj?.code || 'en',
        active_crops: activeCrops,
        history: historySlice
      });

      if (res.conversation_id) {
        setActiveConversationId(res.conversation_id);
      }

      setMessages(prev => [...prev, {
        sender_role: 'assistant',
        content: res.response || res.reply || 'Analysis completed for your query.',
        sources: res.sources || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err) {
      setErrorState(err.message || 'Error communicating with agricultural knowledge engine.');
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    'NPK fertilizer for Tomato?',
    `Weather forecast in ${location?.city || 'Meerut'}?`,
    'Best winter (Rabi) crops?',
    'Onion mandi price forecast?'
  ];

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1200 }}>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => { setIsOpen(true); setIsMinimized(false); }}
          className="rakshak-fab-button"
          title="Rakshak AI Copilot"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: '#CBEAD1',
            color: '#1D2B20',
            border: '2px solid #7EC38D',
            boxShadow: '0 10px 28px rgba(45, 106, 62, 0.24)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
            padding: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.08) translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 14px 32px rgba(45, 106, 62, 0.32), 0 0 18px rgba(72, 142, 86, 0.25)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 28px rgba(45, 106, 62, 0.24)';
          }}
        >
          <CustomAgriLogo size={28} variant="icon" />
          <span style={{
            position: 'absolute',
            top: '-3px',
            right: '-3px',
            background: '#FFFFFF',
            color: '#1D2B20',
            fontSize: '0.58rem',
            fontWeight: 900,
            padding: '1px 5px',
            borderRadius: '999px',
            border: '1.5px solid #7EC38D',
            letterSpacing: '0.04em'
          }}>
            AI
          </span>
        </button>
      )}

      {/* Floating Copilot Window */}
      {isOpen && (
        <div
          className="rakshak-modal-window animate-scale-in"
          style={{
            width: isMinimized ? '300px' : '405px',
            maxWidth: 'calc(100vw - 28px)',
            height: isMinimized ? '56px' : '585px',
            maxHeight: 'calc(100vh - 76px)',
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(24, 27, 24, 0.12)',
            boxShadow: '0 20px 50px rgba(45, 106, 62, 0.24), 0 4px 16px rgba(0, 0, 0, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Unified Light Meadow Header */}
          <div style={{
            background: '#EAF6EC',
            borderBottom: '1px solid #C6E3CB',
            padding: '12px 14px',
            color: '#1D2B20',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                background: '#FFFFFF',
                border: '1px solid #C6E3CB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <CustomAgriLogo size={22} variant="icon" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#1D221B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Rakshak AI</span>
                  <span style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#2F6B3E',
                    display: 'inline-block'
                  }} />
                </div>
                {!isMinimized && (
                  <div style={{
                    fontSize: '0.68rem',
                    color: '#4E544E',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {farmerData.name} • {location?.city || 'Meerut'}, {location?.state || 'Uttar Pradesh'}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              {activeMode === 'chat' && !isMinimized && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="New chat"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#254D31',
                    cursor: 'pointer',
                    padding: '6px',
                    borderRadius: '8px',
                    display: 'flex'
                  }}
                >
                  <Trash2 size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                title={isMinimized ? 'Expand' : 'Minimize'}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#254D31',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '8px',
                  display: 'flex'
                }}
              >
                {isMinimized ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
              </button>
              <button
                type="button"
                onClick={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  setSpeakingIdx(null);
                  setIsOpen(false);
                }}
                title="Close"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#254D31',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '8px',
                  display: 'flex'
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Compact Segmented Mode Bar */}
              <div style={{
                display: 'flex',
                background: '#F3F7F5',
                borderBottom: '1px solid rgba(24, 27, 24, 0.06)',
                padding: '6px 10px',
                gap: '6px',
                alignItems: 'center',
                flexShrink: 0
              }}>
                <button
                  type="button"
                  onClick={() => setActiveMode('chat')}
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    borderRadius: '9px',
                    border: 'none',
                    background: activeMode === 'chat' ? '#FFFFFF' : 'transparent',
                    color: activeMode === 'chat' ? '#4B915C' : '#4B5563',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: activeMode === 'chat' ? '0 1px 4px rgba(24, 27, 24, 0.09)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <MessageSquare size={13} color={activeMode === 'chat' ? '#4B915C' : '#6B7280'} />
                  <span>Chat Advisor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMode('voice')}
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    borderRadius: '9px',
                    border: 'none',
                    background: activeMode === 'voice' ? '#FFFFFF' : 'transparent',
                    color: activeMode === 'voice' ? '#4B915C' : '#4B5563',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: activeMode === 'voice' ? '0 1px 4px rgba(24, 27, 24, 0.09)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Mic size={13} color={activeMode === 'voice' ? '#C98A1A' : '#6B7280'} />
                  <span>Voice Copilot</span>
                </button>
              </div>

              {activeMode === 'voice' ? (
                <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                  <VoiceAssistant
                    variant="compact"
                    onClose={() => {
                      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                      setSpeakingIdx(null);
                      setIsOpen(false);
                    }}
                  />
                </div>
              ) : (
                <>
                  {/* Messages Area */}
                  <div style={{
                    flex: 1,
                    padding: '14px',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    background: '#F8FBF9'
                  }}>
                    {messages.map((m, idx) => {
                      const isUser = m.sender_role === 'user';
                      return (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            gap: '8px',
                            maxWidth: '92%',
                            alignSelf: isUser ? 'flex-end' : 'flex-start',
                            flexDirection: isUser ? 'row-reverse' : 'row'
                          }}
                        >
                          <div style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '8px',
                            background: isUser ? '#CBEAD1' : '#CBEAD1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            marginTop: '2px'
                          }}>
                            {isUser ? <User size={14} color="#1D2B20" /> : <CustomAgriLogo size={15} variant="icon" />}
                          </div>

                          <div style={{
                            padding: '10px 13px',
                            borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
                            background: isUser ? '#CBEAD1' : '#FFFFFF',
                            color: isUser ? '#1D221B' : '#1F2937',
                            border: isUser ? '1px solid #96CFA3' : '1px solid rgba(24, 27, 24, 0.09)',
                            boxShadow: '0 2px 8px rgba(24, 27, 24, 0.03)',
                            fontSize: '0.82rem'
                          }}>
                            <AiMessageContent text={m.content} inverted={isUser} />

                            <div style={{
                              marginTop: '7px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '8px'
                            }}>
                              <span style={{ fontSize: '0.62rem', color: isUser ? '#2F6B3E' : '#6B7280', fontWeight: isUser ? 600 : 400 }}>
                                {m.timestamp}
                              </span>
                              {!isUser && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMessage(m.content, idx)}
                                    style={{
                                      background: '#F9FAFB',
                                      border: '1px solid rgba(24, 27, 24, 0.09)',
                                      borderRadius: '999px',
                                      padding: '2px 7px',
                                      fontSize: '0.64rem',
                                      color: copiedIdx === idx ? '#4B915C' : '#6B7280',
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '3px',
                                      fontWeight: 600
                                    }}
                                  >
                                    {copiedIdx === idx ? <Check size={10} /> : <Copy size={10} />}
                                    <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSpeakMessage(m.content, idx)}
                                    style={{
                                      background: speakingIdx === idx ? '#FEE2E2' : '#F6F8F1',
                                      border: speakingIdx === idx ? '1px solid #FCA5A5' : '1px solid #C7DFC2',
                                      borderRadius: '999px',
                                      padding: '2px 7px',
                                      fontSize: '0.64rem',
                                      color: speakingIdx === idx ? '#B91C1C' : '#4B915C',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '3px',
                                      cursor: 'pointer',
                                      fontWeight: 700
                                    }}
                                  >
                                    {speakingIdx === idx ? <Square size={9} fill="currentColor" /> : <Play size={9} fill="currentColor" />}
                                    <span>{speakingIdx === idx ? 'Stop' : 'Listen'}</span>
                                  </button>
                                </div>
                              )}
                            </div>

                            {m.sources && m.sources.length > 0 && (
                              <div style={{ marginTop: '6px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {m.sources.slice(0, 2).map((s, sIdx) => (
                                  <span
                                    key={sIdx}
                                    style={{
                                      background: '#F6F8F1',
                                      color: '#4B915C',
                                      padding: '2px 7px',
                                      borderRadius: '6px',
                                      border: '1px solid #C7DFC2',
                                      fontSize: '0.64rem',
                                      fontWeight: 600
                                    }}
                                  >
                                    <ShieldCheck size={10} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '3px' }} />
                                    {s.title || s}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {loading && (
                      <div style={{
                        padding: '10px 12px',
                        background: '#FFFFFF',
                        borderRadius: '14px',
                        border: '1px solid rgba(24, 27, 24, 0.09)',
                        maxWidth: '85%'
                      }}>
                        <WavyProgressLoader compact={true} text="Generating agronomic guidance..." />
                      </div>
                    )}

                    {errorState && (
                      <div style={{
                        padding: '8px 12px',
                        background: '#FEF2F2',
                        border: '1px solid #FCA5A5',
                        borderRadius: '10px',
                        color: '#991B1B',
                        fontSize: '0.74rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px'
                      }}>
                        <span>{errorState}</span>
                        <button
                          type="button"
                          onClick={handleRetry}
                          style={{
                            background: '#DC2626',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '3px 8px',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}
                        >
                          <RotateCcw size={10} /> Retry
                        </button>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Sample Prompt Pills */}
                  {messages.length <= 2 && (
                    <div style={{
                      padding: '8px 12px',
                      background: '#FFFFFF',
                      borderTop: '1px solid rgba(24, 27, 24, 0.04)',
                      display: 'flex',
                      gap: '6px',
                      overflowX: 'auto',
                      whiteSpace: 'nowrap'
                    }}>
                      {sampleQuestions.map((q, qIdx) => (
                        <button
                          key={qIdx}
                          type="button"
                          onClick={() => handleSendMessage(q)}
                          style={{
                            background: '#F6F8F1',
                            border: '1px solid #C7DFC2',
                            borderRadius: '999px',
                            padding: '4px 10px',
                            fontSize: '0.71rem',
                            color: '#4B915C',
                            cursor: 'pointer',
                            fontWeight: 600,
                            flexShrink: 0
                          }}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Rounded Chat Input Bar */}
                  <div style={{ padding: '10px 12px', background: '#FFFFFF', borderTop: '1px solid rgba(24, 27, 24, 0.06)' }}>
                    <form
                      onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                      style={{
                        display: 'flex',
                        gap: '6px',
                        alignItems: 'center',
                        background: '#F9FAFB',
                        border: isListening ? '1.5px solid #EF4444' : '1.5px solid rgba(24, 27, 24, 0.12)',
                        borderRadius: '14px',
                        padding: '4px 6px'
                      }}
                    >
                      <button
                        type="button"
                        onClick={toggleSpeechRecognition}
                        title={isListening ? 'Stop listening' : `Speak in ${currentLanguageObj.nativeName}`}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '9px',
                          border: 'none',
                          background: isListening ? '#FEE2E2' : '#F6F8F1',
                          color: isListening ? '#DC2626' : '#4B915C',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {isListening ? <MicOff size={15} /> : <Mic size={15} color="#4B915C" />}
                      </button>

                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={isListening ? t('nav.listening', 'Listening...') : 'Ask about any crop, weather, price...'}
                        style={{
                          flex: 1,
                          padding: '6px 4px',
                          border: 'none',
                          fontSize: '0.82rem',
                          color: '#4B915C',
                          outline: 'none',
                          background: 'transparent'
                        }}
                      />

                      <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        style={{
                          width: '32px',
                          height: '32px',
                          background: input.trim() && !loading ? '#CBEAD1' : '#D1D5DB',
                          color: '#1D2B20',
                          border: 'none',
                          borderRadius: '9px',
                          cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <Send size={14} />
                      </button>
                    </form>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
