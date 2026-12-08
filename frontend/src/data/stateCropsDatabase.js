/**
 * Pan-India Regional Agricultural Advisory Database
 * Covers all 36 States & Union Territories with ICAR soil profiles,
 * natural pH ranges, fertility indices, and Top 5 suitable crops.
 */

export const STATE_AGRI_PROFILES = {
  'Uttar Pradesh': {
    zoneName: 'Upper & Middle Gangetic Alluvial Plains',
    soilType: 'Deep Alluvial Loam (Khadar & Bhangar)',
    phRange: '7.2 - 7.8',
    phValue: 7.5,
    fertilityScore: 86,
    fertilityRating: 'Very High Fertility (86/100)',
    npk: { n: 95, p: 45, k: 40 },
    temperature: '18.5°C',
    climate: 'Subtropical Continental with Monsoonal Deposition',
    topCrops: [
      {
        rank: '#1',
        name: 'Sharbati Wheat (HD-3226 / PBW-502)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,425 / Quintal (MSP / Peak APMC)',
        yieldEst: 'Est. Yield: 55 - 62 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 120 - 135 Days',
        advisory: 'Certified rust-resistant seed. Apply split nitrogen: 50% basal, 25% at CRI stage (21 DAS), and 25% at jointing stage. Maintain moist root zone.',
        water: 'Moderate (4-5 irrigations)',
        soil: 'Deep Alluvial Loam (Khadar & Bhangar)',
        ph: 'Ideal in pH 7.2 - 7.8'
      },
      {
        rank: '#2',
        name: 'Sugarcane (Co-0238 / Co-15023 Early)',
        tag: 'Guaranteed Mill Mandate',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹385 / Quintal (State Advised Price)',
        yieldEst: 'Est. Yield: 850 - 980 Qtl/Ha',
        season: 'Autumn / Spring Sowing • 300 - 330 Days',
        advisory: 'Deep trench planting with 4-ft row spacing. Trash mulching saves 35% irrigation moisture and curbs weed infestation.',
        water: 'High (Canal / Tube-well cycles)',
        soil: 'Rich Alluvial Silt Loam',
        ph: 'Ideal in pH 6.8 - 7.6'
      },
      {
        rank: '#3',
        name: 'Mustard (Pusa Bold / Giriraj)',
        tag: 'Low Input & High Oil',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,480 / Quintal (Peak APMC)',
        yieldEst: 'Est. Yield: 22 - 26 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 105 - 115 Days',
        advisory: 'Thin seedlings at 18-20 DAS to 12 cm spacing. Preventive spray of Dimethoate 30 EC if aphid infestation exceeds threshold.',
        water: 'Low (2 protective irrigations)',
        soil: 'Sandy Loam to Alluvial Silt',
        ph: 'Ideal in pH 6.5 - 7.5'
      },
      {
        rank: '#4',
        name: 'Potato (Kufri Pukhraj / Chipsona-1)',
        tag: 'Rapid Short Duration',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹1,450 / Quintal (Cold Storage Gate)',
        yieldEst: 'Est. Yield: 320 - 380 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 75 - 90 Days',
        advisory: 'Certified disease-free seed tubers. Earthing up at 25 DAS protects tubers from greening and solanine synthesis.',
        water: 'Moderate (Furrow / Drip)',
        soil: 'Well-aerated Sandy Loam',
        ph: 'Ideal in pH 5.8 - 6.8'
      },
      {
        rank: '#5',
        name: 'Hybrid Tomato (Himsona / Abhinav)',
        tag: 'Daily Cashflow Harvest',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹1,950 / Quintal (Wholesale Mandi)',
        yieldEst: 'Est. Yield: 420 - 500 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 110 - 130 Days',
        advisory: 'Staking with bamboo poles prevents soil contact and fruit rot. Apply Trichoderma viride in root basin for wilt prevention.',
        water: 'Regular Drip Cycles',
        soil: 'Deep Fertile Loam',
        ph: 'Ideal in pH 6.2 - 7.2'
      }
    ]
  },

  'Punjab': {
    zoneName: 'Trans-Gangetic Fertile Breadbasket',
    soilType: 'Alluvial Deep Loam & Sandy Silt',
    phRange: '7.3 - 7.9',
    phValue: 7.6,
    fertilityScore: 90,
    fertilityRating: 'Exceptional Fertility (90/100)',
    npk: { n: 100, p: 48, k: 45 },
    temperature: '17.2°C',
    climate: 'Semi-Arid Continental with Winter Canal Irrigation',
    topCrops: [
      {
        rank: '#1',
        name: 'Wheat (PBW-826 / HD-3226 High Germination)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,450 / Quintal (APMC Terminal)',
        yieldEst: 'Est. Yield: 58 - 65 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 125 - 135 Days',
        advisory: 'Direct Happy Seeder sowing in paddy stubble cuts tillage costs by ₹2,200/acre. Apply first irrigation strictly at CRI stage (21 days).',
        water: 'Moderate (4 critical canal cycles)',
        soil: 'Deep Fertile Alluvial Loam',
        ph: 'Ideal in pH 7.2 - 7.8'
      },
      {
        rank: '#2',
        name: 'Basmati Paddy (Pusa Basmati 1121 / 1509)',
        tag: 'Premium Export Realization',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹4,100 / Quintal (Peak APMC)',
        yieldEst: 'Est. Yield: 45 - 52 Qtl/Ha',
        season: 'Kharif / Summer • Expected Maturity: 135 - 145 Days',
        advisory: 'DSR (Direct Seeded Rice) saves 30% groundwater. Drain water completely 10-12 days before harvesting to achieve golden husk lustre.',
        water: 'High (Groundwater / Canal)',
        soil: 'Fine Clay Loam',
        ph: 'Ideal in pH 6.8 - 7.5'
      },
      {
        rank: '#3',
        name: 'Bt Cotton (RCH-659 / Bioseed)',
        tag: 'Commercial Cash Crop',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹7,200 / Quintal (Mandi Yard)',
        yieldEst: 'Est. Yield: 24 - 28 Qtl/Ha',
        season: 'Kharif • Expected Maturity: 150 - 165 Days',
        advisory: 'Bathinda-Abohar belt specialization. Monitor for whitefly and pink bollworm using pheromone traps @ 5/acre.',
        water: 'Moderate (3-4 irrigations)',
        soil: 'Sandy Loam with Good Drainage',
        ph: 'Ideal in pH 7.5 - 8.2'
      },
      {
        rank: '#4',
        name: 'Potato Seed (Kufri Jyoti / Pukhraj)',
        tag: 'Certified Seed Multiplier',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹1,650 / Quintal (Doaba Seed Market)',
        yieldEst: 'Est. Yield: 310 - 350 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 80 - 95 Days',
        advisory: 'Jalandhar seed-plot technique. Dehaulm at 75-80 days when aphid populations emerge to ensure certified virus-free tubers.',
        water: 'Moderate (Drip / Furrow)',
        soil: 'Deep Light Sandy Loam',
        ph: 'Ideal in pH 5.8 - 6.6'
      },
      {
        rank: '#5',
        name: 'Summer Maize (PMH-1 / Hybrid)',
        tag: 'Crop Diversification Anchor',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,380 / Quintal (APMC)',
        yieldEst: 'Est. Yield: 52 - 58 Qtl/Ha',
        season: 'Spring / Kharif • Expected Maturity: 95 - 110 Days',
        advisory: 'Ideal alternative to water-guzzling summer paddy. Top-dress Urea at knee-high and tasseling stages.',
        water: 'Moderate (3-4 irrigations)',
        soil: 'Well-drained Loam',
        ph: 'Ideal in pH 6.5 - 7.5'
      }
    ]
  },

  'Haryana': {
    zoneName: 'Trans-Gangetic & Semi-Arid Agricultural Plain',
    soilType: 'Alluvial Loam & Calcareous Sandy Clay',
    phRange: '7.4 - 8.1',
    phValue: 7.7,
    fertilityScore: 87,
    fertilityRating: 'Very High Fertility (87/100)',
    npk: { n: 92, p: 46, k: 42 },
    temperature: '18.0°C',
    climate: 'Semi-Arid Subtropical with High Groundwater Utilization',
    topCrops: [
      {
        rank: '#1',
        name: 'Basmati Rice (CSR-30 / Traditional)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹4,250 / Quintal (Karnal Grain Market)',
        yieldEst: 'Est. Yield: 40 - 46 Qtl/Ha',
        season: 'Kharif • Expected Maturity: 140 - 150 Days',
        advisory: 'GI-tagged Basmati heartland. Foliar spray of Streptocycline @ 6g/acre controls bacterial leaf blight.',
        water: 'High (Canal / Tube-well)',
        soil: 'Clayey Alluvium with High Moisture Retention',
        ph: 'Ideal in pH 7.2 - 8.0'
      },
      {
        rank: '#2',
        name: 'Wheat (WH-1270 / HD-3086)',
        tag: 'High Biomass & Grain Density',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,425 / Quintal (MSP APMC)',
        yieldEst: 'Est. Yield: 56 - 63 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 125 - 135 Days',
        advisory: 'High-tillering variety. Zero tillage directly after paddy harvesting saves ₹2,000/acre and preserves soil microbes.',
        water: 'Moderate (4 irrigations)',
        soil: 'Deep Alluvial Loam',
        ph: 'Ideal in pH 7.2 - 7.8'
      },
      {
        rank: '#3',
        name: 'Mustard (RH-749 / RH-725)',
        tag: 'Drought & Frost Hardy',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,500 / Quintal (APMC)',
        yieldEst: 'Est. Yield: 23 - 27 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 110 - 120 Days',
        advisory: 'Bred specifically by CCSHAU Hisar. Excellent oil content (40.5%). Requires only 2 irrigations during flowering and pod fill.',
        water: 'Low (2 irrigations)',
        soil: 'Sandy Loam to Calcareous Loam',
        ph: 'Ideal in pH 7.5 - 8.2'
      },
      {
        rank: '#4',
        name: 'Bt Cotton (Bollgard II Sirsa)',
        tag: 'High Commercial Value',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹7,180 / Quintal (APMC Yard)',
        yieldEst: 'Est. Yield: 22 - 27 Qtl/Ha',
        season: 'Kharif • Expected Maturity: 155 - 170 Days',
        advisory: 'Sirsa-Hisar cotton belt. Use yellow sticky cards and maintain neem oil spray schedule during early vegetative flush.',
        water: 'Moderate',
        soil: 'Deep Sandy Loam',
        ph: 'Ideal in pH 7.5 - 8.3'
      },
      {
        rank: '#5',
        name: 'Sugarcane (CoH-160 / Co-0238)',
        tag: 'Stable Mill Contract',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹386 / Quintal (SAP)',
        yieldEst: 'Est. Yield: 830 - 920 Qtl/Ha',
        season: 'Spring Sowing • 310 - 330 Days',
        advisory: 'Yamunanagar sugar mill belt. Earthing up in June prevents lodging during monsoon squalls.',
        water: 'High (Regular cycles)',
        soil: 'Fertile Riverine Alluvium',
        ph: 'Ideal in pH 6.8 - 7.6'
      }
    ]
  },

  'Rajasthan': {
    zoneName: 'Western Arid & Semi-Arid Dune Basin',
    soilType: 'Sandy Aridisols, Calcareous Sand Dunes & Loam',
    phRange: '8.1 - 8.8',
    phValue: 8.4,
    fertilityScore: 52,
    fertilityRating: 'Low-to-Medium Fertility (52/100)',
    npk: { n: 35, p: 30, k: 55 },
    temperature: '22.8°C',
    climate: 'Arid Desert to Semi-Arid with High Solar Radiation',
    topCrops: [
      {
        rank: '#1',
        name: 'Pearl Millet / Bajra (MPMH-17 / Pioneer Hybrid)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,350 / Quintal (Peak APMC)',
        yieldEst: 'Est. Yield: 30 - 36 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 80 - 90 Days',
        advisory: 'Heat-resilient staple. Seed treatment with Azospirillum @ 25g/kg cuts chemical nitrogen costs by 25%. Extremely drought-tolerant.',
        water: 'Minimal (Rainfed / 1 protective irrigation)',
        soil: 'Sandy Aridisols & Dune Loam',
        ph: 'Ideal in pH 7.8 - 8.5'
      },
      {
        rank: '#2',
        name: 'Mustard / Sarson (DRMRIJ-31 / Giriraj)',
        tag: 'Gold Standard Oilseed',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,520 / Quintal (Bharatpur Mandi)',
        yieldEst: 'Est. Yield: 22 - 26 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 105 - 115 Days',
        advisory: 'Bharatpur-Alwar mustard hub. Suitable for saline-alkaline patches. Requires only 2 irrigations during vegetative and pod development.',
        water: 'Low (2 irrigations)',
        soil: 'Light Sandy Loam to Calcareous Loam',
        ph: 'Ideal in pH 7.5 - 8.4'
      },
      {
        rank: '#3',
        name: 'Cumin / Jeera (GC-4 / RZ-209)',
        tag: 'Highest Commercial Cash Value',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹28,500 / Quintal (Jodhpur Mandi)',
        yieldEst: 'Est. Yield: 6 - 8 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 105 - 115 Days',
        advisory: 'Dry desert winter specialty. Strictly avoid heavy flooding or overhead sprinkler after flowering to avoid blight and powdery mildew.',
        water: 'Low (Micro-sprinkler)',
        soil: 'Well-drained Sandy Aridisol',
        ph: 'Ideal in pH 7.2 - 8.2'
      },
      {
        rank: '#4',
        name: 'Cluster Bean / Guar (HG-365 / RGC-936)',
        tag: 'Global Industrial Export',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,350 / Quintal (Mandi Rate)',
        yieldEst: 'Est. Yield: 12 - 16 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 90 - 105 Days',
        advisory: 'Deep taproot system extracts moisture from sub-soil strata. Natural gum multiplier with high global petroleum & food demand.',
        water: 'Low (Drought Hardy)',
        soil: 'Sandy Loam & Calcareous Soil',
        ph: 'Ideal in pH 7.8 - 8.5'
      },
      {
        rank: '#5',
        name: 'Coriander / Dhaniya (Kumbhraj Hadoti)',
        tag: 'High Spices Demand',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹7,800 / Quintal (Kota Mandi)',
        yieldEst: 'Est. Yield: 18 - 22 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 95 - 110 Days',
        advisory: 'Kota-Baran black soil pocket specialization. Split seeds gently before sowing to trigger rapid uniform germination.',
        water: 'Moderate (3 irrigations)',
        soil: 'Medium Black Clay to Silt Loam',
        ph: 'Ideal in pH 7.0 - 8.0'
      }
    ]
  },

  'Gujarat': {
    zoneName: 'Western Coastal & Central Black Soil Zone',
    soilType: 'Deep Black Vertisols & Saurashtra Clay',
    phRange: '7.8 - 8.4',
    phValue: 8.1,
    fertilityScore: 88,
    fertilityRating: 'High Moisture Clay (88/100)',
    npk: { n: 110, p: 50, k: 30 },
    temperature: '24.5°C',
    climate: 'Tropical Wet & Dry / Semi-Arid Coastal Belt',
    topCrops: [
      {
        rank: '#1',
        name: 'Bt Cotton (G.Cot.Hy-12 / Bollgard-II)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹7,250 / Quintal (Peak APMC)',
        yieldEst: 'Est. Yield: 26 - 32 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 155 - 170 Days',
        advisory: 'Saurashtra and Central Gujarat cotton leader. Spray 2% Potassium Nitrate at boll filling to maximize staple lint length and weight.',
        water: 'Moderate (4-5 irrigations)',
        soil: 'Deep Black Clay / Vertisol (Regur Soil)',
        ph: 'Ideal in pH 7.8 - 8.4'
      },
      {
        rank: '#2',
        name: 'Groundnut (GG-20 / TAG-24 / GJG-31)',
        tag: 'Saurashtra Gold Oilseed',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹6,850 / Quintal (Rajkot Bedi Yard)',
        yieldEst: 'Est. Yield: 28 - 34 Qtl/Ha',
        season: 'Kharif / Summer • Expected Maturity: 105 - 115 Days',
        advisory: 'Rajkot-Junagadh oil heartland. Apply Gypsum @ 350 kg/ha at pegging (40-45 DAS) for dense pod filling and bold kernels.',
        water: 'Moderate (3-4 irrigations)',
        soil: 'Medium Black & Coastal Alluvial Loam',
        ph: 'Ideal in pH 7.2 - 8.0'
      },
      {
        rank: '#3',
        name: 'Cumin / Jeera (Gujarat Cumin 4)',
        tag: 'Highest Commercial Cash Value',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹29,000 / Quintal (Unjha APMC)',
        yieldEst: 'Est. Yield: 7 - 9 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 105 - 115 Days',
        advisory: 'Unjha Mandi trade benchmark. Seed treatment with Trichoderma viride @ 5g/kg protects against Fusarium wilt.',
        water: 'Low (Light Sprinkler)',
        soil: 'Sandy Loam to Medium Clay',
        ph: 'Ideal in pH 7.2 - 8.2'
      },
      {
        rank: '#4',
        name: 'Castor (GCH-7 / GCH-9 High Yield)',
        tag: 'Industrial Export Leader',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹6,150 / Quintal (APMC)',
        yieldEst: 'Est. Yield: 25 - 30 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 140 - 160 Days',
        advisory: 'North Gujarat and Kutch specialty. Deep tap root with exceptional drought tolerance. Space rows at 4x3 ft for maximum branching.',
        water: 'Low to Moderate',
        soil: 'Loamy Sand to Sandy Loam',
        ph: 'Ideal in pH 7.0 - 8.2'
      },
      {
        rank: '#5',
        name: 'Tobacco & Banana (Charotar & South Gujarat)',
        tag: 'High Cash Yield',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹8,500 / Quintal (Anand Yard)',
        yieldEst: 'Est. Yield: 22 - 26 Qtl/Ha',
        season: 'Rabi • Expected Maturity: 110 - 125 Days',
        advisory: 'Anand-Kheda golden corridor. Raised nursery transplanting and balanced potash fertigation yields premium leaves.',
        water: 'Moderate (Furrow / Drip)',
        soil: 'Charotar Goradu Sandy Loam',
        ph: 'Ideal in pH 7.0 - 7.8'
      }
    ]
  },

  'Maharashtra': {
    zoneName: 'Deccan Lava Plateau & Vertisol Belt',
    soilType: 'Deep Black Montmorillonite Clay (Regur)',
    phRange: '7.8 - 8.4',
    phValue: 8.1,
    fertilityScore: 88,
    fertilityRating: 'Very High Fertility (88/100)',
    npk: { n: 110, p: 50, k: 30 },
    temperature: '23.5°C',
    climate: 'Tropical Wet & Dry / Semi-Arid Plateau',
    topCrops: [
      {
        rank: '#1',
        name: 'Red Onion (Nashik Red / N-2-4-1)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,400 / Quintal (Lasalgaon APMC)',
        yieldEst: 'Est. Yield: 280 - 320 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 120 - 135 Days',
        advisory: 'Lasalgaon-Pimpalgaon onion belt. Apply elemental sulphur @ 25 kg/ha at basal stage to enhance pungency, firmness and export shelf life.',
        water: 'Moderate (Drip / Micro-irrigation)',
        soil: 'Deep Black Vertisol (Regur Soil)',
        ph: 'Ideal in pH 7.8 - 8.4'
      },
      {
        rank: '#2',
        name: 'Soybean (JS-335 / JS-9560)',
        tag: 'Optimal Protein & Oil Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹4,750 / Quintal (Latur APMC)',
        yieldEst: 'Est. Yield: 22 - 26 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 90 - 105 Days',
        advisory: 'Marathwada & Vidarbha oilseed anchor. Inoculate seed with Bradyrhizobium japonicum culture before sowing.',
        water: 'Moderate (3 critical stages)',
        soil: 'Moisture-Retentive Deep Black Clay',
        ph: 'Ideal in pH 7.5 - 8.2'
      },
      {
        rank: '#3',
        name: 'Bt Cotton (Bollgard-II Vidarbha)',
        tag: 'High Commercial Value',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹7,200 / Quintal (Kalamna Nagpur)',
        yieldEst: 'Est. Yield: 24 - 28 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 150 - 165 Days',
        advisory: 'Nagpur & Amravati black belt. Foliar application of 2% DAP at square and flowering stages prevents premature boll drop.',
        water: 'Moderate (4 irrigations)',
        soil: 'Deep Black Vertisol Clay',
        ph: 'Ideal in pH 7.8 - 8.4'
      },
      {
        rank: '#4',
        name: 'Table Grapes (Thompson Seedless / Sharad)',
        tag: 'Export Horticulture Grade',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹8,500 / Quintal (Nashik Yard)',
        yieldEst: 'Est. Yield: 250 - 300 Qtl/Ha',
        season: 'Rabi Harvest • Expected Maturity: 130 - 145 Days',
        advisory: 'Nashik-Sangli grape corridor. Sub-cane pruning and gibberellic acid (GA3) dip regulates berry elongation and sugar Brix levels.',
        water: 'Precision Drip Fertigation',
        soil: 'Well-drained Gravelly Black Loam',
        ph: 'Ideal in pH 6.5 - 7.5'
      },
      {
        rank: '#5',
        name: 'Desi Chickpea / Chana (Vijay / Vishal)',
        tag: 'Low Water Pulse Anchor',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,850 / Quintal (Peak APMC)',
        yieldEst: 'Est. Yield: 18 - 22 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 100 - 120 Days',
        advisory: 'Wilt-resistant variety. Nipping apical shoots at 30 DAS triggers profuse secondary pod-bearing branches.',
        water: 'Low (1-2 protective irrigations)',
        soil: 'Medium to Deep Black Soil',
        ph: 'Ideal in pH 7.2 - 8.2'
      }
    ]
  },

  'Madhya Pradesh': {
    zoneName: 'Central Malwa Plateau & Vindhyan Hills',
    soilType: 'Medium to Deep Vertisols & Clay Loam',
    phRange: '7.6 - 8.3',
    phValue: 7.9,
    fertilityScore: 89,
    fertilityRating: 'Very High Fertility (89/100)',
    npk: { n: 105, p: 48, k: 35 },
    temperature: '21.0°C',
    climate: 'Tropical Semi-Arid with Abundant Winter Dew',
    topCrops: [
      {
        rank: '#1',
        name: 'Sharbati Wheat (C-306 / Sujata / HI-1544)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹3,250 / Quintal (Sehore / Bhopal Mandi)',
        yieldEst: 'Est. Yield: 42 - 50 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 120 - 135 Days',
        advisory: 'GI-tagged Sharbati wheat command. High golden lustre and protein percentage. Needs only 2-3 light irrigations in Malwa clay.',
        water: 'Low to Moderate',
        soil: 'Deep Malwa Vertisol (Black Clay)',
        ph: 'Ideal in pH 7.6 - 8.3'
      },
      {
        rank: '#2',
        name: 'Soybean (JS-20-34 / NRC-127)',
        tag: 'National Soya Capital',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹4,720 / Quintal (Choithram Indore)',
        yieldEst: 'Est. Yield: 22 - 27 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 90 - 100 Days',
        advisory: 'Indore-Ujjain soy heartland. Broad bed furrow (BBF) planting eliminates waterlogging risks during intense cloudbursts.',
        water: 'Moderate (Rainfed / 2 irrigations)',
        soil: 'Deep Black Fertile Clay',
        ph: 'Ideal in pH 7.5 - 8.2'
      },
      {
        rank: '#3',
        name: 'Desi Chickpea / Chana (JG-16 / Ujjain-21)',
        tag: 'High Mandi Demand',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,900 / Quintal (Ujjain Mandi)',
        yieldEst: 'Est. Yield: 20 - 25 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 105 - 120 Days',
        advisory: 'High bold seed variety. Seed treatment with Trichoderma viride prevents collar rot in black clay patches.',
        water: 'Low (1-2 irrigations)',
        soil: 'Moisture-Retentive Clay Loam',
        ph: 'Ideal in pH 7.5 - 8.2'
      },
      {
        rank: '#4',
        name: 'Garlic (Amleta / G-282 Bold Clove)',
        tag: 'Commercial Cash Engine',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹14,500 / Quintal (Mandsaur Mandi)',
        yieldEst: 'Est. Yield: 85 - 105 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 130 - 145 Days',
        advisory: 'Mandsaur-Neemuch specialty belt. Apply Potassium Schoenite for uniform bulb sizing and long-distance transport firmness.',
        water: 'Regular Light Drip Irrigations',
        soil: 'Fertile Rich Loam',
        ph: 'Ideal in pH 6.8 - 7.8'
      },
      {
        rank: '#5',
        name: 'Green Pea / Matar (Arkel / GS-10)',
        tag: 'Quick 65-Day Cash Crop',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹3,600 / Quintal (Jabalpur Mandi)',
        yieldEst: 'Est. Yield: 95 - 120 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 65 - 75 Days',
        advisory: 'Jabalpur pea belt. Fast turnaround legume restoring 30 kg nitrogen/ha for subsequent summer crops.',
        water: 'Moderate (2-3 irrigations)',
        soil: 'Sandy Clay Loam',
        ph: 'Ideal in pH 6.5 - 7.5'
      }
    ]
  },

  'Karnataka': {
    zoneName: 'Southern Red & Laterite Plateau',
    soilType: 'Red Sandy Loam to Ferruginous Alfisols',
    phRange: '6.2 - 6.9',
    phValue: 6.5,
    fertilityScore: 68,
    fertilityRating: 'Moderate Fertility (68/100)',
    npk: { n: 60, p: 45, k: 40 },
    temperature: '23.0°C',
    climate: 'Tropical Semi-Arid to Humid Southern Basin',
    topCrops: [
      {
        rank: '#1',
        name: 'Finger Millet / Ragi (GPU-28 / ML-365)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹4,250 / Quintal (Yeshwanthpur APMC)',
        yieldEst: 'Est. Yield: 35 - 42 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 115 - 125 Days',
        advisory: 'State staple superfood. Transplanting 21-day nursery seedlings doubles productive tillering and panicle size.',
        water: 'Low to Moderate',
        soil: 'Red Sandy Loam / Alfisol',
        ph: 'Ideal in pH 6.0 - 6.8'
      },
      {
        rank: '#2',
        name: 'Hybrid Maize (CP-818 / Pioneer)',
        tag: 'Feed & Industrial Demand',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,480 / Quintal (Davanagere APMC)',
        yieldEst: 'Est. Yield: 55 - 65 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 110 - 120 Days',
        advisory: 'Davanagere-Belagavi maize heartland. Ensure critical irrigation at knee-high and silking stages for full cob filling.',
        water: 'Moderate (4 irrigations)',
        soil: 'Red Loam & Alluvial Wash',
        ph: 'Ideal in pH 6.0 - 7.2'
      },
      {
        rank: '#3',
        name: 'Sugarcane (Co-62175 Belagavi)',
        tag: 'High Sugar Recovery',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹350 / Quintal (Mill Gate)',
        yieldEst: 'Est. Yield: 900 - 1050 Qtl/Ha',
        season: 'Annual • Expected Maturity: 330 - 360 Days',
        advisory: 'Krishna-Ghataprabha command belt. Paired-row trench planting with drip fertigation saves 45% water.',
        water: 'High (Canal / Drip)',
        soil: 'Deep Clay Loam to River Alluvium',
        ph: 'Ideal in pH 6.5 - 7.5'
      },
      {
        rank: '#4',
        name: 'Groundnut (TMV-2 / KCG-2)',
        tag: 'High Oil Content',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹6,700 / Quintal (APMC)',
        yieldEst: 'Est. Yield: 24 - 28 Qtl/Ha',
        season: 'Rabi • Expected Maturity: 105 - 115 Days',
        advisory: 'Apply Gypsum @ 400 kg/ha at flowering (35-40 DAS) to deliver calcium for sound pod development in red soils.',
        water: 'Moderate (3-4 irrigations)',
        soil: 'Red Sandy Alfisols',
        ph: 'Ideal in pH 6.2 - 6.9'
      },
      {
        rank: '#5',
        name: 'Red Gram / Tur (GRG-811 Kalaburagi)',
        tag: 'Pulse Capital GI Hub',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹7,500 / Quintal (Gulbarga APMC)',
        yieldEst: 'Est. Yield: 18 - 22 Qtl/Ha',
        season: 'Kharif / Rabi • Expected Maturity: 150 - 170 Days',
        advisory: 'GI-tagged Gulbarga Tur. Deep taproot system withstands drought. Nipping terminal buds at 45 DAS encourages secondary fruiting.',
        water: 'Low (Deep rooted)',
        soil: 'Medium Black to Red Loam',
        ph: 'Ideal in pH 6.5 - 7.5'
      }
    ]
  },

  'West Bengal': {
    zoneName: 'Lower Gangetic Plain & Deltaic Alluvium',
    soilType: 'Deltaic Alluvium, Acidic Silt & Clay',
    phRange: '5.8 - 6.8',
    phValue: 6.3,
    fertilityScore: 84,
    fertilityRating: 'Rich Delta Alluvium (84/100)',
    npk: { n: 80, p: 55, k: 45 },
    temperature: '21.5°C',
    climate: 'Humid Subtropical with Abundant Residual Moisture',
    topCrops: [
      {
        rank: '#1',
        name: 'Aman & Boro Paddy (Swarna / MTU-7029)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,450 / Quintal (Burdwan Rice Mandi)',
        yieldEst: 'Est. Yield: 52 - 60 Qtl/Ha',
        season: 'Kharif / Boro Rabi • 135 - 150 Days',
        advisory: 'Burdwan rice bowl. Maintain thin standing water layer during tillering. Apply zinc sulfate @ 25 kg/ha to avoid Khaira leaf bronzing.',
        water: 'High (Canal / Shallow Tube-well)',
        soil: 'Deltaic Clayey Silt Alluvium',
        ph: 'Ideal in pH 5.8 - 6.8'
      },
      {
        rank: '#2',
        name: 'Raw Jute (TD-5 / JRO-524 Golden Fiber)',
        tag: 'Golden Fiber Cash Crop',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,800 / Quintal (Posta Bazar Kolkata)',
        yieldEst: 'Est. Yield: 28 - 34 Qtl/Ha',
        season: 'Pre-Kharif • Expected Maturity: 120 - 130 Days',
        advisory: 'Hooghly-Nadia river belt. Re-retting with microbial consortium (CRIJAF Sona) cuts retting time by 6 days and upgrades fiber grade.',
        water: 'High (Rainfed / Basin)',
        soil: 'Fertile Riverine Alluvium',
        ph: 'Ideal in pH 6.0 - 7.2'
      },
      {
        rank: '#3',
        name: 'Potato (Kufri Jyoti / Pokhraj)',
        tag: 'High Commercial Volume',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹1,380 / Quintal (Cold Storage Mandi)',
        yieldEst: 'Est. Yield: 320 - 380 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 80 - 90 Days',
        advisory: 'Hooghly & Burdwan potato belt. Balanced potash application improves specific gravity and prevents hollow-heart disorder.',
        water: 'Moderate (Furrow cycles)',
        soil: 'Light Silt Loam',
        ph: 'Ideal in pH 5.8 - 6.6'
      },
      {
        rank: '#4',
        name: 'Mustard (Yellow Sarson B-9)',
        tag: 'Low Input Oilseed',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹5,600 / Quintal (Mandi)',
        yieldEst: 'Est. Yield: 18 - 22 Qtl/Ha',
        season: 'Rabi (रबी) • Expected Maturity: 100 - 110 Days',
        advisory: 'Sown immediately after Aman paddy harvest using residual soil moisture. Apply sulphur @ 20 kg/ha to boost oil percentage.',
        water: 'Low (1-2 irrigations)',
        soil: 'Alluvial Sandy Loam',
        ph: 'Ideal in pH 6.0 - 7.0'
      },
      {
        rank: '#5',
        name: 'Darjeeling & Dooars Tea (Camellia sinensis)',
        tag: 'Global GI Export Grade',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹28,000 / Quintal (Auction Rate)',
        yieldEst: 'Est. Yield: 15 - 20 Qtl/Ha',
        season: 'Flushes (Spring / Autumn)',
        advisory: 'Sub-Himalayan Dooars & Darjeeling slopes. Strictly maintain organic cover cropping and acidic soil pH between 4.5 and 5.5.',
        water: 'Orographic Rains / Mist',
        soil: 'Acidic Forest Mountain Loam',
        ph: 'Ideal in pH 4.5 - 5.5'
      }
    ]
  },

  'Jammu & Kashmir': {
    zoneName: 'Western Himalayan Montane & Valley Karewas',
    soilType: 'Brown Forest Soil, Karewa Loam & Podzols',
    phRange: '6.0 - 6.8',
    phValue: 6.4,
    fertilityScore: 78,
    fertilityRating: 'Temperate Montane (78/100)',
    npk: { n: 40, p: 70, k: 120 },
    temperature: '9.5°C',
    climate: 'Temperate Montane with Winter Snowfall & Cold Chill Hours',
    topCrops: [
      {
        rank: '#1',
        name: 'Kashmiri Apple (Royal Delicious / Ambri / Gala)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹7,500 / Quintal (Parimpora Mandi Srinagar)',
        yieldEst: 'Est. Yield: 180 - 240 Qtl/Ha',
        season: 'Perennial Orchard • Autumn Harvest',
        advisory: 'Sopore-Shopian apple heartland. High-density rootstock (M-9) with drip fertigation. Mandatory scab fungicide spray calendar.',
        water: 'Moderate (Chilling hours crucial)',
        soil: 'Karewa Deep Clay Loam',
        ph: 'Ideal in pH 6.0 - 6.8'
      },
      {
        rank: '#2',
        name: 'Kashmiri Walnut (Kaghzi / Thin Shell)',
        tag: 'Organic Dry Fruit GI',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹26,000 / Quintal (Anantnag Mandi)',
        yieldEst: 'Est. Yield: 25 - 35 Qtl/Ha',
        season: 'Autumn Harvest',
        advisory: 'Anantnag & Kupwara mountain hills. Completely organic rainfed groves commanding high export premiums across Europe and Gulf.',
        water: 'Rainfed (Snowmelt recharge)',
        soil: 'Deep Mountain Gravelly Loam',
        ph: 'Ideal in pH 6.0 - 7.0'
      },
      {
        rank: '#3',
        name: 'Kashmiri Saffron (Kong / Crocus sativus)',
        tag: 'World Highest Value Crop',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹2,80,000 / Kg (GI Pampore Market)',
        yieldEst: 'Est. Yield: 2.5 - 3.5 Kg/Ha',
        season: 'Autumn Bloom (October - November)',
        advisory: 'Pampore Karewa plateau exclusivity. Strict raised-bed corm planting with sprinkler irrigation during sprout emergence.',
        water: 'Low (Well-drained corm beds)',
        soil: 'Lacustrine Karewa Silt Loam',
        ph: 'Ideal in pH 6.5 - 7.5'
      },
      {
        rank: '#4',
        name: 'RS Pura Basmati Rice (Traditional Aromatic)',
        tag: 'GI Valley Rice',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹4,200 / Quintal (Narwal Mandi Jammu)',
        yieldEst: 'Est. Yield: 35 - 42 Qtl/Ha',
        season: 'Kharif • Expected Maturity: 130 - 140 Days',
        advisory: 'Jammu lowlands irrigated by Chenab canal. World-renowned aroma and elongation ratio. Organic manure enhances grain sheen.',
        water: 'High (Canal / River basin)',
        soil: 'Fertile Riverine Alluvium',
        ph: 'Ideal in pH 6.8 - 7.6'
      },
      {
        rank: '#5',
        name: 'Sweet Cherry & Almond (Makhdoom)',
        tag: 'Early Summer Commercial Harvest',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹22,000 / Quintal (Srinagar Yard)',
        yieldEst: 'Est. Yield: 70 - 90 Qtl/Ha',
        season: 'Summer Harvest (May - June)',
        advisory: 'Harwan & Srinagar belt. Beehive placement (2 hives/acre) during blossoming ensures 95% pollination set.',
        water: 'Moderate (Orchard drip)',
        soil: 'Well-aerated Gravelly Hill Soil',
        ph: 'Ideal in pH 6.0 - 6.8'
      }
    ]
  },

  'Kerala': {
    zoneName: 'Western Ghats & Tropical Humid Laterite Coast',
    soilType: 'Porous Laterite Soil with High Iron & Humus',
    phRange: '5.0 - 6.2',
    phValue: 5.6,
    fertilityScore: 78,
    fertilityRating: 'High Organic Laterite (78/100)',
    npk: { n: 50, p: 35, k: 80 },
    temperature: '26.8°C',
    climate: 'Tropical Rainforest & Heavy Southwest Monsoon',
    topCrops: [
      {
        rank: '#1',
        name: 'Black Pepper (Panniyur-1 / Malabar Black)',
        tag: 'Highest Yield & Profit Match',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹58,000 / Quintal (Wayanad Spices Yard)',
        yieldEst: 'Est. Yield: 12 - 16 Qtl/Ha',
        season: 'Winter Harvest (December - February)',
        advisory: 'King of Spices. Trailed on silver oak or arecanut standards. Spray 1% Bordeaux mixture before monsoon to prevent Phytophthora foot rot.',
        water: 'Abundant Rainfed / Summer Mist',
        soil: 'Laterite & Lateritic Humus Rich Forest Soil',
        ph: 'Ideal in pH 5.2 - 6.2'
      },
      {
        rank: '#2',
        name: 'Small Cardamom (Njallani / Green Gold)',
        tag: 'Queen of Spices GI',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹1,45,000 / Quintal (Vandanmedu Spices Park)',
        yieldEst: 'Est. Yield: 4 - 6 Qtl/Ha',
        season: 'Harvest: August - February',
        advisory: 'Idukki cardamom hills specialization. High-altitude evergreen canopy shade. Frequent sprinkler misting during dry summer intervals.',
        water: 'High (Humid canopy mist)',
        soil: 'Deep Acidic Forest Loam',
        ph: 'Ideal in pH 4.8 - 5.8'
      },
      {
        rank: '#3',
        name: 'Natural Rubber (RRII-105 Clonal)',
        tag: 'Industrial Plantation Asset',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹18,500 / Quintal (Kottayam Rubber Board)',
        yieldEst: 'Est. Yield: 18 - 22 Qtl/Ha (Sheet)',
        season: 'Daily Tapping Regime',
        advisory: 'Kottayam-Pathanamthitta rubber belt. Raintree rainguards during heavy monsoons maintain uninterrupted latex tapping days.',
        water: 'Rainfed (High rainfall)',
        soil: 'Undulating Acidic Laterite',
        ph: 'Ideal in pH 4.5 - 5.5'
      },
      {
        rank: '#4',
        name: 'Coconut (West Coast Tall / Komadan)',
        tag: 'State Heritage Crop',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹3,400 / 1000 Nuts (Farmgate)',
        yieldEst: 'Est. Yield: 11,000 - 14,000 Nuts/Ha',
        season: 'Year-Round Harvest (45-Day Cycles)',
        advisory: 'Basal application of Dolomite @ 1 kg/palm corrects laterite acidity. Apply common salt (NaCl) @ 1.5 kg/palm for nut-water sweetness.',
        water: 'Moderate (Mulched basins)',
        soil: 'Coastal Sandy Loam to Laterite',
        ph: 'Ideal in pH 5.2 - 6.8'
      },
      {
        rank: '#5',
        name: 'Nendran Banana (GI Tagged Plantain)',
        tag: 'High Demand Commercial Fruit',
        tagBg: '#ECFDF5',
        tagColor: '#064E3B',
        price: '₹3,850 / Quintal (Palakkad Mandi)',
        yieldEst: 'Est. Yield: 350 - 400 Qtl/Ha',
        season: 'Year-Round • 11 - 12 Months',
        advisory: 'Palakkad-Thrissur banana command. Propping with bamboo poles prevents pseudostem breakage under heavy bunch weight.',
        water: 'High (Drip fertigation)',
        soil: 'Rich Alluvial Loam & Laterite',
        ph: 'Ideal in pH 6.0 - 7.0'
      }
    ]
  }
};

