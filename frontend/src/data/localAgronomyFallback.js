import { getCropAdvisoryForLocation } from './stateCropsDatabase';

const OFFLINE_CROP_KNOWLEDGE = {
  wheat: {
    name: 'Wheat (गेहूं)',
    npk: 'NPK 120:60:40 kg/ha (~50 kg Urea, 55 kg DAP, 27 kg MOP/acre). Split Urea at CRI (21 DAS) & Tillering (45 DAS).',
    disease: 'Yellow/Brown Rust: Spray Propiconazole 25% EC @ 1 ml/L. Powdery Mildew: Wettable Sulphur @ 2.5 g/L.',
    irrigation: '4-6 critical irrigations: CRI (21 DAS), Tillering (45 DAS), Jointing (65 DAS), Flowering (85 DAS), Milking (105 DAS).',
    price: '₹2,275 - ₹2,850/quintal (Sharbati premium).'
  },
  rice: {
    name: 'Rice / Paddy (धान)',
    npk: 'NPK 120:60:60 kg/ha (Basmati 90:30:30). Split N at basal, 21 DAT, and 42 DAT + Zinc Sulphate @ 10 kg/acre.',
    disease: 'Rice Blast: Tricyclazole 75% WP @ 0.6 g/L. BLB: Streptocycline 1.5 g + Copper Oxychloride 25 g in 10 L water.',
    irrigation: 'Maintain 2-3 cm water up to tillering, 5 cm during panicle initiation; drain 10 days before harvest.',
    price: '₹2,300 - ₹4,200/quintal.'
  },
  tomato: {
    name: 'Tomato (टमाटर)',
    npk: 'NPK 120:80:80 kg/ha + 10 tons FYM/acre + Chelated Calcium & Boron (0.1%) foliar spray at flowering.',
    disease: 'Early/Late Blight: Mancozeb 2.5 g/L or Trichoderma viride 5 g/L. Fruit Borer: Pheromone traps + Spinosad 0.3 ml/L.',
    irrigation: 'Light irrigation every 5-7 days in summer / 10 days in winter via drip.',
    price: '₹1,200 - ₹3,500/quintal.'
  },
  potato: {
    name: 'Potato (आलू)',
    npk: 'NPK 150:80:100 kg/ha; full P&K + 50% N at planting, remaining 50% N at 25-30 DAS before earthing up.',
    disease: 'Late Blight: Preventive Mancozeb @ 2.5 g/L; curative Cymoxanil+Mancozeb @ 2 g/L.',
    irrigation: 'Light irrigations every 8-12 days up to 2/3 ridge height; stop 10 days before harvest.',
    price: '₹1,000 - ₹2,200/quintal.'
  },
  onion: {
    name: 'Onion (प्याज)',
    npk: 'NPK 100:50:50 kg/ha + Elemental Sulphur @ 25 kg/ha; stop Nitrogen after 45 DAT.',
    disease: 'Purple Blotch: Mancozeb 2.5 g/L or Tebuconazole 1 ml/L. Thrips: Blue sticky traps + Fipronil 1.5 ml/L.',
    irrigation: 'Every 7-10 days; stop 15 days before harvest at neck-fall.',
    price: '₹1,400 - ₹3,200/quintal.'
  },
  cotton: {
    name: 'Cotton (कपास)',
    npk: 'NPK 120:60:60 kg/ha (split N at square formation & flowering) + 2% DAP spray at boll stage.',
    disease: 'Pink Bollworm: Pheromone traps + Emamectin Benzoate 0.4 g/L. Whitefly: Neem oil 3 ml/L.',
    irrigation: 'Avoid waterlogging; irrigate at square formation, flowering, and boll development.',
    price: '₹6,600 - ₹7,800/quintal.'
  },
  mustard: {
    name: 'Mustard (सरसों)',
    npk: 'NPK 80:40:40 kg/ha + 40 kg/ha Sulphur (use SSP for Phosphorus to boost oil content).',
    disease: 'Aphids (Chepa): Imidacloprid 0.4 ml/L or Neem oil. White Rust: Metalaxyl+Mancozeb 2 g/L.',
    irrigation: '2 irrigations: branching (30-35 DAS) and pod-filling (60-65 DAS).',
    price: '₹5,400 - ₹6,000/quintal.'
  }
};

