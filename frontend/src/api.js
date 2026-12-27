import { generateOfflineAgronomyReply } from './data/localAgronomyFallback';

const ENV_RAW_BASE = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '').trim();
const DEFAULT_PRODUCTION_BACKEND = 'https://agri-wise.onrender.com';

function normalizeBackendOrigin(raw) {
  const cleaned = String(raw || '').trim().replace(/\/+$/, '').replace(/\/api\/v1$/i, '');
  if (!cleaned || cleaned.includes('your-agriwise-backend')) return '';
  return cleaned;
}

function getApiRuntimeConfig() {
  let override = '';
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      override = localStorage.getItem('agriwise_api_base_url') || '';
    }
  } catch {
    // ignore storage errors
  }
  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const cleanOrigin =
    normalizeBackendOrigin(override) ||
    normalizeBackendOrigin(ENV_RAW_BASE) ||
    (!isLocalHost ? DEFAULT_PRODUCTION_BACKEND : '');
  const hasRemote = Boolean(cleanOrigin);
  return {
    hasRemote,
    origin: cleanOrigin,
    apiBase: hasRemote ? `${cleanOrigin}/api/v1` : '/api/v1',
  };
}

export const DEMO_ACCOUNTS = {
  Farmer: { email: 'farmer@agriwise.com', password: 'Farmer@123', label: 'Ramesh Patel (Farmer)', role: 'Farmer' },
  Buyer: { email: 'buyer@agriwise.com', password: 'Buyer@123', label: 'Ananya Sharma (Buyer)', role: 'Buyer' },
  Delivery: { email: 'delivery@agriwise.com', password: 'Delivery@123', label: 'Vikram Singh (Delivery Partner)', role: 'Delivery' },
  FPO: { email: 'fpo@agriwise.com', password: 'FPO@123', label: 'Sanjay Verma (FPO Lead)', role: 'FPO' },
  Admin: { email: 'admin@agriwise.com', password: 'Admin@123', label: 'Platform Administrator', role: 'Admin' }
};

export const DEMO_PROFILES = {
  'farmer@agriwise.com': { id: 1, name: 'Ramesh Patel', email: 'farmer@agriwise.com', role: 'Farmer', phone: '+91 98765 43210', preferred_language: 'en', account_status: 'ACTIVE' },
  'buyer@agriwise.com': { id: 2, name: 'Ananya Sharma', email: 'buyer@agriwise.com', role: 'Buyer', phone: '+91 98765 43211', preferred_language: 'en', account_status: 'ACTIVE' },
  'delivery@agriwise.com': { id: 3, name: 'Vikram Singh', email: 'delivery@agriwise.com', role: 'Delivery', phone: '+91 98765 43212', preferred_language: 'en', account_status: 'ACTIVE' },
  'fpo@agriwise.com': { id: 4, name: 'Sanjay Verma', email: 'fpo@agriwise.com', role: 'FPO', phone: '+91 98765 43213', preferred_language: 'en', account_status: 'ACTIVE' },
  'admin@agriwise.com': { id: 5, name: 'Platform Administrator', email: 'admin@agriwise.com', role: 'Admin', phone: '+91 98765 43214', preferred_language: 'en', account_status: 'ACTIVE' }
};