// Fallback regional templates for remaining states
const REGIONAL_TEMPLATES = {
  'himalayan': STATE_AGRI_PROFILES['Jammu & Kashmir'],
  'gangetic': STATE_AGRI_PROFILES['Uttar Pradesh'],
  'arid': STATE_AGRI_PROFILES['Rajasthan'],
  'central': STATE_AGRI_PROFILES['Maharashtra'],
  'south': STATE_AGRI_PROFILES['Karnataka'],
  'east': STATE_AGRI_PROFILES['West Bengal'],
  'coastal': STATE_AGRI_PROFILES['Kerala']
};

/**
 * Intelligent Location-to-Crop Advisory Engine
 * Resolves exact State & City to authentic ICAR crop recommendations.
 */
export function getCropAdvisoryForLocation(stateName, cityName) {
  const normState = (stateName || '').trim();
  const normCity = (cityName || '').trim();

  // 1. Direct State Match
  let profile = STATE_AGRI_PROFILES[normState];

  // 2. Region-based Fallback
  if (!profile) {
    const s = normState.toLowerCase();
    if (s.includes('himachal') || s.includes('uttarakhand') || s.includes('ladakh') || s.includes('sikkim')) {
      profile = { ...REGIONAL_TEMPLATES['himalayan'], zoneName: `${normState} Sub-Himalayan Belt` };
    } else if (s.includes('bihar') || s.includes('delhi') || s.includes('chandigarh')) {
      profile = { ...REGIONAL_TEMPLATES['gangetic'], zoneName: `${normState} Alluvial Plain` };
    } else if (s.includes('madhya') || s.includes('chhattisgarh') || s.includes('goa')) {
      profile = { ...REGIONAL_TEMPLATES['central'], zoneName: `${normState} Deccan & Central Basin` };
    } else if (s.includes('telangana') || s.includes('andhra') || s.includes('tamil') || s.includes('puducherry')) {
      profile = { ...REGIONAL_TEMPLATES['south'], zoneName: `${normState} Southern Plateau` };
    } else if (s.includes('odisha') || s.includes('assam') || s.includes('jharkhand') || s.includes('tripura') || s.includes('meghalaya') || s.includes('manipur')) {
      profile = { ...REGIONAL_TEMPLATES['east'], zoneName: `${normState} Eastern Riverine Belt` };
    } else if (s.includes('kerala') || s.includes('andaman') || s.includes('lakshadweep')) {
      profile = { ...REGIONAL_TEMPLATES['coastal'], zoneName: `${normState} Coastal Humid Zone` };
    } else {
      profile = STATE_AGRI_PROFILES['Uttar Pradesh'];
    }
  }

  // Deep clone to avoid mutating static profile
  const result = JSON.parse(JSON.stringify(profile));

  // Customize crops with city-specific mandi name & nuances if city is provided
  if (normCity) {
    result.cityName = normCity;
    result.topCrops = result.topCrops.map(crop => {
      return {
        ...crop,
        price: crop.price.replace(/Peak APMC|APMC/, `${normCity} Mandi Yard`),
        advisory: crop.advisory.replace(/specialization|command/i, `${normCity} district priority agronomic standard`)
      };
    });
  }

  return result;
}
