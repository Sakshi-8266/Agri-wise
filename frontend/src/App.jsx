import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LandingView from './components/LandingView';
import FarmerDashboard from './components/FarmerDashboard';
import FarmManagement from './components/FarmManagement';
import CropRecommendationView from './components/CropRecommendationView';
import DiseaseScannerView from './components/DiseaseScannerView';
import WeatherCenterView from './components/WeatherCenterView';
import AgronomyAssistantView from './components/AgronomyAssistantView';
import MarketIntelligenceView from './components/MarketIntelligenceView';
import FarmerListingsView from './components/FarmerListingsView';
import FarmerOrdersView from './components/FarmerOrdersView';
import MarketplaceBuyer from './components/MarketplaceBuyer';
import BuyerOrdersView from './components/BuyerOrdersView';
import FpoDashboard from './components/FpoDashboard';
import AdminDashboard from './components/AdminDashboard';
import DeliveryDashboard from './components/DeliveryDashboard';
import CreateProductView from './components/CreateProductView';
import AuthModal from './components/AuthModal';
import ErrorBoundary from './components/ErrorBoundary';
import RakshakFabWidget from './components/RakshakFabWidget';
import LogoutConfirmModal from './components/LogoutConfirmModal';
import { ToastProvider } from './context/ToastContext';
import { api, DEMO_ACCOUNTS } from './api';
import { useLanguage } from './i18n/LanguageContext';
import { 
  Activity, Layers, Camera, CloudSun, 
  TrendingUp, ShoppingBag, Package, Users, ShieldAlert,
  Truck, Navigation, CheckCircle2, Sprout, Server, X
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState('Farmer');
  const [activeTab, setActiveTab] = useState('overview');
  const [theme, setTheme] = useState('light');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [backendConfigNeeded, setBackendConfigNeeded] = useState(false);
  const [backendUrlInput, setBackendUrlInput] = useState('https://agri-wise.onrender.com');
  const [backendUrlStatus, setBackendUrlStatus] = useState('');
  const [connectingBackend, setConnectingBackend] = useState(false);

  useEffect(() => {
    const onConfigNeeded = () => setBackendConfigNeeded(true);
    window.addEventListener('agriwise:backend-config-needed', onConfigNeeded);

    // Pre-warm remote Render backend on initial mount if configured
    if (api.hasConfiguredRemoteBackend()) {
      const origin = api.getEffectiveApiBase().replace(/\/api\/v1$/i, '');
      if (origin.startsWith('http')) {
        fetch(`${origin}/health`).catch(() => {});
      }
    }

    return () => window.removeEventListener('agriwise:backend-config-needed', onConfigNeeded);
  }, []);

  const handleSaveBackendUrl = async (e) => {
    e.preventDefault();
    setBackendUrlStatus('');
    setConnectingBackend(true);
    try {
      await api.testBackendHealth(backendUrlInput);
      api.setBackendUrlOverride(backendUrlInput);
      setBackendConfigNeeded(false);
      window.location.reload();
    } catch (err) {
      setBackendUrlStatus(err.message || 'Could not reach /health on that URL.');
    } finally {
      setConnectingBackend(false);
    }
  };

  // Auto-login default demo farmer on first load
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const storedUser = api.getUser();
    if (storedUser) {
      setCurrentUser(storedUser);
      setCurrentRole(storedUser.role);
    } else {
      handleRoleSwitch('Farmer');
    }
  }, [theme]);

  // Open auth modal if activeTab is 'login', redirect deprecated tab, and smoothly scroll to top on view change
  useEffect(() => {
    if (activeTab === 'login') {
      setShowAuthModal(true);
      setActiveTab(currentUser ? 'overview' : 'landing');
      return;
    } else if (activeTab === 'recommendations') {
      setActiveTab('overview');
      return;
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab, currentUser]);

  const handleRoleSwitch = async (roleKey) => {
    const acc = DEMO_ACCOUNTS[roleKey];
    if (!acc) return;
    try {
      const data = await api.login(acc.email, acc.password);
      setCurrentUser(data.user);
      setCurrentRole(data.user.role);

      if (roleKey === 'Farmer') setActiveTab('overview');
      else if (roleKey === 'Buyer') setActiveTab('marketplace');
      else if (roleKey === 'Delivery') setActiveTab('delivery-ops');
      else if (roleKey === 'FPO') setActiveTab('fpo');
      else if (roleKey === 'Admin') setActiveTab('admin');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = async () => {
    setShowLogoutModal(false);
    await api.logout();
    setCurrentUser(null);
    setActiveTab('landing');
  };

  const handleExitToLanding = () => {
    setShowLogoutModal(false);
    setActiveTab('landing');
  };

  const { t } = useLanguage();

  // Functionally grouped sidebar navigation items
  const getRoleTabGroups = () => {
    const role = currentRole || 'Farmer';

    if (role === 'Farmer') {
      return [
        {
          group: t('nav.groupOps', 'Farm Operations & Records'),
          items: [
            { id: 'overview', label: t('nav.overview', 'Dashboard'), icon: <Activity size={16} /> },
            { id: 'farms', label: t('nav.farms', 'Farms & Crops'), icon: <Layers size={16} /> },
          ]
        },
        {
          group: t('nav.groupDecision', 'Decision Intelligence'),
          items: [
            { id: 'crops-recommend', label: t('nav.cropsRecommend', 'Crop Advisory'), icon: <Sprout size={16} /> },
            { id: 'disease', label: t('nav.disease', 'Disease Scanner'), icon: <Camera size={16} /> },
            { id: 'weather', label: t('nav.weather', 'Weather & Soil'), icon: <CloudSun size={16} /> },
          ]
        },
        {
          group: t('nav.groupCommerce', 'Financial Commerce'),
          items: [
            { id: 'market', label: t('nav.market', 'Demand Forecast'), icon: <TrendingUp size={16} /> },
            { id: 'listings', label: t('nav.listings', 'Produce Listings'), icon: <ShoppingBag size={16} /> },
            { id: 'orders', label: t('nav.orders', 'Orders Received'), icon: <Package size={16} /> },
          ]
        }
      ];
    } else if (role === 'Buyer') {
      return [
        {
          group: t('nav.groupBuyerCommerce', 'Produce Marketplace'),
          items: [
            { id: 'marketplace', label: t('nav.marketplace', 'Discover Produce'), icon: <ShoppingBag size={16} /> },
            { id: 'buyer-orders', label: t('nav.buyerOrders', 'My Orders & Tracking'), icon: <Package size={16} /> },
          ]
        },
        {
          group: t('nav.groupMarketIntel', 'Market Intelligence'),
          items: [
            { id: 'market', label: t('nav.market', 'Mandi Demand Trends'), icon: <TrendingUp size={16} /> },
          ]
        }
      ];
    } else if (role === 'Delivery') {
      return [
        {
          group: t('nav.groupDelivery', 'Logistics & Dispatch'),
          items: [
            { id: 'delivery-ops', label: t('nav.deliveryOps', 'Assigned Deliveries & Dispatch'), icon: <Truck size={16} /> },
            { id: 'delivery-gps', label: t('nav.deliveryGps', 'Live GPS & Route Optimization'), icon: <Navigation size={16} /> },
            { id: 'delivery-history', label: t('nav.deliveryHistory', 'Logistics History & Earnings'), icon: <CheckCircle2 size={16} /> },
          ]
        }
      ];
    } else if (role === 'FPO') {
      return [
        {
          group: t('nav.groupFpo', 'FPO Management'),
          items: [
            { id: 'fpo', label: t('nav.fpo', 'FPO Overview & Aggregated Supply'), icon: <Users size={16} /> },
            { id: 'marketplace', label: t('nav.marketplace', 'Marketplace Directory'), icon: <ShoppingBag size={16} /> },
            { id: 'market', label: t('nav.market', 'Mandi Demand Trends'), icon: <TrendingUp size={16} /> },
          ]
        }
      ];
    } else if (role === 'Admin') {
      return [
        {
          group: t('nav.groupAdmin', 'Platform Telemetry & Audit'),
          items: [
            { id: 'admin', label: t('nav.admin', 'Platform Telemetry & Audit'), icon: <ShieldAlert size={16} /> },
            { id: 'farms', label: t('nav.farms', 'Farms Directory'), icon: <Layers size={16} /> },
            { id: 'marketplace', label: t('nav.marketplace', 'Listing Moderation'), icon: <ShoppingBag size={16} /> },
          ]
        }
      ];
    }
    return [];
  };

  const tabGroups = getRoleTabGroups();
  const allTabs = tabGroups.flatMap(g => g.items);
  const activeTabObj = allTabs.find(t => t.id === activeTab);

  const isLanding = !currentUser || activeTab === 'landing';

  return (
    <ToastProvider>
      {isLanding ? (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
          {/* Landing Top Navbar */}
          <Navbar 
            isLanding={true}
            currentUser={currentUser}
            currentRole={currentRole}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onRoleSwitch={handleRoleSwitch}
            onLogout={handleLogout}
            onOpenLogin={() => setShowAuthModal(true)}
          />

          {/* Public Landing View */}
          <main style={{ flex: 1, maxWidth: '1360px', width: '100%', margin: '0 auto', padding: '0 24px 60px' }}>
            <LandingView 
              onRoleSwitch={handleRoleSwitch} 
              onLoginSuccess={() => setActiveTab('overview')} 
              onOpenLogin={() => setShowAuthModal(true)}
            />
          </main>

          {/* Platform Footer */}
          <footer style={{
            borderTop: '1px solid rgba(24, 27, 24, 0.09)',
            padding: '24px',
            textAlign: 'center',
            fontSize: '0.8rem',
            color: '#374151',
            background: '#ffffff'
          }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <strong style={{ color: '#4B915C' }}>agriwise FIELD DESK</strong> • Smart Agriculture, Farm Records & Market Intelligence
              </div>
              <div>
                Enterprise Agricultural Intelligence Platform
              </div>
            </div>
          </footer>
        </div>
      ) : (
        /* Logged-in App Layout: Dedicated Sidebar Navigation on the Left */
        <div style={{ display: 'flex', minHeight: '100vh', width: '100%', maxWidth: '100vw', overflowX: 'hidden', background: 'var(--bg-primary)' }}>
          {/* Sidebar Navigation */}
          <Sidebar 
            currentUser={currentUser}
            currentRole={currentRole}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            tabGroups={tabGroups}
            onLogout={handleLogout}
            onOpenProfile={() => setShowProfileModal(true)}
          />

          {/* Main Workspace Area (Header + Active Module Content) with offset for Fixed Sidebar */}
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column', 
            minWidth: 0, 
            marginLeft: '264px',
            width: 'calc(100% - 264px)', 
            overflowX: 'hidden' 
          }}>
            <Navbar 
              isLanding={false}
              currentUser={currentUser}
              currentRole={currentRole}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onRoleSwitch={handleRoleSwitch}
              onLogout={handleLogout}
              onOpenLogin={() => setShowAuthModal(true)}
              activeTabLabel={
                activeTabObj?.label ||
                (activeTab === 'create-product' ? t('nav.createProduct', 'Create a Product') : undefined)
              }
              showProfileModal={showProfileModal}
              setShowProfileModal={setShowProfileModal}
            />

            <main style={{ flex: 1, padding: '20px 24px 60px', width: '100%', maxWidth: '1440px', boxSizing: 'border-box', margin: '0 auto' }}>
              <ErrorBoundary key={activeTab}>
                {activeTab === 'overview' && <FarmerDashboard onNavigate={setActiveTab} />}
                {activeTab === 'crops-recommend' && <CropRecommendationView />}
                {activeTab === 'farms' && <FarmManagement />}
                {activeTab === 'disease' && <DiseaseScannerView />}
                {activeTab === 'weather' && <WeatherCenterView />}
                {activeTab === 'assistant' && <AgronomyAssistantView />}
                {activeTab === 'market' && <MarketIntelligenceView />}
                {activeTab === 'listings' && <FarmerListingsView onNavigate={setActiveTab} />}
                {activeTab === 'create-product' && <CreateProductView onNavigate={setActiveTab} />}
                {activeTab === 'orders' && <FarmerOrdersView />}
                {activeTab === 'marketplace' && <MarketplaceBuyer onNavigate={setActiveTab} />}
                {activeTab === 'buyer-orders' && <BuyerOrdersView onNavigate={setActiveTab} />}
                {activeTab === 'fpo' && <FpoDashboard />}
                {activeTab === 'admin' && <AdminDashboard />}
                {(activeTab === 'delivery-ops' || activeTab === 'delivery-gps' || activeTab === 'delivery-history') && (
                  <DeliveryDashboard activeSubTab={activeTab} setActiveSubTab={setActiveTab} />
                )}
              </ErrorBoundary>
            </main>

            <footer style={{
              borderTop: '1px solid rgba(24, 27, 24, 0.09)',
              padding: '16px 32px',
              fontSize: '0.78rem',
              color: '#374151',
              background: '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <strong style={{ color: '#4B915C' }}>agriwise FIELD DESK</strong> • Real-time Agronomy & Telemetry Network
              </div>
              <div style={{ color: '#78716C' }}>
                Role: <strong style={{ color: '#4B915C' }}>{currentRole}</strong> • Session Active
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* Persistent Rakshak AI Corner Toggle Widget (Accessible across every page) */}
      <RakshakFabWidget />

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        onRoleSwitch={handleRoleSwitch}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setCurrentRole(user.role);
          if (user.role === 'Farmer') setActiveTab('overview');
          else if (user.role === 'Buyer') setActiveTab('marketplace');
          else if (user.role === 'Delivery') setActiveTab('delivery-ops');
          else if (user.role === 'FPO') setActiveTab('fpo');
          else if (user.role === 'Admin') setActiveTab('admin');
          setShowAuthModal(false);
        }}
      />

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal 
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirmLogout={handleConfirmLogout}
        onExitToLanding={handleExitToLanding}
        currentUser={currentUser}
      />

      {/* Deployed Static Frontend Backend Setup Banner (Only shown if deployed without VITE_API_BASE_URL) */}
      {backendConfigNeeded && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            left: '20px',
            zIndex: 9998,
            maxWidth: '460px',
            width: 'calc(100vw - 40px)',
            background: '#FFFFFF',
            border: '1.5px solid #C68314',
            borderRadius: '16px',
            boxShadow: '0 16px 40px rgba(29, 34, 27, 0.22)',
            padding: '16px 18px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Server size={18} color="#C68314" />
              <strong style={{ fontSize: '0.88rem', color: '#1D221B' }}>Connect Deployed Backend API</strong>
            </div>
            <button
              type="button"
              onClick={() => setBackendConfigNeeded(false)}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#4E544E', padding: '2px' }}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
          <p style={{ fontSize: '0.76rem', color: '#4E544E', margin: '0 0 10px', lineHeight: 1.45 }}>
            This static deployment has no <code>VITE_API_BASE_URL</code> configured. Paste your live Render backend URL below (or set <code>VITE_API_BASE_URL</code> in Vercel Environment Variables and redeploy).
          </p>
          <form onSubmit={handleSaveBackendUrl} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="url"
              required
              className="form-input"
              value={backendUrlInput}
              onChange={(e) => setBackendUrlInput(e.target.value)}
              placeholder="https://agriwise-backend.onrender.com"
              style={{ flex: 1, minWidth: '200px', padding: '7px 10px', fontSize: '0.8rem' }}
            />
            <button type="submit" className="btn-primary" disabled={connectingBackend} style={{ padding: '7px 14px', fontSize: '0.78rem' }}>
              {connectingBackend ? 'Checking...' : 'Connect'}
            </button>
          </form>
          {backendUrlStatus && (
            <div style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, marginTop: '6px' }}>
              {backendUrlStatus}
            </div>
          )}
        </div>
      )}
    </ToastProvider>
  );
}