export const api = {
  getEffectiveApiBase: () => getApiRuntimeConfig().apiBase,
  hasConfiguredRemoteBackend: () => getApiRuntimeConfig().hasRemote,
  setBackendUrlOverride: (url) => {
    const clean = normalizeBackendOrigin(url);
    try {
      if (clean) localStorage.setItem('agriwise_api_base_url', clean);
      else localStorage.removeItem('agriwise_api_base_url');
    } catch {
      // ignore
    }
    return clean;
  },
  async testBackendHealth(url) {
    const clean = normalizeBackendOrigin(url);
    if (!clean) throw new Error('Enter a valid https:// Render or API backend URL.');
    const res = await fetch(`${clean}/health`);
    const ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || ctype.includes('text/html')) {
      throw new Error('URL did not return a healthy JSON /health response.');
    }
    return res.json();
  },
  getToken: () => localStorage.getItem('agriwise_token'),
  setToken: (token) => localStorage.setItem('agriwise_token', token),
  clearToken: () => localStorage.removeItem('agriwise_token'),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem('agriwise_user'));
    } catch {
      return null;
    }
  },
  setUser: (user) => localStorage.setItem('agriwise_user', JSON.stringify(user)),
  clearUser: () => localStorage.removeItem('agriwise_user'),

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const isLocalHost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const method = (options.method || 'GET').toUpperCase();
    const { hasRemote, apiBase } = getApiRuntimeConfig();

    const isWakeupEndpoint =
      method === 'GET' ||
      endpoint.startsWith('/auth/login') ||
      endpoint.startsWith('/assistant/');

    let res = null;
    let lastFetchErr = null;
    const maxRemoteAttempts = hasRemote && isWakeupEndpoint ? 8 : 1;

    for (let attempt = 0; attempt < maxRemoteAttempts; attempt++) {
      try {
        res = await fetch(`${apiBase}${endpoint}`, {
          ...options,
          headers
        });
        lastFetchErr = null;
        if (!(hasRemote && isWakeupEndpoint && [502, 503, 504].includes(res.status))) {
          break;
        }
      } catch (fetchErr) {
        res = null;
        lastFetchErr = fetchErr;
        if (!hasRemote) break;
      }
      if (attempt + 1 < maxRemoteAttempts) {
        await new Promise((r) => setTimeout(r, Math.min(6000, 1800 + attempt * 800)));
      }
    }

    if (!res && lastFetchErr && (hasRemote || !isLocalHost)) {
      throw new Error(
        lastFetchErr.message ||
          'Unable to connect to Agriwise backend API. Render may be waking up—please wait a few seconds and retry.'
      );
    }

    const isProxyDown = (r) =>
      !r ||
      r.status === 502 ||
      r.status === 503 ||
      r.status === 504 ||
      (r.status === 500 && !(r.headers.get('content-type') || '').includes('application/json'));

    if (!hasRemote && isLocalHost && isProxyDown(res)) {
      const maxAttempts = method === 'GET' ? 6 : 3;
      const fallbackOrigins = [
        'http://127.0.0.1:8001',
        'http://localhost:8001',
        'http://127.0.0.1:8000',
        'http://localhost:8000',
      ];
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        for (const fallbackOrigin of fallbackOrigins) {
          try {
            const candidate = await fetch(`${fallbackOrigin}/api/v1${endpoint}`, {
              ...options,
              headers
            });
            if (!isProxyDown(candidate)) {
              res = candidate;
              break;
            }
          } catch {
            // Backend still booting or port not active
          }
        }
        if (res && !isProxyDown(res)) break;
        if (attempt + 1 < maxAttempts) {
          await new Promise((r) => setTimeout(r, 700));
        }
      }
      if (!res || isProxyDown(res)) {
        throw new Error('Backend server is unreachable (ports 8001/8000). Please ensure the backend server is running.');
      }
    }

    if (res.status === 401) {
      // Auto logout on expired session
      this.clearToken();
      this.clearUser();
    }

    const notifyBackendConfigNeeded = (message) => {
      if (typeof window !== 'undefined' && !hasRemote && !isLocalHost) {
        window.dispatchEvent(new CustomEvent('agriwise:backend-config-needed', { detail: { message } }));
      }
    };

    if (!res.ok) {
      const errData = await res.json().catch(() => ({
        detail: (res.status === 502 || res.status === 504)
          ? 'Backend API server is waking up or unreachable. Please wait a moment and try again.'
          : res.statusText
      }));
      if (errData?.code === 'BACKEND_URL_MISSING') {
        notifyBackendConfigNeeded(errData.detail);
      }
      throw new Error(errData.detail || 'Network error');
    }

    const respType = (res.headers.get('content-type') || '').toLowerCase();
    if (respType.includes('text/html')) {
      const msg = 'Backend API returned HTML instead of JSON. Check VITE_API_BASE_URL in your deployment settings.';
      notifyBackendConfigNeeded(msg);
      throw new Error(msg);
    }

    return res.json();
  },

  // Auth
  async login(email, password) {
    try {
      const data = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      this.setToken(data.access_token);
      this.setUser(data.user);
      return data;
    } catch (err) {
      // Safe offline demo fallback for demo accounts when backend server is offline or unconfigured
      const normalizedEmail = (email || '').trim().toLowerCase();
      const demoUser = DEMO_PROFILES[normalizedEmail];
      const msgLower = (err?.message || '').toLowerCase();
      const isConnectivityOrConfigErr =
        msgLower.includes('unreachable') ||
        msgLower.includes('network') ||
        msgLower.includes('fetch') ||
        msgLower.includes('html') ||
        msgLower.includes('vite_api_base_url') ||
        msgLower.includes('not configured') ||
        msgLower.includes('502') ||
        msgLower.includes('503') ||
        msgLower.includes('504');
      if (demoUser && isConnectivityOrConfigErr) {
        console.warn('[AgriWise] Backend unavailable. Activating offline demo profile for', demoUser.role);
        const demoData = {
          access_token: 'demo-token-' + demoUser.role.toLowerCase(),
          token_type: 'bearer',
          user: demoUser,
          isOfflineDemo: true
        };
        this.setToken(demoData.access_token);
        this.setUser(demoData.user);
        return demoData;
      }
      throw err;
    }
  },

  async register(payload) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    this.setToken(data.access_token);
    this.setUser(data.user);
    return data;
  },

  async sendEmailOtp(email) {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },

  async verifyEmailOtp(email, otp) {
    const data = await this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp })
    });
    this.setToken(data.access_token);
    this.setUser(data.user);
    return data;
  },

  async getMe() {
    return this.request('/auth/me');
  },

  async getProfile() {
    return this.request('/auth/profile');
  },

  async updatePreferences(pref) {
    return this.request('/auth/preferences', {
      method: 'PATCH',
      body: JSON.stringify(pref)
    });
  },

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    this.clearToken();
    this.clearUser();
  },

  // Farms
  getFarms: () => api.request('/farms'),
  createFarm: (farm) => api.request('/farms', { method: 'POST', body: JSON.stringify(farm) }),
  deleteFarm: (id) => api.request(`/farms/${id}`, { method: 'DELETE' }),
  getFarmActivities: (farmId) => api.request(`/farms/${farmId}/activities`),
  addFarmActivity: (farmId, act) => api.request(`/farms/${farmId}/activities`, { method: 'POST', body: JSON.stringify(act) }),
  getFarmExpenses: (farmId) => api.request(`/farms/${farmId}/expenses`),
  addFarmExpense: (farmId, exp) => api.request(`/farms/${farmId}/expenses`, { method: 'POST', body: JSON.stringify(exp) }),

  // Crops
  getCrops: (farmId) => api.request(farmId ? `/crops?farm_id=${farmId}` : '/crops'),
  createCrop: (crop) => api.request('/crops', { method: 'POST', body: JSON.stringify(crop) }),
  updateCrop: (id, updates) => api.request(`/crops/${id}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  deleteCrop: (id) => api.request(`/crops/${id}`, { method: 'DELETE' }),

  // Recommendation
  getCropRecommendation: (req) => api.request('/recommendations/crop', { method: 'POST', body: JSON.stringify(req) }),
  getRecommendationHistory: () => api.request('/recommendations/history'),

  // Weather (with direct Open-Meteo CORS fallback when deployed without backend)
  async getWeather(lat, lon, location) {
    const safeLat = Number(lat) || 28.9845;
    const safeLon = Number(lon) || 77.7064;
    const safeLoc = location || 'Meerut, Uttar Pradesh';
    try {
      return await api.request(`/weather?lat=${safeLat}&lon=${safeLon}&location=${encodeURIComponent(safeLoc)}`);
    } catch {
      const [wxRes, aqiRes] = await Promise.all([
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${safeLat}&longitude=${safeLon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=auto&forecast_days=7`
        ),
        fetch(
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${safeLat}&longitude=${safeLon}&current=us_aqi,pm2_5,pm10&timezone=auto`
        ).catch(() => null),
      ]);
      if (!wxRes.ok) throw new Error('Unable to fetch weather forecast');
      const wx = await wxRes.json();
      const aq = aqiRes && aqiRes.ok ? await aqiRes.json() : {};
      const cur = wx.current || {};
      const daily = wx.daily || {};
      const hourly = wx.hourly || {};
      const aqiVal = aq?.current?.us_aqi ?? 95;
      const condLabel = (code, isDay = 1) => {
        if (code === 0) return isDay ? 'Clear sky' : 'Clear night sky';
        if ([1, 2].includes(code)) return 'Partly cloudy';
        if (code === 3 || code === 45 || code === 48) return 'Overcast';
        if ([51, 53, 55, 61, 80].includes(code)) return 'Light rain';
        if ([63, 81].includes(code)) return 'Moderate rain';
        if ([65, 82].includes(code)) return 'Heavy rain';
        if ([95, 96, 99].includes(code)) return 'Thunderstorm';
        return 'Partly cloudy';
      };
      const iconName = (code, isDay = 1) => {
        if (code === 0) return isDay ? 'clear-day' : 'clear-night';
        if ([1, 2].includes(code)) return isDay ? 'partly-cloudy-day' : 'partly-cloudy-night';
        if (code === 3 || code === 45 || code === 48) return 'cloudy';
        if ([95, 96, 99].includes(code)) return 'thunderstorm';
        return 'rain';
      };
      const forecast = (daily.time || []).map((dtStr, i) => {
        const dObj = new Date(dtStr + 'T12:00:00');
        const wmo = daily.weather_code?.[i] ?? 1;
        return {
          date: dtStr,
          day: dObj.toLocaleDateString('en-US', { weekday: 'short' }),
          condition: condLabel(wmo, 1),
          icon: iconName(wmo, 1),
          temp_max: daily.temperature_2m_max?.[i] ?? 26,
          temp_min: daily.temperature_2m_min?.[i] ?? 14,
          precipitation_mm: daily.precipitation_sum?.[i] ?? 0,
          precipitation_prob: daily.precipitation_probability_max?.[i] ?? 0,
        };
      });
      const hourlyList = (hourly.time || []).slice(0, 24).map((tStr, i) => {
        const hr = parseInt(tStr.slice(11, 13), 10);
        const ampm = hr === 0 ? '12 AM' : hr < 12 ? `${hr} AM` : hr === 12 ? '12 PM' : `${hr - 12} PM`;
        const wmo = hourly.weather_code?.[i] ?? 1;
        const isD = hourly.is_day?.[i] ?? 1;
        return {
          time: tStr,
          label: ampm,
          temp: hourly.temperature_2m?.[i] ?? cur.temperature_2m ?? 22,
          precip_prob: hourly.precipitation_probability?.[i] ?? 0,
          condition: condLabel(wmo, isD),
          icon: iconName(wmo, isD),
          is_day: Boolean(isD),
        };
      });
      const wCode = cur.weather_code ?? 1;
      const isDayNow = cur.is_day ?? 1;
      return {
        location: safeLoc,
        latitude: safeLat,
        longitude: safeLon,
        temperature: cur.temperature_2m ?? 22,
        feels_like: cur.apparent_temperature ?? cur.temperature_2m ?? 22,
        humidity: cur.relative_humidity_2m ?? 60,
        rainfall: cur.precipitation ?? 0,
        wind_speed: cur.wind_speed_10m ?? 6,
        condition: condLabel(wCode, isDayNow),
        is_day: Boolean(isDayNow),
        current_icon: iconName(wCode, isDayNow),
        aqi: aqiVal,
        aqi_category: aqiVal <= 50 ? 'Good air quality' : aqiVal <= 100 ? 'Fair air quality' : aqiVal <= 200 ? 'Moderate air quality' : 'Poor air quality',
        pm2_5: aq?.current?.pm2_5 ?? 35,
        pm10: aq?.current?.pm10 ?? 68,
        hourly: hourlyList,
        forecast,
        agricultural_advisories: [
          {
            type: 'Weather Sync',
            severity: 'INFO',
            message: `Live Open-Meteo telemetry for ${safeLoc}. Connect your Render backend URL for personalized crop advisories.`,
          },
        ],
      };
    }
  },

  // Disease
  analyzeDisease: (formData) => api.request('/disease/analyze', { method: 'POST', body: formData }),
  getDiseaseHistory: () => api.request('/disease/history'),

  // RAG Assistant
  getAssistantStatus: () => api.request('/assistant/status'),
  translateTexts: (target_lang, target_lang_name, texts) =>
    api.request('/assistant/translate', {
      method: 'POST',
      body: JSON.stringify({ target_lang, target_lang_name, texts }),
    }),
  async chatAssistant(message, conversation_id, context = {}) {
    let savedLlm = {};
    try {
      const raw = sessionStorage.getItem('agriwise_llm_config') || localStorage.getItem('agriwise_llm_config');
      if (raw) savedLlm = JSON.parse(raw);
    } catch {
      savedLlm = {};
    }
    const savedSarvamKey =
      sessionStorage.getItem('agriwise_sarvam_key') || localStorage.getItem('agriwise_sarvam_key') || '';
    const effectiveProvider = context.llm_provider || savedLlm.provider || (savedSarvamKey ? 'sarvam' : undefined);
    const effectiveKey = context.llm_api_key || savedLlm.apiKey || savedSarvamKey || undefined;

    try {
      return await api.request('/assistant/chat', {
        method: 'POST',
        body: JSON.stringify({
          message,
          conversation_id,
          location: context.location,
          latitude: context.latitude,
          longitude: context.longitude,
          language: context.language,
          active_crops: context.active_crops,
          history: context.history,
          llm_provider: effectiveProvider,
          llm_api_key: effectiveKey,
        }),
      });
    } catch (err) {
      const msg = (err?.message || '').toLowerCase();
      if (msg.includes('unreachable') || msg.includes('failed to fetch') || msg.includes('network') || msg.includes('502') || msg.includes('504')) {
        return generateOfflineAgronomyReply(message, context);
      }
      throw err;
    }
  },
  getConversations: () => api.request('/assistant/conversations'),
  getConversationMessages: (id) => api.request(`/assistant/conversations/${id}`),
  deleteConversation: (id) => api.request(`/assistant/conversations/${id}`, { method: 'DELETE' }),
  clearAllConversations: () => api.request('/assistant/conversations', { method: 'DELETE' }),

  // Market
  getCommodities: () => api.request('/market/commodities'),
  getMarketForecast: (product, location) => api.request(`/market/forecast?product=${encodeURIComponent(product)}&location=${encodeURIComponent(location || 'Central Mandi Hub')}`),

  // Marketplace
  getProducts: (params = {}) => {
    const clean = {};
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') clean[k] = v;
    });
    const q = new URLSearchParams(clean).toString();
    return api.request(`/products${q ? '?' + q : ''}`);
  },
  createProduct: (prod) => api.request('/products', { method: 'POST', body: JSON.stringify(prod) }),
  getProductDetail: (id) => api.request(`/products/${id}`),
  updateProduct: (id, updates) => api.request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  deleteProduct: (id) => api.request(`/products/${id}`, { method: 'DELETE' }),

  // Orders
  createOrder: (order) => api.request('/orders', { method: 'POST', body: JSON.stringify(order) }),
  getOrders: () => api.request('/orders'),
  getOrderDetail: (id) => api.request(`/orders/${id}`),
  updateOrderStatus: (id, status) => api.request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Notifications
  getNotifications: () => api.request('/notifications'),
  markNotificationRead: (id) => api.request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => api.request('/notifications/mark-all-read', { method: 'POST' }),

  // FPO
  getFpoOverview: () => api.request('/fpo/overview'),

  // Admin
  getAdminMetrics: () => api.request('/admin/metrics'),
  getAllUsers: () => api.request('/admin/users'),
  toggleUserStatus: (id, account_status) => api.request(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ account_status }) }),
  updateUserRole: (id, role) => api.request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  getAuditLogs: () => api.request('/admin/audit-logs'),

  // Decision Support
  getDecisionSupport: (lat, lon, location) => {
    const params = new URLSearchParams();
    if (lat) params.append('lat', lat);
    if (lon) params.append('lon', lon);
    if (location) params.append('location', location);
    const qs = params.toString();
    return api.request(`/decision-support/dashboard${qs ? '?' + qs : ''}`);
  },

  // Delivery Partner Logistics & Telemetry
  getAssignedDeliveries: () => api.request('/delivery/orders/assigned'),
  getAvailableDeliveries: () => api.request('/delivery/orders/available'),
  getDeliveryHistory: () => api.request('/delivery/orders/history'),
  getDeliveryOrderDetail: (id) => api.request(`/delivery/orders/${id}`),
  claimDeliveryOrder: (id) => api.request(`/delivery/orders/${id}/claim`, { method: 'POST' }),
  updateDeliveryStatus: (id, payload) => api.request(`/delivery/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  confirmDeliveryOtp: (id, payload) => api.request(`/delivery/orders/${id}/confirm`, { method: 'POST', body: JSON.stringify(payload) }),
  updateDeliveryGps: (id, payload) => api.request(`/delivery/orders/${id}/gps`, { method: 'POST', body: JSON.stringify(payload) }),
  getDeliveryRouteOptimization: (id) => api.request(`/delivery/orders/${id}/route`),
  getDeliveryCheckpoints: (id) => api.request(`/delivery/orders/${id}/checkpoints`),
  getDeliveryTelemetry: () => api.request('/delivery/telemetry/overview'),

  // Gemini & Sarvam AI Multilingual Voice Assistant
  getVoiceConfig: () => api.request('/assistant/voice/config'),
  getVoiceFarmerContext: (location, lat, lon) => {
    const params = new URLSearchParams();
    if (location) params.append('location', location);
    if (lat) params.append('lat', lat);
    if (lon) params.append('lon', lon);
    const qs = params.toString();
    return api.request(`/assistant/voice/context${qs ? '?' + qs : ''}`);
  },
  synthesizeVoiceSpeech: (text, options = {}) =>
    api.request('/assistant/voice/tts', {
      method: 'POST',
      body: JSON.stringify({
        text,
        language: options.language || 'hi',
        speaker: options.speaker,
        sarvam_api_key: options.sarvam_api_key,
      }),
    }),
  transcribeVoiceAudio: (audioBlob, language = 'hi', keys = {}, filename = 'recording.wav') => {
    const fd = new FormData();
    fd.append('file', audioBlob, filename);
    fd.append('language', language);
    if (keys.sarvam_api_key) fd.append('sarvam_api_key', keys.sarvam_api_key);
    if (keys.gemini_api_key) fd.append('gemini_api_key', keys.gemini_api_key);
    return api.request('/assistant/voice/stt', { method: 'POST', body: fd });
  },
};

