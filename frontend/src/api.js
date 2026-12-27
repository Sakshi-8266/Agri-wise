import { generateOfflineAgronomyReply } from './data/localAgronomyFallback';

const ENV_RAW_BASE = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '').trim();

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
  const cleanOrigin = normalizeBackendOrigin(override) || normalizeBackendOrigin(ENV_RAW_BASE);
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

    let res = null;
    try {
      res = await fetch(`${apiBase}${endpoint}`, {
        ...options,
        headers
      });
    } catch (fetchErr) {
      res = null;
      if (hasRemote || !isLocalHost) {
        throw new Error(fetchErr.message || 'Unable to connect to Agriwise backend API. Please check your internet connection or verify the backend service status.');
      }
    }

    const isProxyDown = (r) =>
      !r ||
      r.status === 502 ||
      r.status === 503 ||
      r.status === 504 ||
      (r.status === 500 && !(r.headers.get('content-type') || '').includes('application/json'));

    // Handle Render free-tier cold start (502/503/504) cleanly on idempotent GETs
    if (hasRemote && method === 'GET' && res && [502, 503, 504].includes(res.status)) {
      await new Promise((r) => setTimeout(r, 2200));
      try {
        res = await fetch(`${apiBase}${endpoint}`, { ...options, headers });
      } catch {
        // fall through to normal error handling
      }
    }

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

    if (!res.ok) {
      const errData = await res.json().catch(() => ({
        detail: (res.status === 502 || res.status === 504)
          ? 'Backend API server is waking up or unreachable. Please wait a moment and try again.'
          : res.statusText
      }));
      throw new Error(errData.detail || 'Network error');
    }

    const respType = (res.headers.get('content-type') || '').toLowerCase();
    if (respType.includes('text/html')) {
      throw new Error('Backend API returned HTML instead of JSON. Check VITE_API_BASE_URL in your deployment settings.');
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
      // Safe offline demo fallback for demo accounts when backend server is offline
      const normalizedEmail = (email || '').trim().toLowerCase();
      const demoUser = DEMO_PROFILES[normalizedEmail];
      if (demoUser && (err.message.includes('unreachable') || err.message.includes('Network') || err.message.includes('fetch') || err.message.includes('502') || err.message.includes('504'))) {
        console.warn('[AgriWise] Backend is offline. Activating offline demo profile for', demoUser.role);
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

  // Weather
  getWeather: (lat, lon, location) => api.request(`/weather?lat=${lat || 22.5645}&lon=${lon || 72.9289}&location=${encodeURIComponent(location || 'Anand, Gujarat')}`),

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
      const raw = sessionStorage.getItem('agriwise_llm_config');
      if (raw) savedLlm = JSON.parse(raw);
    } catch {
      savedLlm = {};
    }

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
          llm_provider: context.llm_provider || savedLlm.provider || undefined,
          llm_api_key: context.llm_api_key || savedLlm.apiKey || undefined,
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

