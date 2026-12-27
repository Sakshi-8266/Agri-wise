import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus, MapPin, Layers, Droplets, Calendar, DollarSign,
  CheckCircle, X, Sprout, AlertCircle, Compass, Navigation
} from 'lucide-react';
import { api } from '../api';
import { formatDate } from '../utils/dateFormatter';
import { useLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import WavyProgressLoader from './WavyProgressLoader';

/**
 * Shared Portal Modal Shell for smooth, full-viewport opening with Escape & backdrop close.
 */
function FarmModalShell({ isOpen, onClose, title, subtitle, icon, maxWidth = '560px', children }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="agri-modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(22, 42, 28, 0.52)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '20px',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="agri-modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth,
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          background: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #C6E3CB',
          boxShadow: '0 24px 60px rgba(22, 42, 28, 0.28)',
          overflow: 'hidden',
        }}
      >
        {/* Unified Light Meadow Modal Header */}
        <div
          style={{
            background: '#EAF6EC',
            borderBottom: '1px solid #C6E3CB',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '11px',
                background: '#FFFFFF',
                border: '1px solid #C6E3CB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2F6B3E',
                flexShrink: 0,
              }}
            >
              {icon}
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: '1.15rem', color: '#1D221B', fontWeight: 800, margin: 0 }}>
                {title}
              </h3>
              {subtitle && (
                <p style={{ fontSize: '0.76rem', color: '#4E544E', margin: '2px 0 0' }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#FFFFFF',
              border: '1px solid #C6E3CB',
              color: '#1D221B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ padding: '22px 24px', overflowY: 'auto' }}>{children}</div>
      </div>
    </div>,
    document.body
  );
}

export default function FarmManagement() {
  const { location: activeLocation } = useLocation();
  const { showToast } = useToast();

  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [crops, setCrops] = useState([]);
  const [activities, setActivities] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modals
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [showAddCrop, setShowAddCrop] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);

  // Forms
  const defaultLocText = `${activeLocation?.city || 'Meerut'}, ${activeLocation?.state || 'Uttar Pradesh'}`;
  const [farmForm, setFarmForm] = useState({
    farm_name: '',
    location: defaultLocText,
    area: '',
    area_unit: 'Acres',
    soil_type: 'Loamy Alluvial',
    irrigation_type: 'Drip',
    water_resources: '',
    description: '',
  });
  const [farmErrors, setFarmErrors] = useState({});

  const [cropForm, setCropForm] = useState({
    region: 'Western Plain Zone (Gujarat)',
    season: 'Rabi',
    sowing_date: '',
    expected_harvest_date: '',
    crop_name: '',
    crop_variety: '',
    cultivated_area: '',
    growth_stage: 'Vegetative',
  });
  const [cropErrors, setCropErrors] = useState({});
  const [cropSubmitAttempted, setCropSubmitAttempted] = useState(false);

  const [activityForm, setActivityForm] = useState({
    activity_type: 'Irrigation',
    activity_date: new Date().toISOString().split('T')[0],
    description: '',
    cost: '0',
  });
  const [expenseForm, setExpenseForm] = useState({
    category: 'Fertilizer',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
  });

  useEffect(() => {
    loadFarms();
  }, []);

  useEffect(() => {
    if (selectedFarm) {
      loadFarmDetails(selectedFarm.id);
    }
  }, [selectedFarm]);

  const loadFarms = async () => {
    setLoading(true);
    try {
      const data = await api.getFarms();
      setFarms(data || []);
      if (data && data.length > 0) {
        setSelectedFarm((prev) => data.find((f) => f.id === prev?.id) || data[0]);
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Could not load farm records', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadFarmDetails = async (farmId) => {
    try {
      const [cropsData, actData, expData] = await Promise.all([
        api.getCrops(farmId),
        api.getFarmActivities(farmId),
        api.getFarmExpenses(farmId),
      ]);
      setCrops(cropsData || []);
      setActivities(actData || []);
      setExpenses(expData || []);
    } catch (err) {
      console.error(err);
    }
  };

  const openRegisterFarmModal = () => {
    setFarmErrors({});
    setFarmForm((prev) => ({
      ...prev,
      location: prev.location || `${activeLocation?.city || 'Meerut'}, ${activeLocation?.state || 'Uttar Pradesh'}`,
    }));
    setShowAddFarm(true);
  };

  const handleCreateFarm = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!farmForm.farm_name.trim()) errs.farm_name = 'Farm name is required';
    if (!farmForm.location.trim()) errs.location = 'Location / village is required';
    if (!farmForm.area || parseFloat(farmForm.area) <= 0) errs.area = 'Enter valid area (> 0)';
    setFarmErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      const created = await api.createFarm({
        farm_name: farmForm.farm_name.trim(),
        location: farmForm.location.trim(),
        latitude: activeLocation?.latitude || undefined,
        longitude: activeLocation?.longitude || undefined,
        area: parseFloat(farmForm.area),
        area_unit: farmForm.area_unit,
        soil_type: farmForm.soil_type,
        irrigation_type: farmForm.irrigation_type,
        water_resources: farmForm.water_resources.trim() || undefined,
        description: farmForm.description.trim() || undefined,
      });
      setShowAddFarm(false);
      setFarmForm({
        farm_name: '',
        location: defaultLocText,
        area: '',
        area_unit: 'Acres',
        soil_type: 'Loamy Alluvial',
        irrigation_type: 'Drip',
        water_resources: '',
        description: '',
      });
      setFarmErrors({});
      showToast(`"${created?.farm_name || 'New farm'}" registered successfully!`, 'success');
      await loadFarms();
      if (created?.id) setSelectedFarm(created);
    } catch (err) {
      showToast(err.message || 'Failed to register farm', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCrop = async (e) => {
    e.preventDefault();
    if (!selectedFarm) return;

    setCropSubmitAttempted(true);
    const errors = {};

    if (!cropForm.region || !cropForm.region.trim()) errors.region = 'Region selection is mandatory *';
    if (!cropForm.sowing_date) errors.sowing_date = 'Sowing date is mandatory *';
    if (!cropForm.expected_harvest_date) {
      errors.expected_harvest_date = 'Expected harvest date is mandatory *';
    } else if (cropForm.sowing_date && cropForm.expected_harvest_date < cropForm.sowing_date) {
      errors.expected_harvest_date = 'Harvest date must be after sowing date *';
    }
    if (!cropForm.crop_name || !cropForm.crop_name.trim()) errors.crop_name = 'Crop name is mandatory *';
    if (!cropForm.season) errors.season = 'Season selection is mandatory *';
    if (!cropForm.cultivated_area || parseFloat(cropForm.cultivated_area) <= 0) {
      errors.cultivated_area = 'Valid cultivated area is mandatory *';
    }
    if (!cropForm.growth_stage) errors.growth_stage = 'Growth stage is mandatory *';

    setCropErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      await api.createCrop({
        ...cropForm,
        farm_id: selectedFarm.id,
        cultivated_area: parseFloat(cropForm.cultivated_area || 0),
      });
      setShowAddCrop(false);
      setCropSubmitAttempted(false);
      setCropErrors({});
      setCropForm({
        region: selectedFarm.location || 'Western Plain Zone (Gujarat)',
        season: 'Rabi',
        sowing_date: '',
        expected_harvest_date: '',
        crop_name: '',
        crop_variety: '',
        cultivated_area: '',
        growth_stage: 'Vegetative',
      });
      showToast(`Crop batch "${cropForm.crop_name.trim()}" registered!`, 'success');
      loadFarmDetails(selectedFarm.id);
    } catch (err) {
      showToast(err.message || 'Failed to add crop batch', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    if (!selectedFarm) return;
    setSaving(true);
    try {
      await api.addFarmActivity(selectedFarm.id, {
        ...activityForm,
        farm_id: selectedFarm.id,
        cost: parseFloat(activityForm.cost || 0),
      });
      setShowAddActivity(false);
      setActivityForm({
        activity_type: 'Irrigation',
        activity_date: new Date().toISOString().split('T')[0],
        description: '',
        cost: '0',
      });
      showToast('Field activity recorded!', 'success');
      loadFarmDetails(selectedFarm.id);
    } catch (err) {
      showToast(err.message || 'Failed to log activity', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!selectedFarm) return;
    setSaving(true);
    try {
      await api.addFarmExpense(selectedFarm.id, {
        ...expenseForm,
        farm_id: selectedFarm.id,
        amount: parseFloat(expenseForm.amount),
      });
      setShowAddExpense(false);
      setExpenseForm({
        category: 'Fertilizer',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
      });
      showToast('Farm input expense saved!', 'success');
      loadFarmDetails(selectedFarm.id);
    } catch (err) {
      showToast(err.message || 'Failed to save expense', 'error');
    } finally {
      setSaving(false);
    }
  };

  const totalFarmExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '72vh', width: '100%' }}>
        <WavyProgressLoader text="Loading farms & crop records..." />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: '24px 0' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', color: '#1D221B', fontWeight: 800 }}>Farm & Cultivation Management</h2>
          <p style={{ color: '#576c60', fontSize: '0.9rem' }}>
            Multi-farm land records, crop growth phase tracking, field operations log, and granular input accounting.
          </p>
        </div>

        <button type="button" className="btn-primary" onClick={openRegisterFarmModal}>
          <Plus size={16} /> Register New Farm
        </button>
      </div>

      {/* Farms List Tabs */}
      <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '24px' }}>
        {farms.map((f) => {
          const isSelected = selectedFarm?.id === f.id;
          return (
            <div
              key={f.id}
              onClick={() => setSelectedFarm(f)}
              className="glass-card"
              style={{
                padding: '16px 20px',
                minWidth: '240px',
                cursor: 'pointer',
                borderColor: isSelected ? '#6EC081' : 'rgba(24, 27, 24, 0.06)',
                background: isSelected ? '#eef4f0' : '#ffffff',
                boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: '#4B915C' }}>{f.farm_name}</span>
                {isSelected && <CheckCircle size={16} color="#2d5740" />}
              </div>
              <p style={{ fontSize: '0.78rem', color: '#576c60', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={12} /> {f.location}
              </p>
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px', fontSize: '0.75rem', color: '#788c80' }}>
                <span>
                  <strong style={{ color: '#4B915C' }}>{f.area}</strong> {f.area_unit}
                </span>
                <span>•</span>
                <span>{f.soil_type}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Farm Details */}
      {selectedFarm ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px', alignItems: 'start' }}>
          {/* Left Column: Crop Records & Activities */}
          <div>
            <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: '#1D221B', fontWeight: 700 }}>Active Crop Cultivation Records</h3>
                  <p style={{ fontSize: '0.8rem', color: '#576c60' }}>Tracks phenological stages and expected harvest dates.</p>
                </div>
                <button type="button" className="btn-secondary" onClick={() => setShowAddCrop(true)}>
                  <Plus size={14} /> Add Crop
                </button>
              </div>

              {crops.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: '#788c80', textAlign: 'center', padding: '24px 0' }}>
                  No active crops recorded for this farm yet. Click "Add Crop" to register a cultivation batch.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {crops.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        padding: '16px',
                        background: '#fcfbf8',
                        border: '1px solid rgba(24, 27, 24, 0.06)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '1rem', fontWeight: 700, color: '#4B915C' }}>{c.crop_name}</span>
                            <span className="badge badge-emerald">{c.season}</span>
                            {c.region && (
                              <span style={{ fontSize: '0.72rem', background: 'rgba(72, 142, 86, 0.08)', color: '#4B915C', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>
                                {c.region}
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            Variety: {c.crop_variety || 'Standard Cultivar'} • Area: {c.cultivated_area || selectedFarm.area} Acres
                          </p>
                        </div>
                        <span className="badge badge-amber">{c.growth_stage}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '8px' }}>
                        <span>
                          <strong style={{ color: '#4B915C' }}>Sown Date:</strong> {formatDate(c.sowing_date, 'readable')}{' '}
                          <span style={{ color: '#687e72' }}>({formatDate(c.sowing_date, 'regional')})</span>
                        </span>
                        <span>
                          <strong style={{ color: '#4B915C' }}>Expected Harvest:</strong> {formatDate(c.expected_harvest_date, 'readable')}{' '}
                          <span style={{ color: '#687e72' }}>({formatDate(c.expected_harvest_date, 'regional')})</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Farm Activities Log */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: '#1D221B', fontWeight: 700 }}>Field Activities & Interventions</h3>
                  <p style={{ fontSize: '0.8rem', color: '#576c60' }}>Log of sowing, irrigation, fertilizer, spraying, and weeding.</p>
                </div>
                <button type="button" className="btn-secondary" onClick={() => setShowAddActivity(true)}>
                  <Plus size={14} /> Log Activity
                </button>
              </div>

              {activities.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: '#788c80', textAlign: 'center', padding: '16px 0' }}>
                  No activities logged yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {activities.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        padding: '12px 16px',
                        background: '#fcfbf8',
                        border: '1px solid rgba(24, 27, 24, 0.06)',
                        borderLeft: '3px solid #6EC081',
                        borderRadius: '4px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#4B915C' }}>{a.activity_type}</span>
                          <span style={{ fontSize: '0.74rem', color: '#788c80' }}>{a.activity_date}</span>
                        </div>
                        <p style={{ fontSize: '0.78rem', color: '#4a5c52', marginTop: '2px' }}>{a.description}</p>
                      </div>
                      {a.cost > 0 && (
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#b47818' }}>₹{a.cost}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Farm Expenses Accounting */}
          <div>
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: '#1D221B', fontWeight: 700 }}>Input Cost & Expense Accounting</h3>
                  <p style={{ fontSize: '0.8rem', color: '#576c60' }}>Granular breakdown of operational farm inputs.</p>
                </div>
                <button type="button" className="btn-secondary" onClick={() => setShowAddExpense(true)}>
                  <Plus size={14} /> Add Expense
                </button>
              </div>

              <div
                style={{
                  background: '#fdfbf6',
                  border: '1px solid rgba(180, 120, 24, 0.25)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '16px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.78rem', color: '#946d14', fontWeight: 700 }}>CUMULATIVE PLOT EXPENSES</span>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#4B915C' }}>
                    ₹{totalFarmExpenses.toLocaleString()}
                  </div>
                </div>
                <DollarSign size={28} color="#946d14" />
              </div>

              {expenses.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: '#788c80', textAlign: 'center', padding: '16px 0' }}>
                  No expenses recorded for this plot.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {expenses.map((exp) => (
                    <div
                      key={exp.id}
                      style={{
                        padding: '10px 14px',
                        background: '#fcfbf8',
                        border: '1px solid rgba(24, 27, 24, 0.06)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4B915C' }}>{exp.category}</span>
                        <p style={{ fontSize: '0.74rem', color: '#788c80' }}>{exp.description || 'Farm Input'}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#b47818' }}>₹{exp.amount.toLocaleString()}</span>
                        <p style={{ fontSize: '0.7rem', color: '#788c80' }}>{exp.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '44px 24px', textAlign: 'center' }}>
          <Layers size={40} color="#2F6B3E" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.2rem', color: '#1D221B', fontWeight: 800 }}>No Farms Registered Yet</h3>
          <p style={{ fontSize: '0.86rem', color: '#4E544E', maxWidth: '460px', margin: '6px auto 18px' }}>
            Register your first farm plot to track crops, field activities, irrigation schedules, and input expenses.
          </p>
          <button type="button" className="btn-primary" onClick={openRegisterFarmModal}>
            <Plus size={16} /> Register New Farm
          </button>
        </div>
      )}

      {/* Modal 1: Register New Farm */}
      <FarmModalShell
        isOpen={showAddFarm}
        onClose={() => setShowAddFarm(false)}
        title="Register New Farm Plot"
        subtitle="Add land parcel dimensions, soil profile, and irrigation setup"
        icon={<Layers size={20} />}
        maxWidth="560px"
      >
        <form onSubmit={handleCreateFarm} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label className="form-label">
              Farm / Plot Name <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              className="form-input"
              value={farmForm.farm_name}
              onChange={(e) => {
                setFarmForm({ ...farmForm, farm_name: e.target.value });
                if (farmErrors.farm_name) setFarmErrors({ ...farmErrors, farm_name: null });
              }}
              placeholder="e.g. Ganga Valley Plot A"
              style={farmErrors.farm_name ? { borderColor: '#DC2626' } : undefined}
            />
            {farmErrors.farm_name && (
              <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, display: 'block', marginTop: '4px' }}>
                {farmErrors.farm_name}
              </span>
            )}
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>
                Location / Village / District <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  setFarmForm({
                    ...farmForm,
                    location: `${activeLocation?.city || 'Meerut'}, ${activeLocation?.state || 'Uttar Pradesh'}`,
                  })
                }
                style={{
                  background: '#EAF6EC',
                  border: '1px solid #C6E3CB',
                  color: '#254D31',
                  fontSize: '0.71rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Navigation size={11} /> Use {activeLocation?.city || 'Active Location'}
              </button>
            </div>
            <input
              className="form-input"
              value={farmForm.location}
              onChange={(e) => {
                setFarmForm({ ...farmForm, location: e.target.value });
                if (farmErrors.location) setFarmErrors({ ...farmErrors, location: null });
              }}
              placeholder="e.g. Sardhana Road, Meerut, Uttar Pradesh"
              style={farmErrors.location ? { borderColor: '#DC2626' } : undefined}
            />
            {farmErrors.location && (
              <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, display: 'block', marginTop: '4px' }}>
                {farmErrors.location}
              </span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label">
                Cultivated Area <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="form-input"
                value={farmForm.area}
                onChange={(e) => {
                  setFarmForm({ ...farmForm, area: e.target.value });
                  if (farmErrors.area) setFarmErrors({ ...farmErrors, area: null });
                }}
                placeholder="e.g. 10.5"
                style={farmErrors.area ? { borderColor: '#DC2626' } : undefined}
              />
              {farmErrors.area && (
                <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, display: 'block', marginTop: '4px' }}>
                  {farmErrors.area}
                </span>
              )}
            </div>

            <div>
              <label className="form-label">Area Unit</label>
              <select
                className="form-select"
                value={farmForm.area_unit}
                onChange={(e) => setFarmForm({ ...farmForm, area_unit: e.target.value })}
              >
                <option value="Acres">Acres</option>
                <option value="Hectares">Hectares</option>
                <option value="Bigha">Bigha</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label">Soil Type</label>
              <select
                className="form-select"
                value={farmForm.soil_type}
                onChange={(e) => setFarmForm({ ...farmForm, soil_type: e.target.value })}
              >
                <option value="Loamy Alluvial">Loamy Alluvial</option>
                <option value="Black Clay Loam">Black Clay Loam</option>
                <option value="Red Sandy">Red Sandy</option>
                <option value="Sandy Loam">Sandy Loam</option>
                <option value="Laterite">Laterite</option>
              </select>
            </div>

            <div>
              <label className="form-label">Irrigation Method</label>
              <select
                className="form-select"
                value={farmForm.irrigation_type}
                onChange={(e) => setFarmForm({ ...farmForm, irrigation_type: e.target.value })}
              >
                <option value="Drip">Drip Irrigation</option>
                <option value="Sprinkler">Sprinkler</option>
                <option value="Tube-well">Tube-well</option>
                <option value="Canal">Canal Irrigated</option>
                <option value="Rainfed">Rainfed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Water Resources (Optional)</label>
            <input
              className="form-input"
              value={farmForm.water_resources}
              onChange={(e) => setFarmForm({ ...farmForm, water_resources: e.target.value })}
              placeholder="e.g. 7.5 HP Solar Borewell + Farm Pond"
            />
          </div>

          <div>
            <label className="form-label">Plot Notes (Optional)</label>
            <textarea
              rows={2}
              className="form-textarea"
              value={farmForm.description}
              onChange={(e) => setFarmForm({ ...farmForm, description: e.target.value })}
              placeholder="Soil pH history, drainage notes, or neighboring landmarks..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '12px', borderTop: '1px solid #E6ECE4' }}>
            <button type="button" className="btn-secondary" onClick={() => setShowAddFarm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving Farm...' : 'Save Farm Plot'}
            </button>
          </div>
        </form>
      </FarmModalShell>

      {/* Modal 2: Add Crop */}
      <FarmModalShell
        isOpen={showAddCrop}
        onClose={() => {
          setShowAddCrop(false);
          setCropSubmitAttempted(false);
          setCropErrors({});
        }}
        title="Register Cultivation Batch"
        subtitle="Complete Region and Cultivation Dates first. All * fields are mandatory."
        icon={<Sprout size={20} />}
        maxWidth="560px"
      >
        {cropSubmitAttempted && Object.keys(cropErrors).length > 0 && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '16px',
              color: '#991b1b',
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <AlertCircle size={16} color="#dc2626" />
            <span>
              <strong>Mandatory Fields Missing:</strong> Please complete all fields marked with{' '}
              <span style={{ color: '#dc2626', fontWeight: 800 }}>*</span>.
            </span>
          </div>
        )}

        <form onSubmit={handleCreateCrop} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              background: '#F6F8F1',
              border: cropErrors.region ? '1.5px solid #dc2626' : '1px solid #D5E8D8',
              borderRadius: '12px',
              padding: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '0.82rem', color: '#254D31', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Compass size={14} color="#2F6B3E" />
                <span>Priority 1: Agricultural Region / Zone</span>
                <span style={{ color: '#dc2626', fontWeight: 800 }}>*</span>
              </label>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#254D31', background: '#CBEAD1', padding: '1px 7px', borderRadius: '999px' }}>
                Select First
              </span>
            </div>
            <select
              className="form-select"
              value={cropForm.region}
              onChange={(e) => {
                setCropForm({ ...cropForm, region: e.target.value });
                if (cropErrors.region) setCropErrors({ ...cropErrors, region: null });
              }}
              style={cropErrors.region ? { borderColor: '#dc2626' } : undefined}
            >
              <option value="Western Plain Zone (Gujarat)">Western Plain Zone (Gujarat - Anand / Vadodara)</option>
              <option value="South Gujarat Heavy Rainfall Zone">South Gujarat Heavy Rainfall Zone (Surat / Navsari)</option>
              <option value="Trans-Gangetic Plain (Punjab / Haryana)">Trans-Gangetic Plain (Punjab - Ludhiana / Khanna)</option>
              <option value="Western Plateau & Hills (Maharashtra)">Western Plateau & Hills (Maharashtra - Nashik / Pune)</option>
              <option value="Central Plateau & Hills (Madhya Pradesh)">Central Plateau & Hills (Madhya Pradesh - Indore / Ujjain)</option>
              <option value="Upper Gangetic Plain (Western Uttar Pradesh)">Upper Gangetic Plain (Western UP - Meerut / Muzaffarnagar)</option>
              <option value="Middle Gangetic Plain (Eastern UP / Bihar)">Middle Gangetic Plain (Eastern UP / Bihar - Varanasi / Patna)</option>
              <option value="Western Dry Region (Rajasthan)">Western Dry Region (Rajasthan - Jaipur / Jodhpur)</option>
              <option value="Southern Plateau & Hills (Karnataka / Telangana)">Southern Plateau & Hills (Karnataka / Telangana)</option>
              <option value="East Coast Plains & Hills (Andhra Pradesh / Odisha)">East Coast Plains & Hills (Andhra Pradesh / Odisha)</option>
              <option value="Southern Coastal Zone (Tamil Nadu / Kerala)">Southern Coastal Zone (Tamil Nadu / Kerala)</option>
              <option value="Lower Gangetic Plain (West Bengal)">Lower Gangetic Plain (West Bengal - Burdwan / Hooghly)</option>
            </select>
            {cropErrors.region && <p style={{ color: '#dc2626', fontSize: '0.72rem', marginTop: '4px', fontWeight: 600 }}>{cropErrors.region}</p>}
          </div>

          <div
            style={{
              background: '#FAFBF9',
              border: cropErrors.sowing_date || cropErrors.expected_harvest_date ? '1.5px solid #dc2626' : '1px solid #E2E6DC',
              borderRadius: '12px',
              padding: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.82rem', color: '#1D221B', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} color="#C68314" />
                <span>Priority 2: Cultivation Dates</span>
                <span style={{ color: '#dc2626', fontWeight: 800 }}>*</span>
              </label>
              <span style={{ fontSize: '0.7rem', color: '#4E544E', fontWeight: 600 }}>DD/MM/YYYY</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="form-label">
                  Sowing Date <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={cropForm.sowing_date}
                  onChange={(e) => {
                    setCropForm({ ...cropForm, sowing_date: e.target.value });
                    if (cropErrors.sowing_date) setCropErrors({ ...cropErrors, sowing_date: null });
                  }}
                  style={cropErrors.sowing_date ? { borderColor: '#dc2626' } : undefined}
                />
                {cropForm.sowing_date ? (
                  <span style={{ fontSize: '0.7rem', color: '#2F6B3E', fontWeight: 600, display: 'block', marginTop: '3px' }}>
                    {formatDate(cropForm.sowing_date, 'regional')} ({formatDate(cropForm.sowing_date, 'readable')})
                  </span>
                ) : (
                  cropErrors.sowing_date && <p style={{ color: '#dc2626', fontSize: '0.72rem', marginTop: '3px', fontWeight: 600 }}>{cropErrors.sowing_date}</p>
                )}
              </div>

              <div>
                <label className="form-label">
                  Expected Harvest <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={cropForm.expected_harvest_date}
                  onChange={(e) => {
                    setCropForm({ ...cropForm, expected_harvest_date: e.target.value });
                    if (cropErrors.expected_harvest_date) setCropErrors({ ...cropErrors, expected_harvest_date: null });
                  }}
                  style={cropErrors.expected_harvest_date ? { borderColor: '#dc2626' } : undefined}
                />
                {cropForm.expected_harvest_date ? (
                  <span style={{ fontSize: '0.7rem', color: '#2F6B3E', fontWeight: 600, display: 'block', marginTop: '3px' }}>
                    {formatDate(cropForm.expected_harvest_date, 'regional')} ({formatDate(cropForm.expected_harvest_date, 'readable')})
                  </span>
                ) : (
                  cropErrors.expected_harvest_date && <p style={{ color: '#dc2626', fontSize: '0.72rem', marginTop: '3px', fontWeight: 600 }}>{cropErrors.expected_harvest_date}</p>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label">
                Crop Name <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                className="form-input"
                value={cropForm.crop_name}
                onChange={(e) => {
                  setCropForm({ ...cropForm, crop_name: e.target.value });
                  if (cropErrors.crop_name) setCropErrors({ ...cropErrors, crop_name: null });
                }}
                placeholder="e.g. Wheat, Tomato, Soybean"
                style={cropErrors.crop_name ? { borderColor: '#dc2626' } : undefined}
              />
              {cropErrors.crop_name && <p style={{ color: '#dc2626', fontSize: '0.72rem', marginTop: '3px', fontWeight: 600 }}>{cropErrors.crop_name}</p>}
            </div>

            <div>
              <label className="form-label">
                Cropping Season <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <select
                className="form-select"
                value={cropForm.season}
                onChange={(e) => setCropForm({ ...cropForm, season: e.target.value })}
              >
                <option value="Rabi">Rabi (Winter Season)</option>
                <option value="Kharif">Kharif (Monsoon Season)</option>
                <option value="Zaid">Zaid (Summer Season)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Variety / Cultivar</label>
            <input
              className="form-input"
              value={cropForm.crop_variety}
              onChange={(e) => setCropForm({ ...cropForm, crop_variety: e.target.value })}
              placeholder="e.g. HD-3226, Sharbati, Pusa Basmati"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label">
                Cultivated Area (Acres) <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={cropForm.cultivated_area}
                onChange={(e) => {
                  setCropForm({ ...cropForm, cultivated_area: e.target.value });
                  if (cropErrors.cultivated_area) setCropErrors({ ...cropErrors, cultivated_area: null });
                }}
                placeholder="e.g. 5.0"
                style={cropErrors.cultivated_area ? { borderColor: '#dc2626' } : undefined}
              />
              {cropErrors.cultivated_area && <p style={{ color: '#dc2626', fontSize: '0.72rem', marginTop: '3px', fontWeight: 600 }}>{cropErrors.cultivated_area}</p>}
            </div>

            <div>
              <label className="form-label">
                Growth Stage <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <select
                className="form-select"
                value={cropForm.growth_stage}
                onChange={(e) => setCropForm({ ...cropForm, growth_stage: e.target.value })}
              >
                <option value="Sowing">Sowing</option>
                <option value="Germination">Germination</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Fruiting">Fruiting</option>
                <option value="Maturity">Maturity</option>
                <option value="Harvesting">Harvesting</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', paddingTop: '12px', borderTop: '1px solid #E6ECE4', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.73rem', color: '#DC2626', fontWeight: 600 }}>* Mandatory fields</span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setShowAddCrop(false);
                  setCropSubmitAttempted(false);
                  setCropErrors({});
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Register Crop Batch'}
              </button>
            </div>
          </div>
        </form>
      </FarmModalShell>

      {/* Modal 3: Log Field Activity */}
      <FarmModalShell
        isOpen={showAddActivity}
        onClose={() => setShowAddActivity(false)}
        title="Log Field Activity"
        subtitle={`Record an intervention on ${selectedFarm?.farm_name || 'selected plot'}`}
        icon={<Droplets size={20} />}
        maxWidth="480px"
      >
        <form onSubmit={handleCreateActivity} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label className="form-label">Activity Type</label>
            <select
              className="form-select"
              value={activityForm.activity_type}
              onChange={(e) => setActivityForm({ ...activityForm, activity_type: e.target.value })}
            >
              <option value="Irrigation">Irrigation</option>
              <option value="Fertilizer">Fertilizer Application</option>
              <option value="Pesticide">Pesticide / Fungicide</option>
              <option value="Weeding">Weeding</option>
              <option value="Inspection">Field Inspection</option>
              <option value="Harvesting">Harvesting</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label">Date</label>
              <input
                type="date"
                required
                className="form-input"
                value={activityForm.activity_date}
                onChange={(e) => setActivityForm({ ...activityForm, activity_date: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Operational Cost (₹)</label>
              <input
                type="number"
                step="10"
                className="form-input"
                value={activityForm.cost}
                onChange={(e) => setActivityForm({ ...activityForm, cost: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>
          <div>
            <label className="form-label">Description & Dosage Notes</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={activityForm.description}
              onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
              placeholder="Details of application, dosage, hours..."
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '12px', borderTop: '1px solid #E6ECE4' }}>
            <button type="button" className="btn-secondary" onClick={() => setShowAddActivity(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Recording...' : 'Record Activity'}
            </button>
          </div>
        </form>
      </FarmModalShell>

      {/* Modal 4: Record Input Expense */}
      <FarmModalShell
        isOpen={showAddExpense}
        onClose={() => setShowAddExpense(false)}
        title="Record Input Expense"
        subtitle={`Add an input cost to ${selectedFarm?.farm_name || 'selected plot'}`}
        icon={<DollarSign size={20} />}
        maxWidth="480px"
      >
        <form onSubmit={handleCreateExpense} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label className="form-label">Expense Category</label>
            <select
              className="form-select"
              value={expenseForm.category}
              onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
            >
              <option value="Seeds">Seeds</option>
              <option value="Fertilizer">Fertilizer</option>
              <option value="Crop Protection">Crop Protection (Fungicides/Pesticides)</option>
              <option value="Irrigation">Irrigation / Electricity</option>
              <option value="Labor">Labor</option>
              <option value="Equipment">Equipment / Tractor Rental</option>
              <option value="Transport">Transport / Logistics</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                step="10"
                required
                className="form-input"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                placeholder="e.g. 4500"
              />
            </div>
            <div>
              <label className="form-label">Date</label>
              <input
                type="date"
                required
                className="form-input"
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="form-label">Receipt / Vendor Notes</label>
            <input
              className="form-input"
              value={expenseForm.description}
              onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
              placeholder="e.g. 5 bags of Urea from Kisan Center"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '12px', borderTop: '1px solid #E6ECE4' }}>
            <button type="button" className="btn-secondary" onClick={() => setShowAddExpense(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Expense'}
            </button>
          </div>
        </form>
      </FarmModalShell>
    </div>
  );
}