export function generateOfflineAgronomyReply(query, context = {}) {
  const q = (query || '').trim();
  const qLower = q.toLowerCase();
  const loc = context.location || 'India';
  const [cityPart, statePart] = loc.split(',').map(s => s.trim());
  const advisory = getCropAdvisoryForLocation(statePart || cityPart || 'Uttar Pradesh', cityPart);

  const matchWord = (term) => /[\u0900-\u097F]/.test(term)
    ? qLower.includes(term)
    : new RegExp(`\\b${term}\\b`, 'i').test(qLower);

  const cropAliases = {
    wheat: ['wheat', 'sharbati', 'gehu', 'गेहूं'],
    rice: ['rice', 'paddy', 'basmati', 'dhan', 'धान', 'चावल'],
    tomato: ['tomato', 'tamatar', 'टमाटर'],
    potato: ['potato', 'aloo', 'आलू'],
    onion: ['onion', 'pyaj', 'pyaaz', 'प्याज'],
    cotton: ['cotton', 'kapas', 'कपास'],
    mustard: ['mustard', 'sarson', 'सरसों']
  };

  let matchedCrop = null;
  for (const [key, terms] of Object.entries(cropAliases)) {
    if (terms.some(matchWord)) {
      matchedCrop = key;
      break;
    }
  }

  if (matchedCrop && OFFLINE_CROP_KNOWLEDGE[matchedCrop]) {
    const info = OFFLINE_CROP_KNOWLEDGE[matchedCrop];
    return {
      response:
        `🌾 **${info.name} — ICAR Advisory (${loc})**\n\n` +
        `• **NPK & Fertilizer**: ${info.npk}\n` +
        `• **Irrigation**: ${info.irrigation}\n` +
        `• **Pest & Disease Control**: ${info.disease}\n` +
        `• **Mandi Price Benchmark**: ${info.price}`,
      sources: [{ title: `ICAR Crop Advisory — ${info.name}`, category: 'Offline Knowledge Core', relevance_score: 0.92, snippet: info.npk }],
      disclaimer: 'Generated from offline ICAR agronomic core while backend API is disconnected.'
    };
  }

  if (matchWord('crop') || matchWord('grow') || matchWord('best') || matchWord('recommend') || matchWord('soil') || matchWord('फसल')) {
    const cropsSummary = (advisory.topCrops || []).slice(0, 5).map(c => `${c.rank} **${c.name}** (${c.price})`).join('\n• ');
    return {
      response:
        `🌱 **Recommended Crops & Soil Profile for ${loc}** (${advisory.zoneName}):\n\n` +
        `• **Soil**: ${advisory.soilType} (pH ${advisory.phRange})\n\n` +
        `• ${cropsSummary}`,
      sources: [{ title: `Regional ICAR Crop Profile — ${loc}`, category: 'Crop Advisory', relevance_score: 0.94, snippet: `${advisory.soilType}, pH ${advisory.phRange}` }],
      disclaimer: 'Regional ICAR advisory generated offline.'
    };
  }

  return {
    response:
      `Namaste! Backend API is currently offline, so I cannot fetch live weather or custom LLM responses for "${q}".\n\n` +
      `For **${loc}** (${advisory.soilType}), you can ask me about **Wheat, Rice/Paddy, Tomato, Potato, Onion, Cotton, Mustard**, or **suitable crops** — or start the Agri-Wise backend server on port 8001 for full live AI, weather, and mandi intelligence.`,
    sources: [{ title: 'Agri-Wise Offline Agronomy Core', category: 'Offline Notice', relevance_score: 0.85, snippet: 'Start backend API server on port 8001 for live weather and full 25+ crop RAG intelligence.' }],
    disclaimer: 'Offline fallback active — connect backend API for live telemetry.'
  };
}
