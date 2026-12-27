import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft, Upload, CheckCircle2, MapPin, Calendar, Tag,
  Package, ShieldCheck, FileText, Image as ImageIcon, Layers,
  IndianRupee, Check
} from 'lucide-react';
import { api } from '../api';
import { INDIAN_STATES, INDIAN_CITIES_DATABASE, useLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';

const CROP_IMAGE_PRESETS = [
  {
    label: 'Wheat / Cereals',
    url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=640&q=80',
  },
  {
    label: 'Tomatoes',
    url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=640&q=80',
  },
  {
    label: 'Rice / Paddy',
    url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=640&q=80',
  },
  {
    label: 'Onions / Vegetables',
    url: 'https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?auto=format&fit=crop&w=640&q=80',
  },
  {
    label: 'Pulses / Spices',
    url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=640&q=80',
  },
];

export default function CreateProductView({ onNavigate }) {
  const { showToast } = useToast();
  const { location: activeLocation } = useLocation();

  const [farms, setFarms] = useState([]);
  const [loadingFarms, setLoadingFarms] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const initialState = activeLocation?.state || 'Uttar Pradesh';
  const initialCity = activeLocation?.city || 'Meerut';
  const initialMandi =
    INDIAN_CITIES_DATABASE.find((c) => c.city === initialCity && c.state === initialState)?.mandiHub ||
    `${initialCity} APMC Mandi`;

  const [form, setForm] = useState(() => {
    let prefill = null;
    try {
      const raw = localStorage.getItem('agriwise_prefill_listing');
      if (raw) {
        prefill = JSON.parse(raw);
        localStorage.removeItem('agriwise_prefill_listing');
      }
    } catch {
      prefill = null;
    }

    return {
      product_name: prefill?.product_name || '',
      category: prefill?.category || 'Cereals',
      farm_id: '',
      state: initialState,
      city: initialCity,
      mandi_location: initialMandi,
      harvest_date: prefill?.harvest_date || '',
      available_quantity: prefill?.available_quantity ? String(prefill.available_quantity) : '',
      unit: prefill?.unit || 'quintal',
      asking_price: prefill?.asking_price ? String(prefill.asking_price) : '',
      description: prefill?.description || '',
      is_organic: Boolean(prefill?.is_organic),
      image_url: CROP_IMAGE_PRESETS[0].url,
      certificate_file_name: '',
      certificate_number: '',
    };
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    let mounted = true;
    async function loadFarms() {
      try {
        const farmList = await api.getFarms();
        if (!mounted) return;
        setFarms(farmList || []);
        if (farmList && farmList.length > 0) {
          setForm((f) => ({ ...f, farm_id: String(farmList[0].id) }));
        }
      } catch (err) {
        console.warn('Could not load farms:', err);
      } finally {
        if (mounted) setLoadingFarms(false);
      }
    }
    loadFarms();
    return () => {
      mounted = false;
    };
  }, []);

  const citiesForState = useMemo(() => {
    const list = INDIAN_CITIES_DATABASE.filter((c) => c.state === form.state);
    if (form.city && !list.some((c) => c.city === form.city)) {
      return [{ city: form.city, state: form.state, mandiHub: form.mandi_location }, ...list];
    }
    return list;
  }, [form.state, form.city, form.mandi_location]);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleStateChange = (newState) => {
    const matchingCities = INDIAN_CITIES_DATABASE.filter((c) => c.state === newState);
    const firstCity = matchingCities.length > 0 ? matchingCities[0] : null;
    setForm((f) => ({
      ...f,
      state: newState,
      city: firstCity ? firstCity.city : '',
      mandi_location: firstCity ? firstCity.mandiHub : `${newState} Regional Mandi`,
    }));
    clearError('state');
    clearError('city');
  };

  const handleCityChange = (newCityName) => {
    const cityObj = INDIAN_CITIES_DATABASE.find((c) => c.city === newCityName && c.state === form.state);
    setForm((f) => ({
      ...f,
      city: newCityName,
      mandi_location: cityObj ? cityObj.mandiHub : `${newCityName} Mandi`,
    }));
    clearError('city');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((f) => ({ ...f, certificate_file_name: file.name }));
      clearError('certificate');
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((f) => ({ ...f, image_url: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.product_name.trim()) newErrors.product_name = 'Crop title / product name is required';
    if (!form.category) newErrors.category = 'Category is required';
    if (!form.state) newErrors.state = 'State is required';
    if (!form.city) newErrors.city = 'City / district is required';
    if (!form.mandi_location.trim()) newErrors.mandi_location = 'Mandi / APMC hub is required';
    if (!form.harvest_date) newErrors.harvest_date = 'Harvest availability date is required';
    if (!form.available_quantity || parseFloat(form.available_quantity) <= 0) {
      newErrors.available_quantity = 'Enter available quantity (> 0)';
    }
    if (!form.asking_price || parseFloat(form.asking_price) <= 0) {
      newErrors.asking_price = 'Enter asking price (> 0)';
    }
    if (form.is_organic && !form.certificate_file_name && !form.certificate_number.trim()) {
      newErrors.certificate = 'Upload certificate file or enter certificate number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast('Please complete all required fields highlighted in red.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        product_name: form.product_name.trim(),
        category: form.category,
        farm_id: form.farm_id ? parseInt(form.farm_id, 10) : null,
        region: `${form.state} (${form.city})`,
        location: `${form.city}, ${form.mandi_location}`,
        harvest_date: form.harvest_date,
        available_quantity: parseFloat(form.available_quantity),
        unit: form.unit,
        asking_price: parseFloat(form.asking_price),
        description:
          form.description.trim() ||
          `Fresh harvest batch from ${form.city}, ${form.state}. Grade-A quality verified.`,
        is_organic: form.is_organic,
        image_url: form.image_url,
        certification_proof: form.is_organic
          ? form.certificate_file_name || `Cert# ${form.certificate_number}`
          : null,
      };

      await api.createProduct(payload);
      showToast(`"${form.product_name.trim()}" published to marketplace!`, 'success');
      onNavigate('listings');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to create product listing', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const qtyNum = parseFloat(form.available_quantity) || 0;
  const priceNum = parseFloat(form.asking_price) || 0;
  const estimatedLotValue = qtyNum * priceNum;
  const selectedFarmObj = farms.find((f) => String(f.id) === String(form.farm_id));

  const checklistItems = [
    { label: 'Crop title & category', ok: Boolean(form.product_name.trim() && form.category) },
    { label: 'State, district & mandi hub', ok: Boolean(form.state && form.city && form.mandi_location.trim()) },
    { label: 'Harvest date, qty & rate', ok: Boolean(form.harvest_date && qtyNum > 0 && priceNum > 0) },
    {
      label: form.is_organic ? 'Organic proof attached' : 'Standard Grade-A trace',
      ok: !form.is_organic || Boolean(form.certificate_file_name || form.certificate_number.trim()),
    },
  ];

  return (
    <div className="agri-modal-panel" style={{ padding: '16px 0 48px', maxWidth: '1120px', margin: '0 auto' }}>
      {/* Top Breadcrumb Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        <button
          type="button"
          onClick={() => onNavigate('listings')}
          className="btn-secondary"
          style={{ borderRadius: '10px', padding: '8px 15px', fontSize: '0.84rem' }}
        >
          <ArrowLeft size={16} /> Back to Produce Listings
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge badge-emerald">Direct B2B Marketplace</span>
          <span style={{ fontSize: '0.78rem', color: '#4E544E', fontWeight: 600 }}>
            Verified Wholesale Traceability
          </span>
        </div>
      </div>

      {/* Main Two-Column Listing Studio */}
      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Left: Main Form Card */}
        <div
          style={{
            flex: '1 1 600px',
            minWidth: 0,
            background: '#FFFFFF',
            border: '1px solid #DDE5DC',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 8px 28px rgba(29, 43, 32, 0.05)',
          }}
        >
          {/* Meadow Header Band */}
          <div
            style={{
              background: '#EAF6EC',
              borderBottom: '1px solid #C6E3CB',
              padding: '22px 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: '#FFFFFF',
                  border: '1px solid #C6E3CB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2F6B3E',
                  flexShrink: 0,
                }}
              >
                <Package size={22} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.38rem', fontWeight: 800, color: '#1D221B', margin: 0 }}>
                  Create a Product Listing
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#4E544E', margin: '3px 0 0' }}>
                  Publish your harvest batch for verified wholesale buyers, mills, and FPOs.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '26px 28px' }}>
            {/* Section 1: Crop Identification */}
            <div
              style={{
                background: '#FAFBF9',
                border: '1px solid #E6ECE4',
                borderRadius: '14px',
                padding: '18px 20px',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.92rem',
                  fontWeight: 800,
                  color: '#1D221B',
                  marginBottom: '14px',
                }}
              >
                <Tag size={16} color="#2F6B3E" />
                <span>1. Crop & Farm Origin</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <div>
                  <label className="form-label">
                    Crop Title / Product Name <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Sharbati Wheat (Grade-A)"
                    value={form.product_name}
                    onChange={(e) => {
                      setForm({ ...form, product_name: e.target.value });
                      clearError('product_name');
                    }}
                    style={errors.product_name ? { borderColor: '#DC2626' } : undefined}
                  />
                  {errors.product_name && (
                    <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, marginTop: '4px', display: 'block' }}>
                      {errors.product_name}
                    </span>
                  )}
                </div>

                <div>
                  <label className="form-label">
                    Crop Category <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="Cereals">Cereals (Wheat, Rice, Maize, Millets)</option>
                    <option value="Pulses">Pulses (Chickpea, Moong, Urad, Tur)</option>
                    <option value="Vegetables">Vegetables (Tomato, Onion, Potato)</option>
                    <option value="Fruits">Fruits (Mango, Banana, Citrus, Grapes)</option>
                    <option value="Spices">Spices (Chilli, Turmeric, Cumin, Mustard)</option>
                    <option value="Oilseeds">Oilseeds (Soybean, Groundnut, Mustard)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">
                    Registered Farm Plot {loadingFarms ? '(Loading...)' : ''}
                  </label>
                  <select
                    className="form-select"
                    value={form.farm_id}
                    onChange={(e) => setForm({ ...form, farm_id: e.target.value })}
                  >
                    {farms.length === 0 ? (
                      <option value="">Default Farmer Holding</option>
                    ) : (
                      farms.map((farm) => (
                        <option key={farm.id} value={String(farm.id)}>
                          {farm.farm_name} ({farm.area} {farm.area_unit})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Location & Mandi */}
            <div
              style={{
                background: '#FAFBF9',
                border: '1px solid #E6ECE4',
                borderRadius: '14px',
                padding: '18px 20px',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.92rem',
                  fontWeight: 800,
                  color: '#1D221B',
                  marginBottom: '14px',
                }}
              >
                <MapPin size={16} color="#2F6B3E" />
                <span>2. Farm Location & Regional Mandi</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px' }}>
                <div>
                  <label className="form-label">
                    Indian State <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    className="form-select"
                    value={form.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">
                    City / District <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    className="form-select"
                    value={form.city}
                    onChange={(e) => handleCityChange(e.target.value)}
                  >
                    {citiesForState.map((c) => (
                      <option key={c.city} value={c.city}>
                        {c.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">
                    Associated Mandi / APMC Hub <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Meerut Mandi Samiti"
                    value={form.mandi_location}
                    onChange={(e) => {
                      setForm({ ...form, mandi_location: e.target.value });
                      clearError('mandi_location');
                    }}
                    style={errors.mandi_location ? { borderColor: '#DC2626' } : undefined}
                  />
                  {errors.mandi_location && (
                    <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, marginTop: '4px', display: 'block' }}>
                      {errors.mandi_location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Section 3: Harvest Availability & Pricing */}
            <div
              style={{
                background: '#FAFBF9',
                border: '1px solid #E6ECE4',
                borderRadius: '14px',
                padding: '18px 20px',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.92rem', fontWeight: 800, color: '#1D221B' }}>
                  <Calendar size={16} color="#C68314" />
                  <span>3. Harvest Availability, Quantity & Rate</span>
                </div>
                {estimatedLotValue > 0 && (
                  <span
                    style={{
                      background: '#FBF0D6',
                      border: '1px solid #EAD094',
                      color: '#7C4A27',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      padding: '3px 10px',
                      borderRadius: '999px',
                    }}
                  >
                    Est. Lot Value: ₹{estimatedLotValue.toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px' }}>
                <div>
                  <label className="form-label">
                    Harvest / Availability Date <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.harvest_date}
                    onChange={(e) => {
                      setForm({ ...form, harvest_date: e.target.value });
                      clearError('harvest_date');
                    }}
                    style={errors.harvest_date ? { borderColor: '#DC2626' } : undefined}
                  />
                  {errors.harvest_date && (
                    <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, marginTop: '4px', display: 'block' }}>
                      {errors.harvest_date}
                    </span>
                  )}
                </div>

                <div>
                  <label className="form-label">
                    Available Quantity <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      className="form-input"
                      placeholder="e.g. 150"
                      value={form.available_quantity}
                      onChange={(e) => {
                        setForm({ ...form, available_quantity: e.target.value });
                        clearError('available_quantity');
                      }}
                      style={{ flex: 1, ...(errors.available_quantity ? { borderColor: '#DC2626' } : {}) }}
                    />
                    <select
                      className="form-select"
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                      style={{ width: '104px', flexShrink: 0 }}
                    >
                      <option value="quintal">Quintal</option>
                      <option value="kg">kg</option>
                      <option value="ton">Ton</option>
                      <option value="crates">Crates</option>
                    </select>
                  </div>
                  {errors.available_quantity && (
                    <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, marginTop: '4px', display: 'block' }}>
                      {errors.available_quantity}
                    </span>
                  )}
                </div>

                <div>
                  <label className="form-label">
                    Asking Price (₹ per {form.unit}) <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="1"
                    className="form-input"
                    placeholder="e.g. 2750"
                    value={form.asking_price}
                    onChange={(e) => {
                      setForm({ ...form, asking_price: e.target.value });
                      clearError('asking_price');
                    }}
                    style={errors.asking_price ? { borderColor: '#DC2626' } : undefined}
                  />
                  {errors.asking_price && (
                    <span style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600, marginTop: '4px', display: 'block' }}>
                      {errors.asking_price}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Section 4: Organic Certification Toggle */}
            <div
              style={{
                background: form.is_organic ? '#F2FAF4' : '#FAFBF9',
                border: form.is_organic ? '1.5px solid #7EC38D' : '1px solid #E6ECE4',
                borderRadius: '14px',
                padding: '18px 20px',
                marginBottom: '18px',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: form.is_organic ? '#CBEAD1' : '#E9EEE9',
                      border: form.is_organic ? '1px solid #96CFA3' : '1px solid #D6DED4',
                      color: form.is_organic ? '#1D2B20' : '#4E544E',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <ShieldCheck size={19} />
                  </div>
                  <div>
                    <label htmlFor="certified-toggle" style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1D221B', cursor: 'pointer', display: 'block' }}>
                      Certified Organic / Quality Inspected Produce
                    </label>
                    <span style={{ fontSize: '0.77rem', color: '#4E544E' }}>
                      Enable if this batch holds NPOP, Jaivik Bharat, PGS-India, or APMC organic certification.
                    </span>
                  </div>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', flexShrink: 0 }}>
                  <input
                    id="certified-toggle"
                    type="checkbox"
                    checked={form.is_organic}
                    onChange={(e) => setForm({ ...form, is_organic: e.target.checked })}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      inset: 0,
                      background: form.is_organic ? '#2F6B3E' : '#CBD5E1',
                      borderRadius: '34px',
                      transition: '0.2s',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        height: '20px',
                        width: '20px',
                        left: form.is_organic ? '25px' : '3px',
                        bottom: '3px',
                        background: '#FFFFFF',
                        borderRadius: '50%',
                        transition: '0.2s',
                      }}
                    />
                  </span>
                </label>
              </div>

              {form.is_organic && (
                <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px dashed #A7DFB4' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <FileText size={15} color="#2F6B3E" />
                    <strong style={{ fontSize: '0.82rem', color: '#1D221B' }}>Certification Proof Document *</strong>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <label
                      style={{
                        background: '#FFFFFF',
                        border: errors.certificate ? '1.5px solid #DC2626' : '1.5px dashed #6EC081',
                        borderRadius: '10px',
                        padding: '9px 15px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.8rem',
                        color: '#254D31',
                        fontWeight: 700,
                      }}
                    >
                      <Upload size={15} color="#2F6B3E" />
                      <span>{form.certificate_file_name ? 'Change Certificate' : 'Upload PDF / Photo'}</span>
                      <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileChange} style={{ display: 'none' }} />
                    </label>

                    {form.certificate_file_name && (
                      <span
                        style={{
                          background: '#DCFCE7',
                          color: '#166534',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontWeight: 700,
                        }}
                      >
                        <CheckCircle2 size={14} /> {form.certificate_file_name}
                      </span>
                    )}

                    <input
                      type="text"
                      className="form-input"
                      placeholder="Or enter Certificate / License #"
                      value={form.certificate_number}
                      onChange={(e) => {
                        setForm({ ...form, certificate_number: e.target.value });
                        clearError('certificate');
                      }}
                      style={{ flex: 1, minWidth: '200px', ...(errors.certificate ? { borderColor: '#DC2626' } : {}) }}
                    />
                  </div>
                  {errors.certificate && (
                    <span style={{ fontSize: '0.73rem', color: '#DC2626', fontWeight: 600, display: 'block', marginTop: '6px' }}>
                      {errors.certificate}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Section 5: Produce Photo & Description */}
            <div
              style={{
                background: '#FAFBF9',
                border: '1px solid #E6ECE4',
                borderRadius: '14px',
                padding: '18px 20px',
                marginBottom: '22px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.92rem', fontWeight: 800, color: '#1D221B', marginBottom: '12px' }}>
                <ImageIcon size={16} color="#2F6B3E" />
                <span>4. Produce Photo & Quality Notes</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
                {CROP_IMAGE_PRESETS.map((preset) => {
                  const selected = form.image_url === preset.url;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setForm({ ...form, image_url: preset.url })}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '999px',
                        border: selected ? '1.5px solid #2F6B3E' : '1px solid #D6DED4',
                        background: selected ? '#CBEAD1' : '#FFFFFF',
                        color: selected ? '#1D2B20' : '#374151',
                        fontSize: '0.75rem',
                        fontWeight: selected ? 800 : 600,
                        cursor: 'pointer',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <label
                  style={{
                    padding: '5px 11px',
                    borderRadius: '999px',
                    border: '1px dashed #6EC081',
                    background: '#F4FAF5',
                    color: '#254D31',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Upload size={12} /> Upload Custom Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                </label>
              </div>

              <label className="form-label">Batch Description & Moisture / Grade Details (Optional)</label>
              <textarea
                rows={3}
                className="form-textarea"
                placeholder="Share variety specifics, moisture %, packaging type, or transport dispatch notes..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            {/* Form Footer Actions */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                paddingTop: '14px',
                borderTop: '1px solid #E6ECE4',
              }}
            >
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onNavigate('listings')}
                style={{ padding: '10px 20px', borderRadius: '10px' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={submitting}
                style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '0.88rem' }}
              >
                {submitting ? 'Publishing Listing...' : 'Publish Product to Marketplace'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Live Marketplace Buyer Preview & Checklist */}
        <div style={{ flex: '1 1 300px', maxWidth: '370px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #DDE5DC',
              borderRadius: '18px',
              overflow: 'hidden',
              boxShadow: '0 6px 20px rgba(29, 43, 32, 0.05)',
            }}
          >
            <div style={{ padding: '12px 16px', background: '#EAF6EC', borderBottom: '1px solid #C6E3CB', fontSize: '0.76rem', fontWeight: 800, color: '#254D31', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Live Buyer Preview
            </div>

            <div style={{ position: 'relative', height: '165px', background: '#F3F6F2' }}>
              <img
                src={form.image_url}
                alt={form.product_name || 'Produce preview'}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <span
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  background: 'rgba(255,255,255,0.94)',
                  color: '#1D221B',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                }}
              >
                {form.category}
              </span>
              {form.is_organic && (
                <span
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: '#CBEAD1',
                    border: '1px solid #7EC38D',
                    color: '#1D2B20',
                    padding: '3px 9px',
                    borderRadius: '999px',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                  }}
                >
                  Certified Organic
                </span>
              )}
            </div>

            <div style={{ padding: '16px' }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1D221B', marginBottom: '4px' }}>
                {form.product_name.trim() || 'Your Crop Title Here'}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#4E544E', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '12px' }}>
                <MapPin size={12} color="#2F6B3E" />
                <span>
                  {form.city || 'District'}, {form.state}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: '#FAFBF9',
                  border: '1px solid #E6ECE4',
                  borderRadius: '10px',
                  marginBottom: '10px',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#4E544E', fontWeight: 700, textTransform: 'uppercase' }}>Rate</div>
                  <div style={{ fontSize: '1.08rem', fontWeight: 800, color: '#2F6B3E', display: 'flex', alignItems: 'center' }}>
                    <IndianRupee size={14} />
                    {priceNum > 0 ? priceNum.toLocaleString('en-IN') : '—'}
                    <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#4E544E', marginLeft: '3px' }}>
                      /{form.unit}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.68rem', color: '#4E544E', fontWeight: 700, textTransform: 'uppercase' }}>Available Lot</div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#1D221B' }}>
                    {qtyNum > 0 ? `${qtyNum} ${form.unit}` : '—'}
                  </div>
                </div>
              </div>

              {selectedFarmObj && (
                <div style={{ fontSize: '0.75rem', color: '#4E544E', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Layers size={13} color="#2F6B3E" />
                  <span>Origin: {selectedFarmObj.farm_name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Listing Readiness Checklist */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #DDE5DC',
              borderRadius: '16px',
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1D221B', marginBottom: '10px' }}>
              Listing Readiness
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {checklistItems.map((item) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: item.ok ? '#1D221B' : '#4E544E', fontWeight: item.ok ? 700 : 500 }}>
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      background: item.ok ? '#CBEAD1' : '#EEF2EE',
                      color: item.ok ? '#1D2B20' : '#9CA3AF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
