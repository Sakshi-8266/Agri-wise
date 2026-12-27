import React, { useState, useEffect, useRef } from 'react';
import {
  Send, BookOpen, RefreshCw, MessageSquare, MapPin,
  Sprout, Mic, MicOff, Plus, Trash2, AlertTriangle, CloudSun,
  RotateCcw, Play, Square, Settings, User, Copy, Check,
  PanelLeftClose, PanelLeftOpen, ChevronDown, ChevronUp, KeyRound
} from 'lucide-react';
import { api } from '../api';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocation } from '../context/LocationContext';
import LanguageSelector from './LanguageSelector';
import VoiceAssistant from './VoiceAssistant';
import CustomAgriLogo from './CustomAgriLogo';
import AiMessageContent from './AiMessageContent';
import WavyProgressLoader from './WavyProgressLoader';
import { getCropAdvisoryForLocation } from '../data/stateCropsDatabase';
import {
  unlockAudioOutput,
  getSharedAudioElement,
  startMicRecorder,
  speakWithBrowserChunks,
  stopBrowserSpeech,
} from '../utils/audioRecorder';

export default function AgronomyAssistantView() {
  const { currentLanguageObj } = useLanguage();
  const { location } = useLocation();

  const [viewMode, setViewMode] = useState('text'); // 'text' | 'voice'
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [lastQuery, setLastQuery] = useState('');

  // Conversation Management
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [showHistorySidebar, setShowHistorySidebar] = useState(true);
  const [expandedSources, setExpandedSources] = useState({});
  const [copiedIdx, setCopiedIdx] = useState(null);

  // Audio / Speech
  const [isListening, setIsListening] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const recognitionRef = useRef(null);
  const micRecorderRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Farmer, Crops, Weather & Live LLM Telemetry
  const [farmerUser, setFarmerUser] = useState(null);
  const [farmerProfile, setFarmerProfile] = useState(null);
  const [farmerFarms, setFarmerFarms] = useState([]);
  const [farmerCrops, setFarmerCrops] = useState([]);
  const [liveWeatherSummary, setLiveWeatherSummary] = useState(null);
  const [llmStatus, setLlmStatus] = useState({ live_llm: false, provider: 'local_icar_rag', model: 'ICAR-Hybrid-RAG' });
  const [showLlmSettings, setShowLlmSettings] = useState(false);
  const [llmConfig, setLlmConfig] = useState(() => {
    try {
      return (
        JSON.parse(sessionStorage.getItem('agriwise_llm_config') || localStorage.getItem('agriwise_llm_config') || 'null') ||
        {
          provider: (sessionStorage.getItem('agriwise_sarvam_key') || localStorage.getItem('agriwise_sarvam_key')) ? 'sarvam' : 'sarvam',
          apiKey: sessionStorage.getItem('agriwise_sarvam_key') || localStorage.getItem('agriwise_sarvam_key') || '',
        }
      );
    } catch {
      return { provider: 'sarvam', apiKey: '' };
    }
  });

  const currentSpeechLang = currentLanguageObj?.speechCode || (currentLanguageObj?.code === 'hi' ? 'hi-IN' : 'en-IN');
  const activeCity = location?.city || 'Meerut';
  const activeState = location?.state || 'Uttar Pradesh';
  const activeLocLabel = `${activeCity}, ${activeState}`;
  const regionalAdvisory = getCropAdvisoryForLocation(activeState, activeCity);

  useEffect(() => {
    loadFarmerDetails();
    loadConversationsList();
  }, [activeCity, activeState, currentLanguageObj?.code]);

  useEffect(() => {
    api.getWeather(location?.latitude, location?.longitude, activeLocLabel)
      .then((w) => setLiveWeatherSummary(w))
      .catch(() => setLiveWeatherSummary(null));
    api.getAssistantStatus()
      .then((st) => { if (st) setLlmStatus(st); })
      .catch(() => {});
  }, [activeCity, activeState, location?.latitude, location?.longitude]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (micRecorderRef.current) micRecorderRef.current.cancel();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, []);

  const handleSaveLlmKey = () => {
    const cleaned = (llmConfig.apiKey || '').trim();
    try {
      if (cleaned) {
        const serialized = JSON.stringify({ provider: llmConfig.provider, apiKey: cleaned });
        sessionStorage.setItem('agriwise_llm_config', serialized);
        localStorage.setItem('agriwise_llm_config', serialized);
        if (llmConfig.provider === 'sarvam' || cleaned.startsWith('sk_')) {
          sessionStorage.setItem('agriwise_sarvam_key', cleaned);
          localStorage.setItem('agriwise_sarvam_key', cleaned);
        }
      } else {
        sessionStorage.removeItem('agriwise_llm_config');
        localStorage.removeItem('agriwise_llm_config');
      }
    } catch {
      // ignore storage errors
    }
    setShowLlmSettings(false);
  };

  const loadConversationsList = async () => {
    try {
      const list = await api.getConversations().catch(() => []);
      setConversations(list || []);
    } catch (err) {
      console.warn('Error loading conversations:', err);
    }
  };

  const loadFarmerDetails = async () => {
    try {
      const u = api.getUser();
      setFarmerUser(u);

      const [prof, farms] = await Promise.all([
        api.getProfile().catch(() => null),
        api.getFarms().catch(() => [])
      ]);

      setFarmerProfile(prof);
      setFarmerFarms(farms || []);

      let allCrops = [];
      if (farms && farms.length > 0) {
        allCrops = await api.getCrops(farms[0].id).catch(() => []);
      }
      setFarmerCrops(allCrops || []);
      initializeGreeting(u, prof, farms, allCrops);
    } catch (err) {
      console.error(err);
    }
  };

  const initializeGreeting = (user, profile, farms, crops) => {
    const rawName = user?.name || profile?.name || 'Ramesh Patel';
    const cleanName = rawName.replace(/\(.*?\)/g, '').trim();
    const isHindi = currentLanguageObj?.code === 'hi';
    const topRegionalCrop = regionalAdvisory?.topCrops?.[0]?.name || 'Wheat';
    const secondRegionalCrop = regionalAdvisory?.topCrops?.[1]?.name || 'Vegetables';
    const cropNames = crops && crops.length > 0
      ? crops.slice(0, 2).map(c => c.crop_name).join(' & ')
      : `${topRegionalCrop} & ${secondRegionalCrop}`;

    const greetingText = isHindi
      ? `नमस्ते **${cleanName}** जी! मैं आपका **रक्षक AI** कृषि सलाहकार हूँ।\n\nआपका सक्रिय क्षेत्र **${activeLocLabel}** (${regionalAdvisory?.soilType || 'Alluvial Loam'}) और प्रमुख फसलें **${cropNames}** सिंक हैं। आप मुझसे किसी भी फसल के लिए खाद (NPK), रोग व कीट नियंत्रण, लाइव मौसम, सिंचाई या मंडी भाव पूछ सकते हैं।`
      : `Namaste **${cleanName}** ji! I am **Rakshak AI**, your agricultural intelligence advisor.\n\nSynchronized for **${activeLocLabel}** (${regionalAdvisory?.soilType || 'Alluvial Loam'}). Ask me anything about **any crop** — fertilizer NPK schedules, disease diagnosis & remedies, live weather forecasts, irrigation planning, or mandi rates.`;

    setMessages([
      {
        id: 'init-1',
        sender_role: 'assistant',
        content: greetingText,
        sources: [
          {
            title: `ICAR Regional Advisory — ${activeLocLabel}`,
            category: 'Regional Context',
            relevance_score: 0.98,
            snippet: `Soil: ${regionalAdvisory?.soilType || 'Alluvial Loam'} (pH ${regionalAdvisory?.phRange || '7.2 - 7.8'}) • ${regionalAdvisory?.zoneName || activeLocLabel}.`
          }
        ],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleStartNewChat = () => {
    setActiveConversationId(null);
    setErrorState(null);
    setInput('');
    setExpandedSources({});
    initializeGreeting(farmerUser, farmerProfile, farmerFarms, farmerCrops);
  };

  const handleSelectConversation = async (convId) => {
    try {
      setLoading(true);
      setErrorState(null);
      const msgs = await api.getConversationMessages(convId);
      setActiveConversationId(convId);

      const formatted = (msgs || []).map(m => ({
        id: `db-${m.id}`,
        sender_role: m.sender_role,
        content: m.content,
        sources: m.sources || [],
        timestamp: m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
      }));

      setMessages(formatted.length > 0 ? formatted : messages);
    } catch (err) {
      console.error('Failed to load conversation messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation();
    try {
      await api.deleteConversation(convId);
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (activeConversationId === convId) {
        handleStartNewChat();
      }
    } catch (err) {
      console.warn('Error deleting conversation:', err);
    }
  };

  const handleClearAllConversations = async () => {
    if (!window.confirm('Clear all saved consultation history?')) return;
    try {
      await api.clearAllConversations();
      setConversations([]);
      handleStartNewChat();
    } catch (err) {
      console.warn('Error clearing conversations:', err);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    setLastQuery(query);
    setErrorState(null);

    const nowTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender_role: 'user',
      content: query,
      timestamp: nowTimestamp
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const activeCropNames = (farmerCrops || []).map(c => c.crop_name).filter(Boolean);
      const historySlice = messages.slice(-6).map(m => ({
        sender_role: m.sender_role,
        content: m.content
      }));
      const res = await api.chatAssistant(query, activeConversationId, {
        location: activeLocLabel,
        latitude: location?.latitude,
        longitude: location?.longitude,
        language: currentLanguageObj?.code || 'en',
        active_crops: activeCropNames,
        history: historySlice
      });

      if (res.conversation_id && res.conversation_id !== activeConversationId) {
        setActiveConversationId(res.conversation_id);
        loadConversationsList();
      }

      const assistantMsg = {
        id: `asst-${Date.now()}`,
        sender_role: 'assistant',
        content: res.response || 'Guidance formulated based on agricultural knowledge records.',
        sources: res.sources || [],
        disclaimer: res.disclaimer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error('RAG Query Error:', err);
      setErrorState(err.message || 'Error communicating with agricultural knowledge engine.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastQuery) handleSendMessage(lastQuery);
  };

  const handleStopAllAudio = () => {
    stopBrowserSpeech();
    try {
      const audio = getSharedAudioElement();
      audio.pause();
      audio.currentTime = 0;
    } catch {}
    setSpeakingIdx(null);
  };

  const handleSpeakMessage = async (text, idx) => {
    unlockAudioOutput();
    if (speakingIdx === idx) {
      handleStopAllAudio();
      return;
    }
    handleStopAllAudio();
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
      setTimeout(() => setCopiedIdx(null), 1600);
    }).catch(() => {});
  };

  const startBrowserSpeechDictation = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorState('Microphone capture is unavailable in this browser.');
      return false;
    }

    try {
      const recognition = new SpeechRec();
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
          setErrorState('Browser speech was blocked (Brave/offline) and SARVAM_API_KEY is not active on Render yet. Set SARVAM_API_KEY on Render or in Voice Copilot ⚙️ Settings, or type your question below.');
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
        {
          sarvam_api_key: sessionStorage.getItem('agriwise_sarvam_key') || localStorage.getItem('agriwise_sarvam_key') || undefined,
          gemini_api_key: llmConfig?.provider === 'gemini' ? llmConfig?.apiKey : undefined,
        },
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
          setErrorState(sttRes?.error || 'SARVAM_API_KEY is not active on the backend server. Restart the backend or configure your key in Settings.');
        }
      } else {
        setErrorState(sttRes?.error || 'Could not hear clear speech. Please try again.');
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
      // Fallback to browser SpeechRecognition if MediaRecorder unavailable
    }

    startBrowserSpeechDictation();
  };

  const primaryPromptCrop = regionalAdvisory?.topCrops?.[0]?.name?.split('(')[0]?.trim() || 'Wheat';
  const starterPrompts = [
    {
      title: `${primaryPromptCrop} NPK Schedule`,
      subtitle: 'Basal & split fertilizer dosages',
      query: `What is the recommended fertilizer NPK schedule for ${primaryPromptCrop}?`
    },
    {
      title: 'Best Winter (Rabi) Crops',
      subtitle: `Tailored for ${activeCity}`,
      query: `What crops should I grow in the winter season in ${activeCity}?`
    },
    {
      title: 'Tomato Blight Remedy',
      subtitle: 'Organic & CIBRC spray dosages',
      query: 'How to prevent and treat early blight on tomato with bio-fungicides?'
    },
    {
      title: `${activeCity} Weather Advisory`,
      subtitle: '5-day forecast & field prep',
      query: `What is the weather forecast and crop advisory for ${activeCity}?`
    }
  ];

  const isLiveAiActive = Boolean(llmStatus.live_llm || llmConfig.apiKey);

  return (
    <div className="animate-fade-in" style={{ padding: '4px 0 32px' }}>
      {/* 1. Sleek Top Workspace Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px',
        marginBottom: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #CBEAD1 0%, #CBEAD1 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 16px rgba(45, 106, 62, 0.22)'
          }}>
            <CustomAgriLogo size={26} variant="icon" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.45rem', color: '#1D221B', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
                Rakshak AI Copilot
              </h2>
              <span
                onClick={!isLiveAiActive ? () => setShowLlmSettings(true) : undefined}
                title={!isLiveAiActive ? 'Click to add Sarvam / Gemini API key for live AI answers' : 'Live Generative AI active'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: isLiveAiActive ? '#F6F8F1' : '#FDF5DF',
                  color: isLiveAiActive ? '#4B915C' : '#92400E',
                  border: isLiveAiActive ? '1px solid #C7DFC2' : '1px solid #F2DC9B',
                  cursor: !isLiveAiActive ? 'pointer' : 'default'
                }}
              >
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: isLiveAiActive ? '#4B915C' : '#C98A1A'
                }} />
                {llmConfig.apiKey
                  ? `${llmConfig.provider.toUpperCase()} Live`
                  : llmStatus.live_llm
                    ? `${llmStatus.provider} Live`
                    : 'Offline ICAR Mode (Add AI Key)'}
              </span>
            </div>
            <p style={{ color: '#6B7280', fontSize: '0.82rem', margin: '2px 0 0' }}>
              Multilingual agronomy advisor synced with your soil, weather, and mandi intelligence
            </p>
          </div>
        </div>

        {/* Mode Switch + Settings + Language */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{
            display: 'inline-flex',
            background: '#FFFFFF',
            border: '1px solid rgba(24, 27, 24, 0.10)',
            borderRadius: '12px',
            padding: '3px',
            gap: '3px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <button
              type="button"
              onClick={() => setViewMode('text')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '9px',
                border: 'none',
                background: viewMode === 'text' ? '#CBEAD1' : 'transparent',
                color: viewMode === 'text' ? '#1D2B20' : '#4B5563',
                fontWeight: 700,
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <MessageSquare size={14} />
              <span>Chat Advisor</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('voice')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '9px',
                border: 'none',
                background: viewMode === 'voice' ? '#CBEAD1' : 'transparent',
                color: viewMode === 'voice' ? '#1D2B20' : '#4B5563',
                fontWeight: 700,
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Mic size={14} color={viewMode === 'voice' ? '#9A6309' : '#2F6B3E'} />
              <span>Voice Copilot</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowLlmSettings(!showLlmSettings)}
            title="Configure Generative AI Key (Gemini / Groq / OpenAI)"
            style={{
              height: '38px',
              padding: '0 12px',
              borderRadius: '12px',
              border: showLlmSettings ? '1.5px solid #6EC081' : '1px solid rgba(24, 27, 24, 0.12)',
              background: showLlmSettings ? '#F6F8F1' : '#FFFFFF',
              color: '#4B915C',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <KeyRound size={14} color="#4B915C" />
            <span>AI Key</span>
          </button>

          <LanguageSelector variant="toggle" />
        </div>
      </div>

      {/* Collapsible Live LLM Configuration Bar */}
      {showLlmSettings && (
        <div className="animate-fade-in" style={{
          marginBottom: '14px',
          padding: '14px 18px',
          background: '#FFFFFF',
          border: '1px solid rgba(245, 158, 11, 0.45)',
          borderRadius: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', fontWeight: 800, color: '#4B915C' }}>
              <KeyRound size={15} color="#C98A1A" />
              <span>Connect Live Generative AI (Gemini / Groq / OpenAI / OpenRouter)</span>
            </div>
            <span style={{ fontSize: '0.72rem', color: '#6B7280' }}>
              Stored in browser session only, or configure permanently in <code>.env</code>
            </span>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select
              value={llmConfig.provider}
              onChange={(e) => setLlmConfig({ ...llmConfig, provider: e.target.value })}
              style={{
                padding: '8px 12px',
                borderRadius: '10px',
                border: '1px solid rgba(24, 27, 24, 0.14)',
                fontSize: '0.8rem',
                fontWeight: 700,
                background: '#F9FAFB',
                color: '#4B915C'
              }}
            >
              <option value="sarvam">Sarvam AI (Recommended — dashboard.sarvam.ai)</option>
              <option value="gemini">Google Gemini (aistudio.google.com)</option>
              <option value="groq">Groq Llama 3.3 (console.groq.com)</option>
              <option value="openai">OpenAI GPT-4o-mini</option>
              <option value="openrouter">OpenRouter</option>
            </select>
            <input
              type="password"
              placeholder="Paste Sarvam AI (sk_...) or Gemini (AIza...) key"
              value={llmConfig.apiKey}
              onChange={(e) => setLlmConfig({ ...llmConfig, apiKey: e.target.value })}
              style={{
                flex: 1,
                minWidth: '220px',
                padding: '8px 12px',
                borderRadius: '10px',
                border: '1px solid rgba(24, 27, 24, 0.14)',
                fontSize: '0.8rem',
                background: '#FFFFFF',
                color: '#4B915C'
              }}
            />
            <button
              type="button"
              onClick={handleSaveLlmKey}
              className="btn-primary"
              style={{ padding: '8px 18px', borderRadius: '10px', fontSize: '0.8rem' }}
            >
              Save Key
            </button>
          </div>
        </div>
      )}

      {/* 2. Slim Unified Telemetry Ribbon */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid rgba(24, 27, 24, 0.09)',
        borderRadius: '14px',
        padding: '10px 16px',
        marginBottom: '16px',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '0.78rem', color: '#374151' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700, color: '#4B915C' }}>
            <MapPin size={14} color="#4B915C" />
            {activeLocLabel}
          </span>
          <span style={{ color: '#D1D5DB' }}>|</span>
          <span>
            Soil: <strong style={{ color: '#4B915C' }}>{regionalAdvisory?.soilType || 'Alluvial Loam'}</strong> (pH {regionalAdvisory?.phRange || '7.2–7.8'})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {(farmerCrops && farmerCrops.length > 0 ? farmerCrops.slice(0, 2) : (regionalAdvisory?.topCrops || []).slice(0, 2)).map((c, idx) => (
            <span key={idx} style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.73rem',
              background: '#F6F8F1',
              color: '#4B915C',
              padding: '4px 10px',
              borderRadius: '999px',
              fontWeight: 700,
              border: '1px solid #C7DFC2'
            }}>
              <Sprout size={12} color="#4B915C" />
              {c.crop_name ? c.crop_name : c.name.split('(')[0].trim()}
            </span>
          ))}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.73rem',
            background: '#F0F9FF',
            color: '#0369A1',
            padding: '4px 10px',
            borderRadius: '999px',
            fontWeight: 700,
            border: '1px solid #BAE6FD'
          }}>
            <CloudSun size={13} />
            {liveWeatherSummary ? `${liveWeatherSummary.temperature}°C • ${liveWeatherSummary.condition}` : `${activeCity} Weather`}
          </span>
        </div>
      </div>

      {/* 3. Main Workspace: Voice Copilot or Chat Advisor */}
      {viewMode === 'voice' ? (
        <VoiceAssistant variant="full" />
      ) : (
        <div className={`rakshak-desk-grid ${showHistorySidebar ? 'rakshak-desk-grid--with-sidebar' : 'rakshak-desk-grid--full'}`}>
          {/* Collapsible Conversations Sidebar */}
          {showHistorySidebar && (
            <div style={{
              background: '#FFFFFF',
              border: '1px solid rgba(24, 27, 24, 0.09)',
              borderRadius: '18px',
              padding: '14px',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              height: 'calc(100vh - 255px)',
              minHeight: '520px',
              maxHeight: '690px'
            }}>
              <button
                type="button"
                onClick={handleStartNewChat}
                style={{
                  width: '100%',
                  background: '#CBEAD1',
                  color: '#1D2B20',
                  border: 'none',
                  borderRadius: '11px',
                  padding: '9px 12px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  marginBottom: '12px',
                  boxShadow: '0 4px 12px rgba(24, 27, 24, 0.14)'
                }}
              >
                <Plus size={15} />
                <span>New Consultation</span>
              </button>

              <div style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                color: '#6B7280',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                padding: '0 4px 8px'
              }}>
                Recent Sessions
              </div>

              <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {conversations.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '28px 10px', color: '#9CA3AF', fontSize: '0.76rem', lineHeight: 1.45 }}>
                    Your past agronomy chats will appear here automatically.
                  </div>
                ) : (
                  conversations.map(c => {
                    const isActive = c.id === activeConversationId;
                    return (
                      <div
                        key={c.id}
                        onClick={() => handleSelectConversation(c.id)}
                        style={{
                          padding: '9px 10px',
                          borderRadius: '10px',
                          background: isActive ? '#F6F8F1' : 'transparent',
                          borderLeft: isActive ? '3px solid #6EC081' : '3px solid transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          transition: 'background 0.14s ease'
                        }}
                        onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = '#F9FAFB'; }}
                        onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{
                            fontSize: '0.79rem',
                            fontWeight: isActive ? 700 : 600,
                            color: isActive ? '#4B915C' : '#374151',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {c.title}
                          </div>
                          <div style={{ fontSize: '0.66rem', color: '#9CA3AF', marginTop: '1px' }}>
                            {c.created_at ? new Date(c.created_at).toLocaleDateString() : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteConversation(c.id, e)}
                          title="Delete consultation"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#9CA3AF',
                            cursor: 'pointer',
                            padding: '4px',
                            borderRadius: '6px',
                            display: 'flex'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = '#FEE2E2'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = '#9CA3AF'; e.currentTarget.style.background = 'transparent'; }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {conversations.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllConversations}
                  style={{
                    marginTop: '10px',
                    padding: '7px',
                    background: 'transparent',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: '#6B7280',
                    cursor: 'pointer'
                  }}
                >
                  Clear All History
                </button>
              )}
            </div>
          )}

          {/* Main Chat Card */}
          <div style={{
            background: '#FFFFFF',
            border: '1px solid rgba(24, 27, 24, 0.09)',
            borderRadius: '18px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 255px)',
            minHeight: '520px',
            maxHeight: '690px',
            overflow: 'hidden'
          }}>
            {/* Chat Canvas Toolbar */}
            <div style={{
              padding: '11px 18px',
              borderBottom: '1px solid rgba(24, 27, 24, 0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#FFFFFF'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowHistorySidebar(!showHistorySidebar)}
                  title={showHistorySidebar ? 'Hide history' : 'Show history'}
                  style={{
                    background: '#F3F4F6',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '6px 8px',
                    color: '#374151',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showHistorySidebar ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
                </button>
                <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#4B915C' }}>
                  {activeConversationId ? `Consultation #${activeConversationId}` : 'Active Agronomic Session'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {speakingIdx !== null && (
                  <button
                    type="button"
                    onClick={handleStopAllAudio}
                    style={{
                      background: '#FEE2E2',
                      border: '1px solid #FCA5A5',
                      borderRadius: '999px',
                      padding: '4px 10px',
                      fontSize: '0.72rem',
                      color: '#B91C1C',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Square size={10} fill="currentColor" />
                    <span>Stop Voice</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleStartNewChat}
                  style={{
                    background: '#F6F8F1',
                    border: '1px solid #C7DFC2',
                    borderRadius: '8px',
                    padding: '5px 11px',
                    fontSize: '0.74rem',
                    color: '#4B915C',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Reset Chat
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '20px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              background: '#F8FBF9'
            }}>
              {messages.map((m, idx) => {
                const isUser = m.sender_role === 'user';
                const sourcesOpen = Boolean(expandedSources[idx]);
                return (
                  <div
                    key={m.id || idx}
                    style={{
                      display: 'flex',
                      gap: '10px',
                      maxWidth: isUser ? '78%' : '88%',
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      flexDirection: isUser ? 'row-reverse' : 'row'
                    }}
                  >
                    {/* Avatar */}
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '10px',
                      background: isUser ? '#CBEAD1' : '#CBEAD1',
                      color: '#1D2B20',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px',
                      boxShadow: '0 2px 6px rgba(24, 27, 24, 0.12)'
                    }}>
                      {isUser ? <User size={16} color="#1D2B20" /> : <CustomAgriLogo size={18} variant="icon" />}
                    </div>

                    {/* Message Bubble */}
                    <div style={{
                      background: isUser ? '#CBEAD1' : '#FFFFFF',
                      color: isUser ? '#1D221B' : '#1F2937',
                      border: isUser ? '1px solid #96CFA3' : '1px solid rgba(24, 27, 24, 0.09)',
                      borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                      padding: '13px 16px',
                      boxShadow: isUser ? '0 4px 12px rgba(29, 43, 32, 0.08)' : '0 2px 10px rgba(24, 27, 24, 0.03)',
                      fontSize: '0.87rem'
                    }}>
                      <AiMessageContent text={m.content} inverted={isUser} />

                      {/* Footer Metadata & Actions */}
                      <div style={{
                        marginTop: '10px',
                        paddingTop: !isUser ? '8px' : '0',
                        borderTop: !isUser ? '1px solid rgba(24, 27, 24, 0.04)' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap'
                      }}>
                        <span style={{ fontSize: '0.67rem', color: isUser ? '#2F6B3E' : '#6B7280', fontWeight: isUser ? 600 : 400 }}>
                          {m.timestamp}
                        </span>

                        {!isUser && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {m.sources && m.sources.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setExpandedSources(prev => ({ ...prev, [idx]: !prev[idx] }))}
                                style={{
                                  background: sourcesOpen ? '#F6F8F1' : '#F9FAFB',
                                  border: '1px solid rgba(24, 27, 24, 0.10)',
                                  borderRadius: '999px',
                                  padding: '3px 9px',
                                  fontSize: '0.69rem',
                                  color: '#4B915C',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <BookOpen size={11} color="#4B915C" />
                                <span>{m.sources.length} {m.sources.length === 1 ? 'Source' : 'Sources'}</span>
                                {sourcesOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleCopyMessage(m.content, idx)}
                              title="Copy response"
                              style={{
                                background: '#F9FAFB',
                                border: '1px solid rgba(24, 27, 24, 0.09)',
                                borderRadius: '999px',
                                padding: '3px 8px',
                                fontSize: '0.69rem',
                                color: copiedIdx === idx ? '#4B915C' : '#4B5563',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              {copiedIdx === idx ? <Check size={11} /> : <Copy size={11} />}
                              <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSpeakMessage(m.content, idx)}
                              style={{
                                background: speakingIdx === idx ? '#FEE2E2' : '#F6F8F1',
                                border: speakingIdx === idx ? '1px solid #FCA5A5' : '1px solid #C7DFC2',
                                borderRadius: '999px',
                                padding: '3px 9px',
                                fontSize: '0.69rem',
                                color: speakingIdx === idx ? '#B91C1C' : '#4B915C',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                cursor: 'pointer',
                                fontWeight: 700
                              }}
                            >
                              {speakingIdx === idx ? <Square size={10} fill="currentColor" /> : <Play size={10} fill="currentColor" />}
                              <span>{speakingIdx === idx ? 'Stop' : 'Listen'}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Expandable Sources Drawer */}
                      {!isUser && sourcesOpen && m.sources && m.sources.length > 0 && (
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {m.sources.map((src, sIdx) => (
                            <div
                              key={sIdx}
                              style={{
                                background: '#F9FAFB',
                                border: '1px solid rgba(24, 27, 24, 0.06)',
                                borderRadius: '10px',
                                padding: '8px 10px'
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                                <strong style={{ fontSize: '0.74rem', color: '#4B915C' }}>{src.title}</strong>
                                <span style={{ fontSize: '0.67rem', color: '#4B915C', fontWeight: 700, flexShrink: 0 }}>
                                  {Math.round((src.relevance_score || 0.95) * 100)}% match
                                </span>
                              </div>
                              <p style={{ fontSize: '0.71rem', color: '#4B5563', margin: '3px 0 0', lineHeight: 1.4 }}>
                                {src.snippet}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Welcome Starter Cards on Fresh Chat */}
              {messages.length <= 1 && !loading && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '10px',
                  marginTop: '4px'
                }}>
                  {starterPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(p.query)}
                      style={{
                        textAlign: 'left',
                        background: '#FFFFFF',
                        border: '1px solid rgba(24, 27, 24, 0.10)',
                        borderRadius: '14px',
                        padding: '12px 14px',
                        cursor: 'pointer',
                        transition: 'all 0.16s ease',
                        boxShadow: '0 2px 6px rgba(45, 106, 62, 0.03)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#6EC081';
                        e.currentTarget.style.background = '#F6F8F1';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(24, 27, 24, 0.10)';
                        e.currentTarget.style.background = '#FFFFFF';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <div style={{ fontSize: '0.81rem', fontWeight: 700, color: '#4B915C' }}>{p.title}</div>
                      <div style={{ fontSize: '0.72rem', color: '#6B7280', marginTop: '2px' }}>{p.subtitle}</div>
                    </button>
                  ))}
                </div>
              )}

              {/* Loading Indicator */}
              {loading && (
                <div style={{ display: 'flex', gap: '10px', alignSelf: 'flex-start', maxWidth: '80%' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '10px', background: '#CBEAD1',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    <CustomAgriLogo size={18} variant="icon" />
                  </div>
                  <div style={{
                    background: '#FFFFFF',
                    border: '1px solid rgba(24, 27, 24, 0.09)',
                    borderRadius: '4px 16px 16px 16px',
                    padding: '10px 14px',
                    minWidth: '250px'
                  }}>
                    <WavyProgressLoader compact={true} text="Analyzing ICAR agronomy & live telemetry..." />
                  </div>
                </div>
              )}

              {/* Error Banner */}
              {errorState && (
                <div style={{
                  background: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  borderRadius: '12px',
                  padding: '10px 14px',
                  color: '#991B1B',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={16} color="#DC2626" />
                    <span>{errorState}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetry}
                    style={{
                      background: '#DC2626',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '5px 10px',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <RotateCcw size={12} /> Retry
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Modern Pill Input Composer */}
            <div style={{ padding: '12px 16px', background: '#FFFFFF', borderTop: '1px solid rgba(24, 27, 24, 0.06)' }}>
              <form
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#F9FAFB',
                  border: isListening ? '1.5px solid #EF4444' : '1.5px solid rgba(24, 27, 24, 0.12)',
                  borderRadius: '16px',
                  padding: '6px 8px 6px 10px',
                  transition: 'border-color 0.15s ease'
                }}
              >
                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  title={isListening ? 'Stop voice input' : 'Speak in Hindi or English'}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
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
                  {isListening ? <MicOff size={17} /> : <Mic size={17} color="#4B915C" />}
                </button>

                <input
                  type="text"
                  placeholder={
                    isListening
                      ? 'Listening... Speak now'
                      : currentLanguageObj?.code === 'hi'
                        ? 'किसी भी फसल, खाद, रोग, मौसम या मंडी भाव के बारे में पूछें...'
                        : 'Ask anything about crops, fertilizers, pests, weather, or mandi prices...'
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '0.88rem',
                    color: '#4B915C',
                    padding: '6px 4px'
                  }}
                />

                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  style={{
                    height: '36px',
                    padding: '0 16px',
                    borderRadius: '11px',
                    border: 'none',
                    background: input.trim() && !loading ? '#CBEAD1' : '#D1D5DB',
                    color: '#1D2B20',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'background 0.15s ease',
                    flexShrink: 0
                  }}
                >
                  <Send size={14} />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
