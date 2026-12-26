import json
import os
import re
from typing import Any, Dict, List, Optional, Tuple

import requests

from ..config import settings
from .weather_service import weather_service
from .demand_forecaster import demand_service
from .disease_classifier import DISEASE_DATABASE


# Major Indian city/state coordinates for location extraction from user queries
INDIAN_LOCATIONS = {
    "meerut": ("Meerut, Uttar Pradesh", 28.9845, 77.7064),
    "lucknow": ("Lucknow, Uttar Pradesh", 26.8467, 80.9462),
    "varanasi": ("Varanasi, Uttar Pradesh", 25.3176, 82.9739),
    "agra": ("Agra, Uttar Pradesh", 27.1767, 78.0081),
    "kanpur": ("Kanpur, Uttar Pradesh", 26.4499, 80.3319),
    "delhi": ("Delhi, NCR", 28.6139, 77.2090),
    "ludhiana": ("Ludhiana, Punjab", 30.9010, 75.8573),
    "amritsar": ("Amritsar, Punjab", 31.6340, 74.8723),
    "patiala": ("Patiala, Punjab", 30.3398, 76.3869),
    "karnal": ("Karnal, Haryana", 29.6857, 76.9905),
    "hisar": ("Hisar, Haryana", 29.1492, 75.7217),
    "jaipur": ("Jaipur, Rajasthan", 26.9124, 75.7873),
    "jodhpur": ("Jodhpur, Rajasthan", 26.2389, 73.0243),
    "kota": ("Kota, Rajasthan", 25.2138, 75.8648),
    "anand": ("Anand, Gujarat", 22.5645, 72.9289),
    "ahmedabad": ("Ahmedabad, Gujarat", 23.0225, 72.5714),
    "surat": ("Surat, Gujarat", 21.1702, 72.8311),
    "rajkot": ("Rajkot, Gujarat", 22.3039, 70.8022),
    "pune": ("Pune, Maharashtra", 18.5204, 73.8567),
    "nashik": ("Nashik, Maharashtra", 19.9975, 73.7898),
    "nagpur": ("Nagpur, Maharashtra", 21.1458, 79.0882),
    "indore": ("Indore, Madhya Pradesh", 22.7196, 75.8577),
    "bhopal": ("Bhopal, Madhya Pradesh", 23.2599, 77.4126),
    "bengaluru": ("Bengaluru, Karnataka", 12.9716, 77.5946),
    "bangalore": ("Bengaluru, Karnataka", 12.9716, 77.5946),
    "mysuru": ("Mysuru, Karnataka", 12.2958, 76.6394),
    "hyderabad": ("Hyderabad, Telangana", 17.3850, 78.4867),
    "guntur": ("Guntur, Andhra Pradesh", 16.3067, 80.4365),
    "vijayawada": ("Vijayawada, Andhra Pradesh", 16.5062, 80.6480),
    "coimbatore": ("Coimbatore, Tamil Nadu", 11.0168, 76.9558),
    "chennai": ("Chennai, Tamil Nadu", 13.0827, 80.2707),
    "patna": ("Patna, Bihar", 25.5941, 85.1376),
    "kolkata": ("Kolkata, West Bengal", 22.5726, 88.3639),
    "bhubaneswar": ("Bhubaneswar, Odisha", 20.2961, 85.8245),
    "raipur": ("Raipur, Chhattisgarh", 21.2514, 81.6296),
    "ranchi": ("Ranchi, Jharkhand", 23.3441, 85.3096),
    "guwahati": ("Guwahati, Assam", 26.1445, 91.7362),
    "shimla": ("Shimla, Himachal Pradesh", 31.1048, 77.1734),
    "dehradun": ("Dehradun, Uttarakhand", 30.3165, 78.0322),
    "srinagar": ("Srinagar, Jammu & Kashmir", 34.0837, 74.7973),
    "wayanad": ("Wayanad, Kerala", 11.6854, 76.1320),
    "punjab": ("Ludhiana, Punjab", 30.9010, 75.8573),
    "haryana": ("Karnal, Haryana", 29.6857, 76.9905),
    "uttar pradesh": ("Lucknow, Uttar Pradesh", 26.8467, 80.9462),
    "rajasthan": ("Jaipur, Rajasthan", 26.9124, 75.7873),
    "gujarat": ("Anand, Gujarat", 22.5645, 72.9289),
    "maharashtra": ("Pune, Maharashtra", 18.5204, 73.8567),
    "madhya pradesh": ("Indore, Madhya Pradesh", 22.7196, 75.8577),
    "karnataka": ("Bengaluru, Karnataka", 12.9716, 77.5946),
    "telangana": ("Hyderabad, Telangana", 17.3850, 78.4867),
    "andhra pradesh": ("Guntur, Andhra Pradesh", 16.3067, 80.4365),
    "tamil nadu": ("Coimbatore, Tamil Nadu", 11.0168, 76.9558),
    "bihar": ("Patna, Bihar", 25.5941, 85.1376),
    "west bengal": ("Kolkata, West Bengal", 22.5726, 88.3639),
    "kerala": ("Wayanad, Kerala", 11.6854, 76.1320),
    "assam": ("Guwahati, Assam", 26.1445, 91.7362),
    "odisha": ("Bhubaneswar, Odisha", 20.2961, 85.8245),
}

# Crop alias mapping (uses strict word boundaries for ASCII words to avoid 'rice' matching 'price')
CROP_ALIASES: Dict[str, List[str]] = {
    "Wheat": ["wheat", "sharbati", "gehu", "gehun", "गेहूं", "शरबती"],
    "Rice": ["rice", "paddy", "basmati", "dhan", "dhaan", "chawal", "धान", "चावल", "बासमती"],
    "Tomato": ["tomato", "tomatoes", "tamatar", "टमाटर"],
    "Potato": ["potato", "potatoes", "aloo", "alu", "आलू"],
    "Onion": ["onion", "onions", "pyaj", "pyaaz", "kanda", "प्याज", "कांदा"],
    "Cotton": ["cotton", "bt cotton", "kapas", "कपास", "नरमा"],
    "Maize": ["maize", "corn", "bhutta", "makka", "मक्का"],
    "Sugarcane": ["sugarcane", "cane", "ganna", "गन्ना"],
    "Mustard": ["mustard", "sarson", "sarso", "सरसों", "राई"],
    "Soybean": ["soybean", "soya", "soyabean", "सोयाबीन"],
    "Chickpea": ["chickpea", "chana", "gram", "kabuli", "चना"],
    "Groundnut": ["groundnut", "peanut", "moongfali", "mungfali", "मूंगफली"],
    "Chilli": ["chilli", "chili", "pepper", "mirch", "mirchi", "मिर्च"],
    "Banana": ["banana", "kela", "केला"],
    "Mango": ["mango", "aam", "आम"],
    "Apple": ["apple", "seb", "सेब"],
    "Pigeon Pea": ["pigeon pea", "pigeonpea", "arhar", "tur", "toor", "अरहर", "तुअर"],
    "Moong": ["moong", "mung", "mungbean", "green gram", "मूंग"],
    "Bajra": ["bajra", "pearl millet", "millet", "millets", "बाजरा"],
    "Cumin": ["cumin", "jeera", "jira", "जीरा"],
    "Turmeric": ["turmeric", "haldi", "हल्दी"],
    "Garlic": ["garlic", "lehsun", "lahsun", "लहसुन"],
    "Brinjal": ["brinjal", "eggplant", "baingan", "baigan", "बैंगन"],
    "Okra": ["okra", "bhindi", "ladyfinger", "भिंडी"],
}

# Detailed ICAR Crop Package Knowledge Profiles
CROP_KB: Dict[str, Dict[str, Any]] = {
    "Wheat": {
        "hi": "गेहूं",
        "varieties": "HD-3226 (Pusa Yashasvi), HD-2967, DBW-187 (Karan Vandana), DBW-303, PBW-824",
        "sowing": "Optimum sowing: Nov 1 - Nov 25 (late sown up to Dec 15). Seed rate: 40 kg/acre (100 kg/ha) at 20-22.5 cm row spacing. Treat seed with Carbendazim @ 2 g/kg.",
        "fertilizer": "NPK 120:60:40 kg/ha (~50 kg Urea + 55 kg DAP + 27 kg MOP per acre). Give full DAP & MOP + half Urea as basal; top-dress remaining Urea in 2 splits at CRI (21 DAS) and active tillering (40-45 DAS). Spray 0.5% Zinc Sulphate + 2.5% Urea if leaves yellow.",
        "irrigation": "4-6 critical irrigations: 1) CRI Stage (20-25 DAS — most critical, skipping cuts yield 35%), 2) Tillering (40-45 DAS), 3) Late Jointing (65-70 DAS), 4) Flowering (85-90 DAS), 5) Milking/Dough (105-115 DAS).",
        "disease_pest": "Yellow/Stripe Rust & Brown Rust: Spray Propiconazole 25% EC @ 1 ml/L or Tebuconazole @ 1.25 ml/L. Powdery Mildew: Wettable Sulphur @ 2.5 g/L. Aphids (Chepa): Imidacloprid 17.8% SL @ 0.4 ml/L or Neem oil.",
        "weed": "For Phalaris minor (Gulli danda) and Bathua, spray Clodinafop + Metsulfuron (or Sulfosulfuron) at 30-35 DAS in moist soil after first irrigation.",
        "harvest_price": "Harvest when grain moisture drops to 18-20%, dry to 10-12% before storage. Typical yield: 50-60 Qtl/ha. Market/MSP range: ₹2,275 - ₹2,850/quintal (Sharbati commands a premium).",
        "demand_key": "Wheat",
    },
    "Rice": {
        "hi": "धान / चावल",
        "varieties": "Pusa Basmati 1121, PB-1509, PB-1692, PR-126, MTU-1010, Swarna Sub-1",
        "sowing": "Kharif nursery: May-June; Transplanting: June 15 - July 20 at 20x15 cm spacing. Seed rate: 6-8 kg/acre (transplanted) or 12-15 kg/acre (Direct Seeded Rice).",
        "fertilizer": "NPK 120:60:60 kg/ha (for Basmati keep Nitrogen lower at 90:30:30 to avoid lodging & blast). Split N in 3 equal doses: basal, 21 DAT, and 42 DAT (panicle initiation). Apply Zinc Sulphate @ 10 kg/acre for Khaira disease.",
        "irrigation": "Maintain 2-3 cm standing water up to tillering, practice Alternate Wetting & Drying (AWD) during vegetative phase, keep 5 cm water at panicle initiation/flowering, and drain 10 days before harvest.",
        "disease_pest": "Rice Blast: Tricyclazole 75% WP @ 0.6 g/L (organic: Pseudomonas fluorescens 10 g/L). Bacterial Leaf Blight (BLB): Streptocycline 1.5 g + Copper Oxychloride 25 g in 10 L water. Stem Borer / Leaf Folder: Cartap Hydrochloride 4G or Chlorantraniliprole 0.3 ml/L. Brown Plant Hopper (BPH): Pymetrozine or Dinotefuran.",
        "weed": "Apply Pretilachlor 50% EC within 3 days after transplanting, or Bispyribac-sodium 10% SC @ 100 ml/acre at 15-25 DAT.",
        "harvest_price": "Harvest when 80-85% panicles turn straw-golden; dry paddy to <13% moisture. Typical yield: 45-65 Qtl/ha. Mandi range: ₹2,300 - ₹4,200/quintal (Basmati higher).",
        "demand_key": "Rice (Basmati)",
    },
    "Tomato": {
        "hi": "टमाटर",
        "varieties": "Arka Rakshak (triple-disease resistant), Himsona, Abhinav, Pusa Ruby, Pusa Rohini",
        "sowing": "Raise seedlings in 40-mesh insect-proof pro-trays for 25-28 days; transplant at 60x45 cm or 90x60 cm spacing. Seed rate: 100-150 g/acre. Stake plants with bamboo & twine at 30 DAT.",
        "fertilizer": "Apply 8-10 tons FYM + NPK 120:80:80 kg/ha (~50:32:32 kg/acre). Give full P & K + 1/3 N basal; split remaining N at 25 and 45 DAT. Spray Chelated Calcium + Boron (0.1%) at flowering to stop blossom drop and fruit cracking.",
        "irrigation": "Light irrigation immediately after transplanting, then every 5-7 days in summer / 10-12 days in winter (best via drip). Avoid sudden heavy watering during fruiting to prevent fruit splitting.",
        "disease_pest": "Early/Late Blight: Spray Mancozeb 75% WP @ 2.5 g/L or Metalaxyl+Mancozeb @ 2.5 g/L (organic: Trichoderma viride 5 g/L). Leaf Curl Virus: Yellow sticky traps (15/acre) + Neem oil 2 ml/L or Thiamethoxam 0.3 g/L against whiteflies. Fruit Borer: Pheromone traps (5/acre) + Spinosad 0.3 ml/L.",
        "weed": "Use black-silver plastic mulch or Pendimethalin pre-transplant followed by light hand weeding at 25 DAT.",
        "harvest_price": "Harvest at breaker/turning stage for distant mandis or full red for local sale. Yield: 350-550 Qtl/ha. Typical mandi range: ₹1,200 - ₹3,500/quintal.",
        "demand_key": "Tomato",
    },
    "Potato": {
        "hi": "आलू",
        "varieties": "Kufri Pukhraj (early), Kufri Jyoti, Kufri Bahar, Kufri Chipsona-1 (processing), Kufri Neelkanth",
        "sowing": "Rabi planting: Oct 15 - Nov 20 in North India. Seed rate: 10-12 Qtl/acre (25-40 g tubers treated with Mancozeb @ 2.5 g/L + Imidacloprid). Spacing: 60 cm ridge-to-ridge, 20 cm plant-to-plant.",
        "fertilizer": "NPK 150:80:100 kg/ha (~60:32:40 kg/acre). Apply full P & K + 50% N at planting; top-dress remaining 50% N at 25-30 DAS immediately before earthing up.",
        "irrigation": "6-7 light irrigations at 8-12 day intervals (water only up to 2/3 ridge height, never submerge ridges). Stop irrigation 10-12 days before harvesting for good skin curing.",
        "disease_pest": "Late Blight (deadly in foggy/cloudy weather): Preventive Mancozeb @ 2.5 g/L; curative Cymoxanil+Mancozeb @ 2 g/L. Early Blight: Chlorothalonil @ 2 g/L. Aphids/Whiteflies: Thiamethoxam @ 0.3 g/L.",
        "weed": "Apply Metribuzin 70% WP @ 200 g/acre pre-emergence (within 3-4 days of planting) or earthing up at 25 DAS.",
        "harvest_price": "Dehaulm (cut tops) 10 days before digging so tuber skin firms up. Yield: 250-350 Qtl/ha. Typical price: ₹1,000 - ₹2,200/quintal.",
        "demand_key": "Potato",
    },
    "Onion": {
        "hi": "प्याज",
        "varieties": "Bhima Shakti, Bhima Super, Bhima Kiran, N-53 (Kharif), Agrifound Light Red",
        "sowing": "Transplant 6-7 week old healthy seedlings (pencil thickness) at 15x10 cm on raised beds/flat beds. Kharif: July-Aug; Late Kharif: Oct; Rabi: Dec-Jan. Seed rate: 3-4 kg/acre.",
        "fertilizer": "NPK 100:50:50 kg/ha + Elemental Sulphur @ 25-30 kg/ha (essential for pungency, size & storage life). Stop Nitrogen after 45 DAT to avoid thick-neck bulbs and rotting.",
        "irrigation": "Shallow root crop: irrigate every 7-10 days via drip or micro-sprinkler. Stop irrigation 12-15 days before harvesting when 50% tops fall over naturally (neck fall).",
        "disease_pest": "Purple Blotch & Stemphylium Blight: Spray Mancozeb @ 2.5 g/L or Tebuconazole @ 1 ml/L with sticker. Onion Thrips: Blue sticky traps + Fipronil 5% SC @ 1.5 ml/L or Neem oil 3 ml/L.",
        "weed": "Apply Oxyfluorfen 23.5% EC pre-transplant or Pendimethalin @ 1 L/acre followed by one weeding at 30 DAT.",
        "harvest_price": "Shade-cure harvested bulbs with tops intact for 7-10 days before cutting necks (2-3 cm above bulb). Yield: 220-320 Qtl/ha. Mandi range: ₹1,400 - ₹3,200/quintal.",
        "demand_key": "Onion",
    },
    "Cotton": {
        "hi": "कपास",
        "varieties": "Bollgard-II (BG-II) regional hybrids, RCH-650, NCS-855, HD-432 (Desi)",
        "sowing": "Sow April-May (North India) or June-July (Central/South India with monsoon). Seed rate: 1.5-2 packets/acre (450 g/packet) at 90x60 cm or 105x45 cm spacing.",
        "fertilizer": "NPK 120:60:60 kg/ha (irrigated). Basal: full P & K + 25-50% N; splits at square formation (40 DAS) and flowering (65 DAS). Spray 2% DAP + 1% Magnesium Sulphate at boll formation to stop leaf reddening.",
        "irrigation": "Avoid waterlogging during early stages. Critical stages: square formation, flowering, and boll development (3-5 irrigations depending on rainfall).",
        "disease_pest": "Pink Bollworm: Install pheromone traps @ 5/acre; spray Emamectin Benzoate @ 0.4 g/L or Profenofos @ 2 ml/L when threshold crossed. Whitefly/Jassids: Yellow sticky traps + Neem oil 3 ml/L or Flonicamid @ 0.3 g/L. Leaf Curl Virus: Control whitefly early.",
        "weed": "Pendimethalin @ 1 L/acre pre-emergence + 2 inter-row bullock/tractor hoeings at 25 and 45 DAS.",
        "harvest_price": "Pick clean dry open bolls in morning hours; store away from moisture. Yield: 22-30 Qtl/ha. Mandi/MSP range: ₹6,600 - ₹7,800/quintal.",
        "demand_key": "Cotton",
    },
    "Maize": {
        "hi": "मक्का",
        "varieties": "DHM-117, PMH-1, HQPM-1 (Quality Protein), Vivek Maize Hybrid-45, Sweet Corn Sugar-75",
        "sowing": "Kharif: June-July; Rabi: Oct-Nov; Spring: Feb. Seed rate: 8 kg/acre at 60x20 cm spacing on ridges to prevent waterlogging.",
        "fertilizer": "NPK 120:60:40 kg/ha + Zinc Sulphate @ 10 kg/acre basal. Apply Nitrogen in 3 splits: 1/3 basal, 1/3 at knee-high (25-30 DAS), and 1/3 at tasseling (45-50 DAS).",
        "irrigation": "Sensitive to both drought and standing water. Critical irrigations: knee-high, tasseling, silking, and milky grain-filling stages.",
        "disease_pest": "Fall Armyworm: Apply sand+lime (9:1) in whorls at early stage, or spray Emamectin Benzoate 5% SG @ 0.4 g/L or Spinetoram @ 0.5 ml/L into whorl. Northern Leaf Blight / Rust: Mancozeb @ 2.5 g/L.",
        "weed": "Atrazine 50% WP @ 400-500 g/acre within 2 days of sowing on moist soil, or Tembotrione post-emergence at 15-20 DAS.",
        "harvest_price": "Harvest when cob husks turn yellow-dry and grain forms black layer at base. Yield: 45-60 Qtl/ha. Mandi/MSP range: ₹2,100 - ₹2,800/quintal.",
        "demand_key": "Maize",
    },
    "Sugarcane": {
        "hi": "गन्ना",
        "varieties": "Co-0238, Co-15023, CoLk-14201 (North), Co-86032 (South/West)",
        "sowing": "Autumn (Oct) or Spring (Feb-Mar). Paired-row / 4-ft trench planting using 25,000-30,000 two-budded setts/ha treated with Carbendazim @ 1 g/L. Practice trash mulching in inter-rows.",
        "fertilizer": "NPK 150-200:60:60 kg/ha + 10 tons/acre FYM/pressmud. Split Nitrogen in 3 doses within 90-120 days after planting (finish N before monsoon onset). Spray Ferrous/Zinc if chlorosis appears in ratoon.",
        "irrigation": "Every 10-12 days during pre-monsoon summer months (critical formative/tillering phase). Drip + fertigation boosts yield by 25-30% and cuts water 45%.",
        "disease_pest": "Red Rot: Use disease-free seed setts, rogue out infected clumps, drain waterlogged patches, drench Trichoderma. Top/Early Shoot Borer: Chlorantraniliprole 0.4% GR @ 7.5 kg/acre or Trichogramma egg cards.",
        "weed": "Atrazine @ 800 g/acre pre-emergence + trash mulching suppresses 80% weeds.",
        "harvest_price": "Harvest at full brix maturity (18%+ sucrose, 10-12 months). Yield: 800-1,000 Qtl/ha. SAP/FRP rate: ₹340 - ₹390/quintal.",
        "demand_key": "Wheat",
    },
    "Mustard": {
        "hi": "सरसों",
        "varieties": "Pusa Bold, Giriraj (DRMRIJ-31), RH-749, Pusa Mustard-30 (low erucic), Pioneer 45S46",
        "sowing": "Rabi sowing: Oct 1 - Oct 25. Seed rate: 1.5-2 kg/acre at 30x10-15 cm spacing. Thin excess seedlings at 15-20 DAS to maintain healthy spacing.",
        "fertilizer": "NPK 80:40:40 kg/ha + 40 kg/ha Sulphur (apply Phosphorus via SSP instead of DAP to supply Sulphur, increasing oil content by 3-4%). Give 50% N at sowing and 50% N after 1st irrigation.",
        "irrigation": "Low water need: 2 critical irrigations at 1) Branching/Pre-flowering (30-35 DAS) and 2) Pod-filling (60-65 DAS).",
        "disease_pest": "Mustard Aphid (Chepa/Mahu): If >20 aphids/plant on central twig, spray Imidacloprid 17.8% SL @ 0.4 ml/L or Thiamethoxam @ 0.3 g/L (organic: Neem oil). White Rust / Alternaria Blight: Metalaxyl+Mancozeb @ 2 g/L.",
        "weed": "Pendimethalin @ 1 L/acre pre-emergence within 48 hours of sowing.",
        "harvest_price": "Harvest when 75-80% pods turn yellow to prevent shattering. Yield: 18-26 Qtl/ha. MSP/Mandi range: ₹5,400 - ₹6,000/quintal.",
        "demand_key": "Mustard",
    },
    "Soybean": {
        "hi": "सोयाबीन",
        "varieties": "JS-9560 (early 85 days), JS-20-34, JS-335, NRC-138, MACS-1407",
        "sowing": "Kharif sowing: June 20 - July 10 after 75-100 mm monsoon rain. Seed rate: 25-30 kg/acre on Broad Bed Furrow (BBF) to prevent waterlogging. Inoculate seed with Bradyrhizobium japonicum + Trichoderma.",
        "fertilizer": "Legume crop needing low starter N: NPK 20:60:40 kg/ha + 20 kg Sulphur/ha all as basal dose at sowing.",
        "irrigation": "Mainly rainfed Kharif crop; provide protective irrigation if dry spell hits during flowering or pod-filling stage.",
        "disease_pest": "Girdle Beetle & Semilooper: Spray Chlorantraniliprole 18.5% SC @ 0.3 ml/L or Profenofos @ 2 ml/L. Soybean Rust / Rhizoctonia Aerial Blight: Tebuconazole or Hexaconazole @ 1 ml/L. Yellow Mosaic Virus: Control whitefly early.",
        "weed": "Imazethapyr 10% SL @ 400 ml/acre at 15-20 DAS controls both grassy and broadleaf weeds effectively.",
        "harvest_price": "Harvest promptly when 95% pods turn golden brown and dry to <12% moisture. Yield: 18-25 Qtl/ha. Mandi/MSP range: ₹4,600 - ₹5,100/quintal.",
        "demand_key": "Soybean",
    },
    "Chickpea": {
        "hi": "चना",
        "varieties": "JG-11, JG-14, JAKI-9218, Vishal (Desi), KAK-2 / Dollar Chana (Kabuli)",
        "sowing": "Rabi sowing: Oct 15 - Nov 15. Seed rate: 25-30 kg/acre (Desi) or 40 kg/acre (Kabuli). Treat seed with Trichoderma viride @ 5 g/kg + Rhizobium. Perform apical nipping at 30-35 DAS for higher branching.",
        "fertilizer": "NPK 20:40:20 kg/ha + 20 kg Sulphur/ha applied 100% basal at sowing. Foliar spray of 2% Urea or 19:19:19 at pre-flowering boosts pod retention.",
        "irrigation": "Very low water requirement: 1 protective irrigation at pre-flowering (40-45 DAS) or pod-development if soil cracks; never irrigate at peak flowering.",
        "disease_pest": "Fusarium Wilt: Seed treatment with Trichoderma + crop rotation. Gram Pod Borer (Helicoverpa): Install pheromone traps (5/acre) + T-shaped bird perches (10/acre) + spray Emamectin Benzoate @ 0.4 g/L or HaNPV.",
        "weed": "Pendimethalin @ 1 L/acre pre-emergence + 1 hand hoeing at 25-30 DAS.",
        "harvest_price": "Harvest when leaves turn reddish-brown and fall. Yield: 16-22 Qtl/ha. Mandi/MSP range: ₹5,400 - ₹6,400/quintal (Kabuli up to ₹9,000+).",
        "demand_key": "Chickpea (Chana)",
    },
    "Groundnut": {
        "hi": "मूंगफली",
        "varieties": "Kadiri-6 (K-6), GJG-22, TG-37A, TAG-24, G-20",
        "sowing": "Kharif: June-July; Summer/Rabi: Jan-Feb. Seed rate: 45-50 kg kernels/acre at 30x10 cm in well-drained sandy loam. Treat kernels with Carbendazim/Trichoderma + Rhizobium.",
        "fertilizer": "NPK 20:40:40 kg/ha basal + critical Gypsum application @ 400 kg/ha (160 kg/acre) at pegging stage (40-45 DAS) along root zone for calcium & sulphur pod filling.",
        "irrigation": "Critical stages: flowering, pegging, and pod-formation (never allow water stress at pegging, and avoid heavy irrigation near harvest).",
        "disease_pest": "Tikka Leaf Spot: Mancozeb @ 2.5 g/L or Tebuconazole @ 1 ml/L. White Grub (damages roots): Soil drench Imidacloprid or Chlorpyrifos. Leaf Miner / Spodoptera: Neem oil or Chlorantraniliprole.",
        "weed": "Pendimethalin pre-emergence + 1 interculture before pegging (do not disturb soil after 40 DAS once pegs enter ground).",
        "harvest_price": "Harvest when inner pod shell shows dark brown markings. Dry pods to 8-9% moisture. Yield: 22-32 Qtl/ha. Mandi range: ₹6,300 - ₹7,200/quintal.",
        "demand_key": "Soybean",
    },
    "Chilli": {
        "hi": "मिर्च",
        "varieties": "Guntur Teja (S-17), Byadgi, Pusa Jwala, Arka Harita, Kashi Anmol",
        "sowing": "Transplant 30-35 day seedlings grown under 40-mesh net at 60x45 cm. Seed rate: 250-300 g/acre.",
        "fertilizer": "NPK 120:60:60 kg/ha + 10 tons FYM/acre. Split N in 3 doses (basal, 30 DAT, 60 DAT). Spray Calcium + Boron during flowering to boost fruit set.",
        "irrigation": "Drip irrigation every 3-4 days in summer; avoid waterlogging (causes Phytophthora root rot).",
        "disease_pest": "Chilli Leaf Curl (Murda): Upward curl = Thrips; downward curl = Mites. Yellow & blue sticky traps (15/acre); spray Spinosad 0.3 ml/L for thrips, Wettable Sulphur 2.5 g/L or Spiromesifen 1 ml/L for mites. Anthracnose/Die-back: Azoxystrobin 1 ml/L.",
        "weed": "Black-silver plastic mulch or Pendimethalin pre-transplant.",
        "harvest_price": "Green chillies picked every 7-10 days; red chillies sun-dried to 10% moisture. Dry chilli yield: 25-40 Qtl/ha; Mandi rate: ₹14,000 - ₹22,000/quintal (dry).",
        "demand_key": "Tomato",
    },
    "Banana": {
        "hi": "केला",
        "varieties": "Grand Naine (G-9 tissue culture), Robusta, Nendran, Yelakki",
        "sowing": "Plant disease-free tissue-cultured plants at 1.8x1.8 m or 1.5x1.5 m (1,200-1,400 plants/acre) in well-drained deep loam. Provide bamboo propping once bunches emerge.",
        "fertilizer": "Heavy feeder: 200 g N : 60 g P2O5 : 300 g K2O per plant per cycle (delivered via drip fertigation over 8 months) + 10 kg FYM/pit + Micronutrient Banana Special spray.",
        "irrigation": "Requires consistent moisture without stagnation: 15-20 L/plant/day via drip in winter, 25-30 L/plant/day in summer.",
        "disease_pest": "Sigatoka Leaf Spot: Remove severely infected lower leaves and spray Propiconazole 1 ml/L or Azoxystrobin. Panama Wilt: Use tissue culture plants + Trichoderma pit drenching. Pseudostem Weevil: Chlorpyrifos swabbing.",
        "weed": "Cover cropping with cowpea or banana leaf mulching.",
        "harvest_price": "Ready 11-12 months after planting when fingers fill out and angularity disappears. Yield: 500-700 Qtl/ha. Mandi range: ₹1,600 - ₹3,800/quintal.",
        "demand_key": "Tomato",
    },
    "Mango": {
        "hi": "आम",
        "varieties": "Dasheri, Langra, Chausa, Alphonso (Hapus), Kesar, Banganapalli, Amrapali",
        "sowing": "Orchard planting in July-Aug at 10x10 m (or 2.5x2.5 m high density for Amrapali) in 1x1x1 m pits filled with FYM + soil + Neem cake.",
        "fertilizer": "Full bearing tree (10+ years): 1 kg N : 500 g P : 1 kg K + 50 kg FYM per tree/year in circular trench 1.5 m from trunk after harvest. Spray 1% KNO3 + Boron 0.1% at flowering.",
        "irrigation": "Withhold irrigation Oct-Nov to induce flowering; irrigate every 10-15 days from fruit-set (pea stage) to marble stage to stop fruit drop.",
        "disease_pest": "Mango Hopper & Powdery Mildew (most critical during flowering): Spray Imidacloprid 0.3 ml/L + Wettable Sulphur 2 g/L before panicle opening & post fruit-set (avoid spraying during full bloom to protect bees). Fruit Fly: Methyl eugenol traps @ 6/acre.",
        "weed": "Shallow ploughing/tillage after monsoon and basin mulching.",
        "harvest_price": "Harvest mature fruits with 1 cm stalk intact using mango harvester (never drop on ground). Yield: 80-150 Qtl/ha.",
        "demand_key": "Mango",
    },
    "Apple": {
        "hi": "सेब",
        "varieties": "Royal Delicious, Red Chief, Gale Gala, Jeromine, Super Chief, Anna/HRMN-99 (low-chill)",
        "sowing": "Plant grafted saplings Dec-Feb during dormancy in pits at 4x4 m (standard) or 3x1.5 m (high density M9 rootstock). Ensure 25-30% pollinizer varieties (Golden Delicious / Granny Smith).",
        "fertilizer": "Mature tree: 700 g N : 350 g P : 700 g K + 60-80 kg FYM/tree/year. Give 50% N + full P&K 3 weeks before bud-break; remaining N after fruit-set. Foliar Boron + Calcium Chloride sprays stop bitter pit.",
        "irrigation": "Drip irrigation critical during April-June fruit development and dry spells; mulch tree basins with dry grass.",
        "disease_pest": "Apple Scab: Follow spray schedule — Dodine/Captan at green-tip, Mancozeb at pink-bud, Carbendazim/Difenoconazole at petal fall. Woolly Aphid & San Jose Scale: Horticultural Mineral Oil (2%) during late dormancy.",
        "weed": "Clean tree basins manually and mulch with orchard grass.",
        "harvest_price": "Harvest when background green shifts to cream/yellow and seeds turn brown. Store at 0-2°C CA storage. Mandi range: ₹5,000 - ₹11,000/quintal.",
        "demand_key": "Wheat",
    },
    "Bajra": {
        "hi": "बाजरा",
        "varieties": "HHB-67 Improved, Pusa Composite 443, Proagro 9444, Dhanashakti",
        "sowing": "Kharif rainfed sowing: June-July. Seed rate: 1.5-2 kg/acre at 45x12 cm spacing; ideal for arid sandy soils.",
        "fertilizer": "NPK 60:30:20 kg/ha (apply 50% N + full P&K basal, 50% N at 25-30 DAS if soil has moisture) + Azospirillum seed treatment.",
        "irrigation": "Drought-hardy; 1-2 protective irrigations at flowering and grain-filling double yield during prolonged dry spells.",
        "disease_pest": "Downy Mildew (Green Ear): Treat seed with Metalaxyl (Apron 35 SD) @ 6 g/kg. Ergot: Rogue infected panicles & spray Ziram/Mancozeb.",
        "weed": "Atrazine @ 200 g/acre pre-emergence + 1 interculture at 20-25 DAS.",
        "harvest_price": "Harvest when earheads dry and grain is hard. Yield: 25-35 Qtl/ha. MSP/Mandi range: ₹2,350 - ₹2,650/quintal.",
        "demand_key": "Maize",
    },
    "Cumin": {
        "hi": "जीरा",
        "varieties": "GC-4 (wilt resistant), RZ-209, RZ-19",
        "sowing": "Rabi sowing: Nov 1 - Nov 25 in well-drained sandy loam. Seed rate: 5-6 kg/acre. Treat seed strictly with Trichoderma viride @ 10 g/kg.",
        "fertilizer": "Low fertilizer crop: NPK 30:15:15 kg/ha + 15 kg Sulphur. Apply half N at sowing and half at 30 DAS with light irrigation.",
        "irrigation": "Light sprinkler irrigation only (avoid flooding/waterlogging). Give 4-5 very light irrigations; stop at seed ripening.",
        "disease_pest": "Fusarium Wilt: Trichoderma seed + soil treatment + strict crop rotation. Alternaria Blight (deadly in cloudy/humid weather): Spray Mancozeb 2.5 g/L or Azoxystrobin 1 ml/L. Aphids: Thiamethoxam 0.3 g/L.",
        "weed": "Pendimethalin @ 800 ml/acre pre-emergence within 2 days of sowing.",
        "harvest_price": "Pull plants early morning when 80% umbels turn brown. Yield: 6-9 Qtl/ha. Mandi range: ₹22,000 - ₹32,000/quintal.",
        "demand_key": "Mustard",
    },
    "Pigeon Pea": {
        "hi": "अरहर / तुअर",
        "varieties": "Pusa-992 (early), ICPL-87119 (Asha), BSMR-736, Maruti",
        "sowing": "Kharif: June-July at 60-90x20 cm spacing. Seed rate: 5-6 kg/acre. Treat with Rhizobium + Trichoderma.",
        "fertilizer": "NPK 20:50:20 kg/ha + 20 kg Sulphur/ha all basal.",
        "irrigation": "Deep taproot tolerates drought; 1 irrigation at pod-filling prevents flower/pod drop in dry winters.",
        "disease_pest": "Pod Borer (Helicoverpa) & Pod Fly: Spray Emamectin Benzoate @ 0.4 g/L or Indoxacarb @ 1 ml/L at 50% flowering & podding. Sterility Mosaic / Wilt: Use resistant varieties + Dicofol for mites.",
        "weed": "Pendimethalin pre-emergence + 2 intercultures at 25 and 50 DAS.",
        "harvest_price": "Yield: 15-22 Qtl/ha. Mandi/MSP range: ₹7,000 - ₹9,500/quintal.",
        "demand_key": "Chickpea (Chana)",
    },
    "Moong": {
        "hi": "मूंग",
        "varieties": "Virat (IPM 205-7, 55-day summer crop), SML-668, Pusa Vishal, Shikha",
        "sowing": "Summer (after Wheat): March-April; Kharif: July. Seed rate: 8-10 kg/acre at 30x10 cm; treat with Rhizobium + PSB.",
        "fertilizer": "NPK 15:40:20 kg/ha basal + 2% DAP/Urea foliar spray at flowering.",
        "irrigation": "Summer crop needs 3-4 light irrigations at 12-15 day intervals; stop when 70% pods mature.",
        "disease_pest": "Yellow Mosaic Virus: Plant resistant Virat/SML-668 & control whitefly with Thiamethoxam 0.3 g/L. Pod Borer: Emamectin Benzoate 0.4 g/L.",
        "weed": "Pendimethalin pre-emergence or Imazethapyr @ 250 ml/acre at 15-20 DAS.",
        "harvest_price": "Ready in 60-65 days! Yield: 10-14 Qtl/ha. MSP/Mandi range: ₹7,800 - ₹8,800/quintal.",
        "demand_key": "Chickpea (Chana)",
    },
    "Turmeric": {
        "hi": "हल्दी",
        "varieties": "Lakadong (high curcumin >7%), Salem, Prathibha, Rajendra Sonia",
        "sowing": "May-June on raised beds (15 cm high) using 8-10 Qtl/acre healthy mother/finger rhizomes treated with Mancozeb + Streptocycline for 30 mins. Mulch heavily with paddy straw.",
        "fertilizer": "NPK 60:50:120 kg/ha + 10 tons FYM/acre. Split N & K at planting, 45, 90, and 120 DAP along with earthing up.",
        "irrigation": "Keep soil moist (never waterlogged); drip or weekly irrigation during dry months.",
        "disease_pest": "Rhizome Rot (Pythium): Ensure raised bed drainage + drench Metalaxyl+Mancozeb @ 2.5 g/L or Trichoderma. Shoot Borer: Neem oil or Chlorantraniliprole.",
        "weed": "Heavy straw mulching + 2 hand weedings at 45 and 90 days.",
        "harvest_price": "Harvest at 7-9 months when leaves dry completely. Yield (dry cured): 45-60 Qtl/ha. Mandi range: ₹11,000 - ₹18,000/quintal.",
        "demand_key": "Onion",
    },
    "Garlic": {
        "hi": "लहसुन",
        "varieties": "Yamuna Safed-3 (G-282), Agrifound Parvati, Bhima Purple, Ooty-1",
        "sowing": "Rabi planting: Oct-Nov. Seed rate: 200-250 kg cloves/acre at 15x10 cm.",
        "fertilizer": "NPK 100:50:50 kg/ha + Sulphur 25 kg/ha + 10 tons FYM/acre. Avoid excess nitrogen after 50 DAS.",
        "irrigation": "Light irrigation every 8-10 days; stop 15 days before harvest.",
        "disease_pest": "Purple Blotch: Mancozeb 2.5 g/L. Thrips: Fipronil 1.5 ml/L + blue sticky traps.",
        "weed": "Pendimethalin pre-emergence + 1 weeding at 30 DAS.",
        "harvest_price": "Harvest when tops dry & fall; shade cure 7 days. Yield: 100-140 Qtl/ha. Mandi range: ₹6,000 - ₹15,000/quintal.",
        "demand_key": "Onion",
    },
    "Brinjal": {
        "hi": "बैंगन",
        "varieties": "Pusa Purple Long, Pusa Kranti, Arka Navneet, Kashi Taru",
        "sowing": "Transplant 30-day seedlings at 75x60 cm. Seed rate: 150-200 g/acre.",
        "fertilizer": "NPK 100:60:50 kg/ha + 10 tons FYM/acre; split N at 25 and 50 DAT.",
        "irrigation": "Every 5-7 days in summer, 10 days in winter; drip recommended.",
        "disease_pest": "Shoot & Fruit Borer: Prune wilted shoot tips weekly, install pheromone traps (8/acre), spray Chlorantraniliprole @ 0.3 ml/L or Neem oil. Phomopsis Blight / Bacterial Wilt: Grafted brinjal or Trichoderma drench.",
        "weed": "Mulching or Pendimethalin pre-transplant.",
        "harvest_price": "Harvest tender glossy fruits every 4-5 days. Yield: 300-450 Qtl/ha.",
        "demand_key": "Tomato",
    },
    "Okra": {
        "hi": "भिंडी",
        "varieties": "Arka Anamika, Parbhani Kranti, Kashi Kranti, Pusa A-4 (YVMV tolerant)",
        "sowing": "Summer: Feb-Mar; Kharif: June-July. Seed rate: 4-5 kg/acre (summer) or 3-4 kg/acre (Kharif) at 45x20 cm.",
        "fertilizer": "NPK 80:50:50 kg/ha; 50% N + full P&K basal, 50% N at 30 DAS.",
        "irrigation": "Every 5-6 days during summer fruiting.",
        "disease_pest": "Yellow Vein Mosaic Virus (YVMV): Grow resistant varieties + Imidacloprid 0.4 ml/L for whitefly. Fruit Borer: Spinosad 0.3 ml/L. Powdery Mildew: Wettable Sulphur 2.5 g/L.",
        "weed": "Pendimethalin pre-emergence + 1 weeding at 25 DAS.",
        "harvest_price": "Pick tender pods every 2-3 days before fiber sets. Yield: 100-140 Qtl/ha.",
        "demand_key": "Tomato",
    },
}

STATE_CROP_RECOMMENDATIONS = {
    "punjab": ("Trans-Gangetic Alluvial Plains", "Alluvial Deep Loam (pH 7.3 - 7.9)", "Rabi: Sharbati Wheat (HD-3226), Mustard (Giriraj), Potato Seed | Kharif: Basmati Paddy (PB-1121), Maize, Cotton (Bathinda belt)"),
    "haryana": ("Trans-Gangetic Plains", "Alluvial Loam & Semi-Arid Silt (pH 7.4 - 8.1)", "Rabi: Wheat (DBW-187), Mustard (RH-749), Chickpea | Kharif: Basmati Paddy (Karnal), Bt Cotton (Hisar), Bajra"),
    "uttar pradesh": ("Upper & Middle Gangetic Alluvial Plains", "Deep Alluvial Loam (pH 7.2 - 7.8)", "Rabi: Sharbati Wheat, Potato (Kufri Pukhraj), Mustard, Tomato | Annual/Kharif: Sugarcane (Co-0238), Basmati Paddy, Summer Moong"),
    "rajasthan": ("Western Arid & Semi-Arid Zone", "Sandy Loam & Aridisols (pH 7.5 - 8.4)", "Rabi: Cumin (Jeera), Mustard (Giriraj), Coriander, Fenugreek, Chickpea | Kharif: Pearl Millet (Bajra), Cluster Bean (Guar), Groundnut"),
    "gujarat": ("Western Plain & Saurashtra Zone", "Black Clay & Alluvial Sandy Loam (pH 7.2 - 8.2)", "Kharif: Bt Cotton, Groundnut (GJG-22), Sesame | Rabi: Cumin (Jeera), Wheat, Onion, Potato (Banaskantha), Banana (Anand/Bharuch)"),
    "maharashtra": ("Deccan Black Cotton Plateau & Western Ghats", "Deep Black Clay / Vertisol (pH 7.4 - 8.3)", "Kharif: Cotton, Soybean, Pigeon Pea (Tur), Sugarcane | Rabi: Onion (Nashik/Pune), Chickpea, Rabi Sorghum, Grapes & Pomegranate"),
    "madhya pradesh": ("Malwa Plateau & Vindhya Basin", "Medium-Deep Black Soil (pH 7.2 - 8.0)", "Kharif: Soybean (JS-9560), Maize, Paddy | Rabi: Sharbati Wheat (MP Gold), Chickpea (Chana), Garlic & Onion (Malwa)"),
    "karnataka": ("Southern Dry & Transition Plateau", "Red Sandy Loam & Black Transition Soil (pH 6.0 - 7.6)", "Finger Millet (Ragi), Maize, Groundnut, Red Gram (Tur), Sugarcane, Coffee & Black Pepper (Malnad/Coorg)"),
    "tamil nadu": ("Cauvery Delta & Southern Agro Zone", "Red Loam & Coastal Alluvium (pH 6.2 - 7.5)", "Paddy (Samba/Kuruvai), Banana, Coconut, Turmeric (Erode), Groundnut, Sugarcane, Tomato"),
    "andhra pradesh": ("Krishna-Godavari Coastal & Rayalaseema", "Coastal Alluvial & Red/Black Loam (pH 6.4 - 7.8)", "Paddy, Chilli (Guntur Teja), Cotton, Groundnut (Anantapur), Mango, Tobacco"),
    "telangana": ("Southern & Central Deccan Plateau", "Red Sandy Loam & Black Regur (pH 6.5 - 7.9)", "Paddy, Bt Cotton, Maize, Turmeric (Nizamabad), Red Chilli, Red Gram"),
    "west bengal": ("Lower Gangetic Deltaic Plains", "Deep Deltaic Alluvium (pH 5.8 - 6.8)", "Aman/Boro Rice, Potato (Hooghly/Burdwan), Jute, Mustard, Vegetables, Tea (Darjeeling/Dooars)"),
    "bihar": ("Middle Gangetic Alluvial Plain", "Alluvial Silt & Loam (pH 6.6 - 7.6)", "Paddy, Wheat, Rabi Maize (world-record yields), Shahi Litchi (Muzaffarpur), Makhana, Potato"),
    "kerala": ("West Coast Humid & High-Range Zone", "Acidic Laterite & Forest Loam (pH 5.2 - 6.4)", "Coconut, Black Pepper, Natural Rubber, Cardamom, Coffee (Wayanad), Nendran Banana, Ginger"),
    "jammu & kashmir": ("Western Himalayan Temperate Zone", "Mountain Loam & Karewa Soil (pH 6.0 - 7.0)", "Apple (Royal Delicious), Walnut, Saffron (Pampore), RS Pura Basmati Rice, Maize"),
    "himachal pradesh": ("Mid-Himalayan Temperate Zone", "Mountain Gravelly Loam (pH 5.8 - 6.8)", "Apple, Off-season Vegetables (Pea, Tomato, Cabbage), Seed Potato, Ginger"),
    "uttarakhand": ("Sub-Himalayan Tarai & Hills", "Tarai Alluvial & Hill Loam (pH 6.2 - 7.2)", "Dehraduni Basmati Rice, Sugarcane, Wheat, Litchi, Millets (Mandua/Jhangora)"),
    "assam": ("Brahmaputra Valley Humid Zone", "Alluvial Acidic Silt (pH 5.0 - 6.2)", "Sali/Ahu Rice, Assam Tea, Jute, Mustard, Ginger, Joha Aromatic Rice"),
    "odisha": ("East Coast & Undulating Plateau", "Red Laterite & Coastal Alluvium (pH 5.5 - 6.8)", "Paddy, Pulses (Green/Black Gram), Groundnut, Turmeric (Kandhamal), Vegetables"),
    "chhattisgarh": ("Chhattisgarh Plains (Rice Bowl)", "Red-Yellow Clay Loam (Matasi/Dorsa)", "Paddy, Chickpea, Soybean, Maize, Lac & Forest Produce"),
    "jharkhand": ("Chotanagpur Eastern Plateau", "Red & Lateritic Soil (pH 5.5 - 6.5)", "Paddy, Off-season Tomato/Pea/Cauliflower, Pigeon Pea, Maize"),
}


class RAGAssistantService:
    def __init__(self):
        self.documents: List[Dict[str, Any]] = []
        self.vectorizer = None
        self.doc_vectors = None
        self._tfidf_ready = False
        self._load_documents()

    def _load_documents(self):
        curr_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        json_path = os.path.join(curr_dir, "data", "agricultural_knowledge.json")
        if os.path.exists(json_path):
            try:
                with open(json_path, "r", encoding="utf-8") as f:
                    self.documents = json.load(f)
            except Exception as e:
                print(f"Error loading agricultural knowledge JSON: {e}")
                self.documents = []

    def _ensure_tfidf(self):
        if self._tfidf_ready or not self.documents:
            return
        self._tfidf_ready = True
        corpus = [
            f"{doc.get('title', '')}. {doc.get('category', '')}. {' '.join(doc.get('keywords', []))}. {doc.get('content', '')}"
            for doc in self.documents
        ]
        if corpus:
            try:
                from sklearn.feature_extraction.text import TfidfVectorizer

                self.vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), lowercase=True)
                self.doc_vectors = self.vectorizer.fit_transform(corpus)
            except Exception as e:
                print(f"Error fitting TF-IDF: {e}")

    def _is_hindi(self, text: str) -> bool:
        return bool(re.search(r"[\u0900-\u097F]", text or ""))

    def _is_hinglish(self, text: str) -> bool:
        hinglish_markers = [
            "kaise", "kya", "kaunsi", "kaun sa", "fasal", "khaad", "khad", "kitna", "kitni",
            "kab", "batao", "chahiye", "lagaye", "ugaye", "kheti", "mausam", "barish",
            "bhav", "mandi", "bimari", "keeda", "keede", "dawai", "pani", "sinchai", "mitti",
        ]
        q = f" {text.lower()} "
        return sum(1 for m in hinglish_markers if f" {m} " in q) >= 1

    def _has_term(self, text_lower: str, term: str) -> bool:
        if any(ord(ch) > 127 for ch in term):
            return term in text_lower
        pattern = r"\b" + re.escape(term) + r"\b"
        return bool(re.search(pattern, text_lower))

    def _detect_crops(self, text: str) -> List[str]:
        q_lower = (text or "").lower()
        found: List[str] = []
        for canonical, aliases in CROP_ALIASES.items():
            for alias in aliases:
                if self._has_term(q_lower, alias):
                    if canonical not in found:
                        found.append(canonical)
                    break
        return found

    def _detect_location(self, text: str, default_loc: Optional[str], default_lat: Optional[float], default_lon: Optional[float]) -> Tuple[str, float, float]:
        q_lower = (text or "").lower()
        for key, (label, lat, lon) in INDIAN_LOCATIONS.items():
            if self._has_term(q_lower, key):
                return label, lat, lon
        loc_name = default_loc or "Meerut, Uttar Pradesh"
        lat = default_lat if default_lat is not None else 28.9845
        lon = default_lon if default_lon is not None else 77.7064
        # Match default_loc coordinates if lat/lon weren't provided
        if default_lat is None or default_lon is None:
            for key, (_, k_lat, k_lon) in INDIAN_LOCATIONS.items():
                if key in loc_name.lower():
                    lat, lon = k_lat, k_lon
                    break
        return loc_name, float(lat), float(lon)

    def _extract_farmer_name(self, farmer_context: Optional[str]) -> str:
        if farmer_context and "Farmer:" in farmer_context:
            try:
                name = farmer_context.split("Farmer:")[1].split(".")[0].strip()
                if name:
                    return name.split("(")[0].strip()
            except Exception:
                pass
        return "Farmer"

    def _score_intents(self, q_lower: str) -> Dict[str, int]:
        intent_terms: Dict[str, List[str]] = {
            "weather": [
                "weather", "rain", "rainfall", "forecast", "temperature", "humidity", "wind",
                "storm", "frost", "heatwave", "hailstorm", "climate", "mausam", "barish", "barkha",
                "pala", "thand", "garmi", "मौसम", "बारिश", "वर्षा", "तापमान", "पाला", "ओलावृष्टि"
            ],
            "market_price": [
                "price", "prices", "rate", "rates", "mandi", "msp", "market", "sell", "forecast",
                "demand", "profit", "income", "earning", "bhav", "kimat", "daam", "bikri",
                "भाव", "मंडी", "कीमत", "दाम", "मुनाफा", "कमाई", "बिक्री"
            ],
            "disease_pest": [
                "disease", "diseases", "blight", "rust", "rot", "wilt", "curl", "mildew", "blast",
                "spot", "spots", "scab", "yellowing", "yellow", "chlorosis", "pest", "pests",
                "insect", "insects", "aphid", "aphids", "whitefly", "borer", "thrips", "bollworm",
                "mite", "mites", "armyworm", "caterpillar", "fungus", "fungal", "virus", "bacterial",
                "remedy", "cure", "treat", "treatment", "control", "medicine", "fungicide",
                "pesticide", "insecticide", "rog", "bimari", "keet", "keeda", "keede", "jhulsa",
                "dawai", "dava", "रोग", "बीमारी", "कीट", "कीड़ा", "झुलसा", "रतुआ", "सड़न", "धब्बे", "पीलापन", "दवा", "इलाज", "उपचार"
            ],
            "fertilizer": [
                "fertilizer", "fertiliser", "fertilizers", "npk", "urea", "dap", "mop", "potash",
                "zinc", "boron", "sulphur", "sulfur", "nitrogen", "phosphorus", "potassium",
                "micronutrient", "nutrient", "nutrients", "fertigation", "manure", "dosage", "dose",
                "khaad", "khad", "urvarak", "poshak", "खाद", "उर्वरक", "यूरिया", "डीएपी", "पोटाश", "पोषक", "जिंक"
            ],
            "irrigation": [
                "irrigation", "irrigate", "watering", "water", "drip", "sprinkler", "moisture",
                "canal", "tubewell", "sinchai", "pani", "सिंचाई", "पानी", "टपक"
            ],
            "sowing_cultivation": [
                "grow", "cultivate", "cultivation", "sow", "sowing", "plant", "planting", "seed",
                "seeds", "seed rate", "spacing", "variety", "varieties", "season", "kharif", "rabi",
                "zaid", "guide", "how to", "ugaye", "kheti", "buwai", "beej", "kisam", "kism",
                "खेती", "बुवाई", "बीज", "किस्म", "कैसे उगाएं", "कैसे करें"
            ],
            "crop_recommendation": [
                "which crop", "what crop", "best crop", "recommend crop", "recommended crop",
                "suitable crop", "what to grow", "what should i grow", "what should i plant",
                "crops for", "profitable crop", "kaunsi fasal", "kaun si fasal", "kya lagaye",
                "kya boye", "कौन सी फसल", "क्या बोएं", "क्या लगाएं", "फसल सुझाव"
            ],
            "soil_health": [
                "soil", "ph", "alkaline", "acidic", "saline", "usar", "kallar", "black soil",
                "alluvial", "red soil", "sandy soil", "loam", "soil test", "soil health",
                "organic carbon", "gypsum", "lime", "mitti", "मिट्टी", "पीएच", "जिप्सम"
            ],
            "weed_control": [
                "weed", "weeds", "herbicide", "weedicide", "phalaris", "kharpatwar", "nindai",
                "खरपतवार", "निराई", "घास"
            ],
            "harvest_storage": [
                "harvest", "harvesting", "maturity", "storage", "store", "drying", "aflatoxin",
                "katai", "bhandaran", "कटाई", "भंडारण", "सुखाना"
            ],
            "govt_schemes": [
                "scheme", "schemes", "yojana", "subsidy", "loan", "insurance", "pm kisan",
                "pm-kisan", "pmkisan", "pmfby", "fasal bima", "kcc", "kisan credit", "e-nam",
                "enam", "kusum", "solar pump", "government", "sarkar", "योजना", "सब्सिडी", "बीमा", "लोन", "कर्ज", "सम्मान निधि"
            ],
            "organic_farming": [
                "organic", "natural farming", "jeevamrutha", "jeevamrit", "beejamrutha",
                "vermicompost", "neem", "trichoderma", "biofertilizer", "bio-fertilizer",
                "panchagavya", "compost", "jaivik", "जैविक", "जीवामृत", "केंचुआ"
            ],
            "greeting": [
                "hi", "hello", "hey", "namaste", "namaskar", "good morning", "good afternoon",
                "good evening", "who are you", "what can you do", "help me", "thank you", "thanks",
                "नमस्ते", "प्रणाम", "धन्यवाद", "आप कौन"
            ],
        }

        scores: Dict[str, int] = {k: 0 for k in intent_terms}
        for intent, terms in intent_terms.items():
            for term in terms:
                if self._has_term(q_lower, term):
                    # Give higher weight to multi-word specific phrases
                    scores[intent] += 3 if " " in term else 1
        return scores

    def _retrieve_docs(self, query: str, top_k: int = 3) -> List[Tuple[Dict[str, Any], float]]:
        if not self.documents:
            return []
        q_lower = query.lower()
        q_tokens = set(re.findall(r"[\w\u0900-\u097F]{2,}", q_lower))

        self._ensure_tfidf()
        tfidf_scores = [0.0] * len(self.documents)
        if self.vectorizer is not None and self.doc_vectors is not None:
            try:
                from sklearn.metrics.pairwise import cosine_similarity

                q_vec = self.vectorizer.transform([query])
                tfidf_scores = cosine_similarity(q_vec, self.doc_vectors)[0]
            except Exception:
                pass

        scored: List[Tuple[Dict[str, Any], float]] = []
        for idx, doc in enumerate(self.documents):
            kw_list = [k.lower() for k in doc.get("keywords", [])]
            kw_hits = sum(1 for k in kw_list if self._has_term(q_lower, k))
            title_words = set(re.findall(r"[\w\u0900-\u097F]{3,}", doc.get("title", "").lower())) - {
                "and", "the", "for", "with", "what", "how", "when", "where", "which", "from", "are", "is"
            }
            title_overlap = len(q_tokens & title_words)
            combined = float(tfidf_scores[idx]) + (0.28 * kw_hits) + (0.14 * title_overlap)
            if combined >= 0.18 or kw_hits >= 1:
                scored.append((doc, min(0.99, round(combined, 2))))

        scored.sort(key=lambda x: x[1], reverse=True)
        return scored[:top_k]

    def _valid_key(self, val: Optional[str]) -> Optional[str]:
        if not val:
            return None
        v = val.strip()
        if len(v) < 12 or v.startswith("your_") or "placeholder" in v.lower():
            return None
        return v

    def get_llm_status(self) -> Dict[str, Any]:
        """Checks which live Generative AI provider is active."""
        if self._valid_key(os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")):
            return {"live_llm": True, "provider": "gemini", "model": os.getenv("GEMINI_MODEL", "gemini-2.0-flash")}
        if self._valid_key(os.getenv("SARVAM_API_KEY")):
            return {"live_llm": True, "provider": "sarvam", "model": os.getenv("SARVAM_MODEL", "sarvam-105b-conversations")}
        if self._valid_key(os.getenv("GROQ_API_KEY")):
            return {"live_llm": True, "provider": "groq", "model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")}
        if self._valid_key(os.getenv("OPENAI_API_KEY")):
            return {"live_llm": True, "provider": "openai", "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini")}
        if self._valid_key(os.getenv("OPENROUTER_API_KEY")):
            return {"live_llm": True, "provider": "openrouter", "model": os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free")}

        ollama_url = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
        try:
            r = requests.get(f"{ollama_url}/api/tags", timeout=0.8)
            if r.status_code == 200:
                models = r.json().get("models", [])
                if models:
                    return {"live_llm": True, "provider": "ollama", "model": os.getenv("OLLAMA_MODEL") or models[0].get("name")}
        except Exception:
            pass
        return {"live_llm": False, "provider": "local_icar_rag", "model": "ICAR-Hybrid-RAG"}

    def _try_llm_response(
        self,
        query: str,
        farmer_name: str,
        location_name: str,
        lat: float,
        lon: float,
        language: Optional[str],
        farmer_context: Optional[str],
        history: Optional[List[Dict[str, Any]]],
        matched_docs: List[Tuple[Dict[str, Any], float]],
        llm_provider: Optional[str] = None,
        llm_api_key: Optional[str] = None,
    ) -> Optional[Tuple[str, str]]:
        """
        Generates real live LLM answers using Gemini / Groq / OpenAI / OpenRouter / local Ollama
        grounded in live weather, farmer profile, and ICAR knowledge docs.
        Returns (answer_text, provider_label) or None if no LLM provider is available.
        """
        req_key = self._valid_key(llm_api_key)
        req_prov = (llm_provider or "").strip().lower()

        gemini_key = req_key if (req_key and (req_prov == "gemini" or req_key.startswith(("AIza", "AQ.")))) else (
            None if getattr(self, "_gemini_suspended", False) else self._valid_key(os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"))
        )
        sarvam_key = req_key if (req_key and (req_prov == "sarvam" or req_key.startswith("sk_"))) else self._valid_key(os.getenv("SARVAM_API_KEY"))
        groq_key = req_key if (req_key and (req_prov == "groq" or req_key.startswith("gsk_"))) else self._valid_key(os.getenv("GROQ_API_KEY"))
        openrouter_key = req_key if (req_key and (req_prov == "openrouter" or req_key.startswith("sk-or-"))) else self._valid_key(os.getenv("OPENROUTER_API_KEY"))
        openai_key = req_key if (req_key and (req_prov == "openai" or (req_key.startswith("sk-") and not req_key.startswith("sk-or-")))) else self._valid_key(os.getenv("OPENAI_API_KEY"))

        # Check local Ollama only if no cloud key is available (or explicitly requested)
        ollama_url = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
        ollama_model = os.getenv("OLLAMA_MODEL", "").strip()
        if not (gemini_key or sarvam_key or groq_key or openrouter_key or openai_key):
            try:
                tags_resp = requests.get(f"{ollama_url}/api/tags", timeout=1.0)
                if tags_resp.status_code == 200:
                    models = tags_resp.json().get("models", [])
                    if models and not ollama_model:
                        ollama_model = models[0].get("name", "")
            except Exception:
                ollama_model = ""

        if not (gemini_key or sarvam_key or groq_key or openrouter_key or openai_key or ollama_model):
            return None

        # Gather live localized weather context for grounding
        weather_summary = ""
        try:
            w = weather_service.get_weather(lat=lat, lon=lon, location_name=location_name)
            f_str = "; ".join(
                f"{d.get('day')}: {d.get('condition')} ({d.get('temp_min')}–{d.get('temp_max')}°C, {d.get('precipitation_mm')}mm)"
                for d in (w.get("forecast") or [])[:4]
            )
            weather_summary = f"Current Weather at {location_name}: {w.get('temperature')}°C, {w.get('condition')}, Wind {w.get('wind_speed')} km/h. Forecast: {f_str}."
        except Exception:
            pass

        docs_context = "\n".join(
            f"- {d['title']} ({d.get('source', 'ICAR')}): {d['content']}"
            for d, _ in matched_docs
        ) or "Rely on verified Indian agricultural science (ICAR / State Agricultural Universities)."

        # Determine target reply language across all 11 Indian languages
        lang_code = (language or "").strip().lower()
        if self._is_hindi(query) and lang_code in ("", "en", "hi"):
            lang_code = "hi"
        lang_prompts = {
            "en": "English",
            "hi": "Hindi (Devanagari script)",
            "gu": "Gujarati (ગુજરાતી script)",
            "pa": "Punjabi (Gurmukhi ਪੰਜਾਬੀ script)",
            "mr": "Marathi (मराठी Devanagari script)",
            "te": "Telugu (తెలుగు script)",
            "ta": "Tamil (தமிழ் script)",
            "bn": "Bengali (বাংলা script)",
            "kn": "Kannada (ಕನ್ನಡ script)",
            "ml": "Malayalam (മലയാളം script)",
            "or": "Odia (ଓଡ଼ିଆ script)",
        }
        reply_lang = lang_prompts.get(lang_code, "English")
        system_prompt = (
            f"You are Rakshak AI, a knowledgeable, helpful Indian agricultural scientist and agronomist.\n"
            f"Farmer: {farmer_name} | Selected Location: {location_name} ({lat:.2f}°N, {lon:.2f}°E).\n"
            f"{f'Registered Farm Context: {farmer_context}' if farmer_context else ''}\n"
            f"{weather_summary}\n"
            f"INSTRUCTIONS:\n"
            f"1. Reply in {reply_lang}. Answer the user's exact question directly, naturally, and thoroughly.\n"
            f"2. Provide specific Indian varieties, dosages (per acre/litre), seasonal timings, or practical steps tailored to {location_name}.\n"
            f"3. NEVER repeat canned weather alerts or unrelated crops if the user did not ask about them.\n"
            f"4. Ground your answer with these verified ICAR references where relevant:\n{docs_context}"
        )

        # 1. Try Gemini REST API (Google AI Studio AIza... or Vertex AI Express AQ....)
        if gemini_key:
            contents = []
            for msg in (history or [])[-6:]:
                role = "model" if msg.get("sender_role") in ("assistant", "agent", "model") else "user"
                txt = (msg.get("content") or msg.get("text") or "").strip()
                if txt:
                    contents.append({"role": role, "parts": [{"text": txt}]})
            contents.append({"role": "user", "parts": [{"text": query}]})

            base_urls = (
                [
                    f"https://aiplatform.googleapis.com/v1/publishers/google/models/{{model}}:generateContent?key={gemini_key}",
                    f"https://generativelanguage.googleapis.com/v1beta/models/{{model}}:generateContent?key={gemini_key}",
                ]
                if gemini_key.startswith("AQ.")
                else [f"https://generativelanguage.googleapis.com/v1beta/models/{{model}}:generateContent?key={gemini_key}"]
            )

            stop_gemini = False
            for gem_model in (os.getenv("GEMINI_MODEL", "gemini-2.0-flash"), "gemini-2.5-flash"):
                if stop_gemini:
                    break
                for url_tpl in base_urls:
                    try:
                        resp = requests.post(
                            url_tpl.format(model=gem_model),
                            json={
                                "system_instruction": {"parts": [{"text": system_prompt}]},
                                "contents": contents,
                                "generationConfig": {"temperature": 0.4, "maxOutputTokens": 850},
                            },
                            timeout=10,
                        )
                        if resp.status_code == 200:
                            candidates = resp.json().get("candidates", [])
                            if candidates:
                                parts = candidates[0].get("content", {}).get("parts", [])
                                text = "".join(p.get("text", "") for p in parts).strip()
                                if text:
                                    return text, f"Google Gemini ({gem_model})"
                        elif resp.status_code in (401, 403):
                            print(f"Gemini ({gem_model}) auth/permission error {resp.status_code}: {resp.text[:180]}")
                            if "suspended" in resp.text.lower() or "api_key_invalid" in resp.text.lower():
                                if not req_key:
                                    self._gemini_suspended = True
                                stop_gemini = True
                                break
                    except Exception as e:
                        print(f"Gemini ({gem_model}) notice: {e}")

        # 2. Try Sarvam AI Chat Completions (sarvam-105b-conversations)
        if sarvam_key:
            try:
                messages = [{"role": "system", "content": system_prompt}]
                for msg in (history or [])[-6:]:
                    role = "assistant" if msg.get("sender_role") in ("assistant", "agent") else "user"
                    txt = (msg.get("content") or msg.get("text") or "").strip()
                    if txt:
                        messages.append({"role": role, "content": txt})
                messages.append({"role": "user", "content": query})

                sarvam_model = os.getenv("SARVAM_MODEL", "sarvam-105b-conversations")
                resp = requests.post(
                    "https://api.sarvam.ai/v1/chat/completions",
                    headers={
                        "api-subscription-key": sarvam_key,
                        "Authorization": f"Bearer {sarvam_key}",
                        "Content-Type": "application/json",
                    },
                    json={"model": sarvam_model, "messages": messages, "temperature": 0.4, "max_tokens": 900},
                    timeout=15,
                )
                if resp.status_code == 200:
                    choices = resp.json().get("choices", [])
                    if choices:
                        text = (choices[0].get("message", {}).get("content") or "").strip()
                        if text:
                            return text, f"Sarvam AI ({sarvam_model})"
            except Exception as e:
                print(f"Sarvam Chat notice: {e}")

        # 3. Try Groq, OpenRouter, or OpenAI Chat Completions
        endpoint = None
        api_key = None
        model = None
        provider_label = "Cloud LLM"
        if groq_key:
            endpoint = "https://api.groq.com/openai/v1/chat/completions"
            api_key = groq_key
            model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
            provider_label = f"Groq ({model})"
        elif openrouter_key:
            endpoint = "https://openrouter.ai/api/v1/chat/completions"
            api_key = openrouter_key
            model = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free")
            provider_label = f"OpenRouter ({model})"
        elif openai_key:
            endpoint = "https://api.openai.com/v1/chat/completions"
            api_key = openai_key
            model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
            provider_label = f"OpenAI ({model})"

        if endpoint and api_key:
            try:
                messages = [{"role": "system", "content": system_prompt}]
                for msg in (history or [])[-6:]:
                    role = "assistant" if msg.get("sender_role") in ("assistant", "agent") else "user"
                    txt = (msg.get("content") or msg.get("text") or "").strip()
                    if txt:
                        messages.append({"role": role, "content": txt})
                messages.append({"role": "user", "content": query})

                resp = requests.post(
                    endpoint,
                    headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                    json={"model": model, "messages": messages, "temperature": 0.4, "max_tokens": 850},
                    timeout=12,
                )
                if resp.status_code == 200:
                    choices = resp.json().get("choices", [])
                    if choices:
                        text = (choices[0].get("message", {}).get("content") or "").strip()
                        if text:
                            return text, provider_label
            except Exception as e:
                print(f"{provider_label} notice: {e}")

        # 3. Try local Ollama
        if ollama_model:
            try:
                messages = [{"role": "system", "content": system_prompt}]
                for msg in (history or [])[-6:]:
                    role = "assistant" if msg.get("sender_role") in ("assistant", "agent") else "user"
                    txt = (msg.get("content") or msg.get("text") or "").strip()
                    if txt:
                        messages.append({"role": role, "content": txt})
                messages.append({"role": "user", "content": query})

                resp = requests.post(
                    f"{ollama_url}/api/chat",
                    json={"model": ollama_model, "messages": messages, "stream": False},
                    timeout=20,
                )
                if resp.status_code == 200:
                    text = (resp.json().get("message", {}).get("content") or "").strip()
                    if text:
                        return text, f"Ollama ({ollama_model})"
            except Exception as e:
                print(f"Ollama notice: {e}")

        return None

    def _build_weather_response(self, location_name: str, lat: float, lon: float, is_hindi: bool, crops: List[str]) -> Dict[str, Any]:
        weather = weather_service.get_weather(lat=lat, lon=lon, location_name=location_name)
        temp = weather.get("temperature", 26.5)
        humidity = weather.get("humidity", 65.0)
        wind = weather.get("wind_speed", 8.0)
        cond = weather.get("condition", "Clear")
        forecast = weather.get("forecast", [])
        advisories = weather.get("agricultural_advisories", [])

        rain_days = [f for f in forecast if float(f.get("precipitation_mm", 0)) >= 3.0 or int(f.get("rain_chance", 0)) >= 55]
        crop_label = ", ".join(crops) if crops else ("आपकी खड़ी फसलों" if is_hindi else "your standing crops")

        forecast_lines = []
        for f in forecast[:5]:
            forecast_lines.append(
                f"• {f.get('day', '')} ({f.get('date', '')}): {f.get('condition', '')} | "
                f"{f.get('temp_min', '')}°C–{f.get('temp_max', '')}°C | Rain: {f.get('precipitation_mm', 0)} mm ({f.get('rain_chance', 0)}%)"
            )
        forecast_block = "\n".join(forecast_lines)

        if is_hindi:
            if rain_days:
                rd = rain_days[0]
                rain_note = (
                    f"⚠️ **वर्षा चेतावनी ({rd.get('day')}, {rd.get('date')})**: लगभग {rd.get('precipitation_mm')} मिमी बारिश ({rd.get('rain_chance')}% संभावना) का अनुमान है।\n"
                    f"1. **सिंचाई व यूरिया छिड़काव रोकें**: बारिश से पहले खाद या फफूंदनाशक न डालें।\n"
                    f"2. **जल निकासी**: {crop_label} के खेतों में पानी रुकने से बचाने के लिए नालियां साफ रखें।\n"
                    f"3. **कटाई सुरक्षा**: कटी हुई फसल को तिरपाल से ढककर सुरक्षित स्थान पर रखें।"
                )
            else:
                rain_note = (
                    f"✅ **अनुकूल कृषि खिड़की**: अगले 4-5 दिनों में भारी बारिश की संभावना नहीं है। "
                    f"यह समय {crop_label} में निराई-गुड़ाई, सिंचाई या आवश्यक स्प्रे के लिए उपयुक्त है।"
                )

            ans = (
                f"🌤️ **{location_name} — लाइव मौसम एवं कृषि सलाह**:\n\n"
                f"• **वर्तमान तापमान**: {temp}°C ({cond}) | नमी: {humidity}% | हवा: {wind} km/h\n\n"
                f"📅 **5-दिन का पूर्वानुमान**:\n{forecast_block}\n\n"
                f"{rain_note}"
            )
        else:
            if rain_days:
                rd = rain_days[0]
                rain_note = (
                    f"⚠️ **Rainfall Protection Alert ({rd.get('day')}, {rd.get('date')})**: ~{rd.get('precipitation_mm')} mm rain ({rd.get('rain_chance')}% probability) expected.\n"
                    f"1. **Pause Urea & Foliar Sprays**: Hold nitrogen top-dressing and chemical spraying until rain passes.\n"
                    f"2. **Clear Drainage Furrows**: Ensure field channels are unobstructed to protect {crop_label} roots from waterlogging.\n"
                    f"3. **Secure Harvested Produce**: Move grain/produce under waterproof tarpaulin cover."
                )
            else:
                advice_detail = advisories[0].get("detail") if advisories else "Dry, stable weather conditions expected."
                rain_note = f"✅ **Field Operation Window**: {advice_detail}"

            ans = (
                f"🌤️ **{location_name} — Live Weather & Agronomy Telemetry**:\n\n"
                f"• **Current Conditions**: {temp}°C ({cond}) | Humidity: {humidity}% | Wind: {wind} km/h\n\n"
                f"📅 **5-Day Forecast**:\n{forecast_block}\n\n"
                f"{rain_note}"
            )

        return {
            "response": ans,
            "sources": [
                {
                    "title": f"Live Open-Meteo & GKMS Agrometeorological Telemetry — {location_name}",
                    "category": "Weather Alert",
                    "relevance_score": 0.98,
                    "snippet": f"Current: {temp}°C, {cond}, Wind {wind} km/h. 5-day localized forecast synchronized for {location_name}.",
                }
            ],
            "disclaimer": "Weather-linked advisory powered by Open-Meteo telemetry and ICAR GKMS guidelines.",
        }

    def _build_market_response(self, crops: List[str], location_name: str, is_hindi: bool) -> Dict[str, Any]:
        target_crop = crops[0] if crops else "Wheat"
        crop_info = CROP_KB.get(target_crop, CROP_KB["Wheat"])
        demand_key = crop_info.get("demand_key", target_crop)
        fc = demand_service.forecast(demand_key, location_name)
        price_range = fc.get("predicted_price_range", {})
        min_kg = price_range.get("min", 22)
        max_kg = price_range.get("max", 30)
        trend = fc.get("trend", "STABLE")
        demand = fc.get("predicted_demand", 3000)

        crop_display = crop_info["hi"] if is_hindi else target_crop
        if is_hindi:
            ans = (
                f"💰 **{crop_display} मंडी भाव एवं मांग विश्लेषण ({location_name})**:\n\n"
                f"• **वर्तमान/अनुमानित मंडी रेंज**: {crop_info['harvest_price']}\n"
                f"• **90-दिन मांग रुझान ({fc.get('product_name')})**: {trend} (अनुमानित मांग: {int(demand)} क्विंटल | थोक मूल्य सीमा: ₹{min_kg}–₹{max_kg}/किग्रा)\n\n"
                f"📈 **बेहतर दाम पाने के सुझाव**:\n"
                f"1. **ग्रेडिंग व नमी नियंत्रण**: अनाज की नमी 12% से कम रखें और दाने/सब्जी को आकार व गुणवत्ता के अनुसार अलग करें — इससे 10-20% अधिक मंडी रेट मिलता है।\n"
                f"2. **Agri-Wise मार्केटप्लेस**: आप अपनी उपज सीधे सत्यापित खरीदारों और FPOs को सूचीबद्ध कर बिचौलियों के बिना बेहतर कीमत पा सकते हैं।"
            )
        else:
            ans = (
                f"💰 **{target_crop} Market & Mandi Price Intelligence ({location_name})**:\n\n"
                f"• **Benchmark Price & Harvest Window**: {crop_info['harvest_price']}\n"
                f"• **90-Day Demand Forecast ({fc.get('product_name')})**: Trend **{trend}** | Est. Regional Demand: **{int(demand):,} Quintals** | Wholesale Band: **₹{min_kg}–₹{max_kg}/kg**\n\n"
                f"📈 **Price Realization Tips**:\n"
                f"1. **Clean & Grade Produce**: Keep grain moisture below 12% (or sort horticulture produce by size/color) to fetch 10–20% higher auction bids.\n"
                f"2. **Check Nearby e-NAM & Direct Buyers**: Compare APMC daily rates or list directly on the Agri-Wise Marketplace for transparent buyer bids."
            )

        return {
            "response": ans,
            "sources": [
                {
                    "title": f"Agmarknet & Agri-Wise Demand Forecast — {target_crop} ({location_name})",
                    "category": "Market Intelligence",
                    "relevance_score": 0.95,
                    "snippet": f"Forecast trend: {trend}, predicted demand {int(demand)} quintals, benchmark {crop_info['harvest_price']}.",
                }
            ],
            "disclaimer": "Market rates reflect seasonal Agmarknet benchmarks and time-series demand estimates; confirm live lot auction rates at your local APMC.",
        }

    def _build_crop_response(
        self,
        crop: str,
        intents: Dict[str, int],
        farmer_name: str,
        location_name: str,
        is_hindi: bool,
        matched_docs: List[Tuple[Dict[str, Any], float]],
    ) -> Dict[str, Any]:
        info = CROP_KB[crop]
        # Match relevant entries from Vision Disease DB if disease/pest asked
        disease_matches = [
            (name, d)
            for name, d in DISEASE_DATABASE.items()
            if crop.lower() in name.lower() or crop.lower() in d.get("crop", "").lower()
        ]

        sections: List[str] = []
        active_intents = [k for k, v in sorted(intents.items(), key=lambda item: item[1], reverse=True) if v > 0 and k != "greeting"]

        if "disease_pest" in active_intents:
            heading = "🛡️ **रोग एवं कीट नियंत्रण (Pest & Disease Control)**" if is_hindi else "🛡️ **Pest & Disease Control**"
            sections.append(f"{heading}:\n{info['disease_pest']}")
            if disease_matches:
                top_diseases = [
                    f"• **{name}** ({d['severity']}): Organic: {d['organic'][0]} | Chemical: {d['chemical'][0]}"
                    for name, d in disease_matches[:2]
                    if d.get("severity") != "None"
                ]
                if top_diseases:
                    sub_h = "🔬 **प्रमुख रोग एवं सटीक खुराक (Key Pathogens & Dosages)**" if is_hindi else "🔬 **Key Pathogens & Dosages**"
                    sections.append(f"{sub_h}:\n" + "\n".join(top_diseases))
        if "fertilizer" in active_intents or "organic_farming" in active_intents:
            heading = "🧪 **खाद एवं उर्वरक प्रबंधन (Fertilizer & NPK Schedule)**" if is_hindi else "🧪 **Fertilizer & NPK Schedule**"
            sections.append(f"{heading}:\n{info['fertilizer']}")
        if "irrigation" in active_intents:
            heading = "💧 **सिंचाई एवं जल प्रबंधन (Irrigation Schedule)**" if is_hindi else "💧 **Irrigation & Water Schedule**"
            sections.append(f"{heading}:\n{info['irrigation']}")
        if "sowing_cultivation" in active_intents or "soil_health" in active_intents:
            var_h = "🌱 **प्रमुख उन्नत किस्में (Varieties)**" if is_hindi else "🌱 **Varieties**"
            sow_h = "📅 **बुवाई का समय एवं बीज दर (Sowing & Seed Rate)**" if is_hindi else "📅 **Sowing & Seed Rate**"
            sections.append(f"{var_h}: {info['varieties']}")
            sections.append(f"{sow_h}:\n{info['sowing']}")
        if "weed_control" in active_intents:
            heading = "🌿 **खरपतवार नियंत्रण (Weed Control)**" if is_hindi else "🌿 **Weed Control**"
            sections.append(f"{heading}:\n{info['weed']}")
        if "harvest_storage" in active_intents or "market_price" in active_intents:
            heading = "🌾 **कटाई, उपज एवं मंडी भाव (Harvest & Mandi Rates)**" if is_hindi else "🌾 **Harvesting & Mandi Rates**"
            sections.append(f"{heading}:\n{info['harvest_price']}")

        # If user asked a general question about the crop ("tell me about paddy" or "sugarcane guide")
        if not sections:
            sections = [
                f"{'🌱 **प्रमुख किस्में (Top Varieties)**' if is_hindi else '🌱 **Top Varieties**'}: {info['varieties']}",
                f"{'📅 **बुवाई एवं दूरी (Sowing & Spacing)**' if is_hindi else '📅 **Sowing & Spacing**'}: {info['sowing']}",
                f"{'🧪 **उर्वरक एवं NPK मात्रा (NPK & Fertilizer)**' if is_hindi else '🧪 **NPK & Fertilizer**'}: {info['fertilizer']}",
                f"{'💧 **सिंचाई प्रबंधन (Irrigation)**' if is_hindi else '💧 **Irrigation**'}: {info['irrigation']}",
                f"{'🛡️ **रोग व कीट सुरक्षा (Pest & Disease Care)**' if is_hindi else '🛡️ **Pest & Disease Care**'}: {info['disease_pest']}",
                f"{'🌾 **कटाई एवं उपज (Harvest & Yield)**' if is_hindi else '🌾 **Harvest & Yield**'}: {info['harvest_price']}",
            ]

        body = "\n\n".join(sections)
        if is_hindi:
            header = f"नमस्ते {farmer_name} जी!\n\n🌾 **{crop} ({info['hi']}) — ICAR वैज्ञानिक कृषि सलाह ({location_name})**:\n\n"
            footer = "\n\n💡 किसी विशेष रोग की दवा, प्रति एकड़ खाद की मात्रा या सिंचाई समय के बारे में आगे पूछ सकते हैं।"
        else:
            header = f"Namaste {farmer_name} ji!\n\n🌾 **{crop} ({info['hi']}) — ICAR Agronomic Guidance ({location_name})**:\n\n"
            footer = "\n\n💡 Ask if you need exact acre-wise fertilizer bag counts, organic spray recipes, or local mandi forecasts."

        sources = [
            {
                "title": d["title"],
                "category": d["category"],
                "relevance_score": score,
                "snippet": d["content"][:180] + "...",
            }
            for d, score in matched_docs[:2]
        ] or [
            {
                "title": f"ICAR Package of Practices — {crop}",
                "category": "Crop Agronomy",
                "relevance_score": 0.96,
                "snippet": info["sowing"][:180] + "...",
            }
        ]

        return {
            "response": header + body + footer,
            "sources": sources,
            "disclaimer": f"Verified ICAR agronomy guidelines customized for {crop} in {location_name}.",
        }

    def _build_state_crop_recommendation(self, location_name: str, q_lower: str, is_hindi: bool) -> Dict[str, Any]:
        matched_state_key = None
        for st_key in STATE_CROP_RECOMMENDATIONS:
            if st_key in location_name.lower() or st_key in q_lower:
                matched_state_key = st_key
                break

        soil_note = ""
        if "black" in q_lower or "काली" in q_lower:
            soil_note = "Black Cotton Soil (Vertisol): Cotton, Soybean, Maize, Chickpea, Pigeon Pea, and Onion perform best."
        elif "red" in q_lower or "लाल" in q_lower:
            soil_note = "Red Sandy Loam (Alfisol): Groundnut, Finger Millet (Ragi), Maize, Chilli, Red Gram, and Mango excel."
        elif "sandy" in q_lower or "रेतीली" in q_lower or "arid" in q_lower:
            soil_note = "Sandy / Semi-Arid Soil: Pearl Millet (Bajra), Cumin (Jeera), Mustard, Cluster Bean (Guar), and Moong thrive with drip/sprinkler."
        elif "alluvial" in q_lower or "दोमट" in q_lower:
            soil_note = "Fertile Alluvial Loam: Wheat, Basmati Paddy, Sugarcane, Potato, Mustard, and Maize give peak yields."

        if matched_state_key:
            zone, soil, crops_str = STATE_CROP_RECOMMENDATIONS[matched_state_key]
            state_title = matched_state_key.title()
        else:
            zone, soil, crops_str = ("Regional Agro-Climatic Zone", "Balanced Loam Soil", "Wheat, Paddy, Maize, Mustard, Chickpea, and high-value Vegetables (Tomato/Onion/Potato)")
            state_title = location_name

        season_note = ""
        if any(w in q_lower for w in ["winter", "rabi", "sardi", "रबी", "सर्दी", "ठंड"]):
            season_note = (
                "❄️ **Winter (Rabi Season | Oct–Mar) Best Picks**: "
                "Wheat (HD-3226 / DBW-187), Mustard (Pusa Bold / Giriraj), Chickpea (JG-11), "
                "Potato (Kufri Pukhraj), Garlic, Onion (Rabi), Peas, and winter vegetables (Tomato, Cauliflower, Spinach)."
            )
        elif any(w in q_lower for w in ["summer", "zaid", "garmi", "जायद", "गर्मी"]):
            season_note = (
                "☀️ **Summer (Zaid Season | Mar–June) Best Picks**: "
                "Short-duration Moong (Virat - 60 days), Urad, Watermelon, Muskmelon, Cucumber, Bottle Gourd, Okra (Bhindi), and Fodder Maize/Cowpea."
            )
        elif any(w in q_lower for w in ["monsoon", "kharif", "rainy", "barsat", "खरीफ", "बरसात", "मानसून"]):
            season_note = (
                "🌧️ **Monsoon (Kharif Season | June–Oct) Best Picks**: "
                "Paddy/Rice (Basmati PB-1121 / PR-126), Maize, Bt Cotton, Soybean (JS-9560), Groundnut (K-6), Pigeon Pea (Tur/Arhar), and Pearl Millet (Bajra)."
            )

        if is_hindi:
            ans = (
                f"🌱 **{state_title} के लिए उपयुक्त फसल सुझाव ({zone})**:\n\n"
                + (f"{season_note}\n\n" if season_note else "")
                + f"• **प्रमुख मिट्टी प्रकार**: {soil}\n"
                f"• **क्षेत्रीय अनुशंसित फसलें**: {crops_str}\n"
                + (f"• **मिट्टी आधारित विशेष सलाह**: {soil_note}\n" if soil_note else "")
                + "\n📍 अधिक सटीक मंडी दरों और मिट्टी के pH विवरण के लिए बाएँ मेनू में **Crop Advisory** मॉड्यूल भी देख सकते हैं।"
            )
        else:
            ans = (
                f"🌱 **Recommended Suitable Crops for {state_title} ({zone})**:\n\n"
                + (f"{season_note}\n\n" if season_note else "")
                + f"• **Regional Soil Profile**: {soil}\n"
                f"• **Top ICAR-Recommended Crops**: {crops_str}\n"
                + (f"• **Soil-Specific Match**: {soil_note}\n" if soil_note else "")
                + "\n📍 You can also open the **Crop Advisory** tab for district-level Soil Health Index and top 5 mandi profit rankings."
            )

        return {
            "response": ans,
            "sources": [
                {
                    "title": f"ICAR Agro-Climatic Crop Suitability Profile — {state_title}",
                    "category": "Crop Recommendation",
                    "relevance_score": 0.96,
                    "snippet": f"{zone} ({soil}): {crops_str}",
                }
            ],
            "disclaimer": "Aligned with ICAR Agro-Climatic Regional Planning guidelines.",
        }

    def search_and_generate(
        self,
        query: str,
        farmer_context: Optional[str] = None,
        location_name: Optional[str] = None,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
        language: Optional[str] = None,
        history: Optional[List[Dict[str, Any]]] = None,
        llm_provider: Optional[str] = None,
        llm_api_key: Optional[str] = None,
    ) -> Dict[str, Any]:
        q_clean = (query or "").strip()
        q_lower = q_clean.lower()

        # Language choice: reply in Hindi if query uses Devanagari, or Hindi UI with Hinglish/short prompt
        has_devanagari = self._is_hindi(q_clean)
        is_hinglish = self._is_hinglish(q_clean)
        is_hindi = has_devanagari or (language == "hi" and (is_hinglish or len(q_clean.split()) <= 3))

        farmer_name = self._extract_farmer_name(farmer_context)
        resolved_loc, resolved_lat, resolved_lon = self._detect_location(q_clean, location_name, latitude, longitude)

        # Detect crops in current query, or inherit from recent conversation history for follow-ups
        detected_crops = self._detect_crops(q_clean)
        if not detected_crops and history:
            for prev in reversed(history[-4:]):
                prev_text = prev.get("content") or prev.get("text") or ""
                prev_crops = self._detect_crops(prev_text)
                if prev_crops:
                    detected_crops = prev_crops[:1]
                    break

        intents = self._score_intents(q_lower)
        matched_docs = self._retrieve_docs(q_clean, top_k=3)

        # 0. Optional live LLM answer when an API key or Ollama is configured
        effective_lang = (language or "").strip().lower()
        if is_hindi and effective_lang in ("", "en"):
            effective_lang = "hi"
        llm_res = self._try_llm_response(
            query=q_clean,
            farmer_name=farmer_name,
            location_name=resolved_loc,
            lat=resolved_lat,
            lon=resolved_lon,
            language=effective_lang or "en",
            farmer_context=farmer_context,
            history=history,
            matched_docs=matched_docs,
            llm_provider=llm_provider,
            llm_api_key=llm_api_key,
        )
        if llm_res:
            llm_answer, provider_label = llm_res
            return {
                "response": llm_answer,
                "sources": [
                    {
                        "title": d["title"],
                        "category": d["category"],
                        "relevance_score": s,
                        "snippet": d["content"][:180] + "...",
                    }
                    for d, s in matched_docs
                ] or [
                    {
                        "title": f"{provider_label} — Grounded Agronomy ({resolved_loc})",
                        "category": "Live Generative AI",
                        "relevance_score": 0.96,
                        "snippet": "Dynamically generated with localized telemetry and ICAR agricultural context.",
                    }
                ],
                "disclaimer": f"Live AI response generated by {provider_label}, grounded in ICAR guidelines and local telemetry.",
            }

        # Pick strongest domain intent
        domain_intents = {k: v for k, v in intents.items() if k != "greeting" and v > 0}
        top_intent = max(domain_intents, key=domain_intents.get) if domain_intents else None

        # 1. Pure Greeting / Help / Thanks
        if intents.get("greeting", 0) > 0 and not domain_intents and not detected_crops:
            if is_hindi:
                greet = (
                    f"नमस्ते {farmer_name} जी! 🙏 मैं **रक्षक AI** कृषि सलाहकार हूँ (वर्तमान स्थान: {resolved_loc})।\n\n"
                    f"आप मुझसे किसी भी फसल के बारे में सटीक जानकारी पूछ सकते हैं:\n"
                    f"• 🌾 **खाद व उर्वरक (NPK/यूरिया)** — जैसे: 'टमाटर या गेहूं में खाद की मात्रा बताएं'\n"
                    f"• 🛡️ **रोग व कीट नियंत्रण** — जैसे: 'धान में ब्लास्ट या मिर्च में पत्ती मरोड़ का इलाज'\n"
                    f"• 🌤️ **लाइव मौसम व सिंचाई** — जैसे: '{resolved_loc.split(',')[0]} का मौसम कैसा रहेगा?'\n"
                    f"• 💰 **मंडी भाव एवं सरकारी योजनाएं** — जैसे: 'प्याज का भाव' या 'PM-KISAN / फसल बीमा योजना'"
                )
            else:
                greet = (
                    f"Namaste {farmer_name} ji! 🙏 I am **Rakshak AI**, your agricultural advisor (Active region: **{resolved_loc}**).\n\n"
                    f"Ask me anything specific about your farming operations:\n"
                    f"• 🌾 **Crop Fertilizer & Irrigation** — e.g., 'NPK schedule for Tomato' or 'Wheat CRI irrigation'\n"
                    f"• 🛡️ **Pest & Disease Remedies** — e.g., 'How to treat Rice Blast?' or 'Control chilli leaf curl'\n"
                    f"• 🌤️ **Live Weather Forecast** — e.g., 'Weather forecast for {resolved_loc.split(',')[0]}'\n"
                    f"• 💰 **Mandi Prices & Schemes** — e.g., 'Onion mandi price' or 'Explain PMFBY crop insurance'"
                )
            return {
                "response": greet,
                "sources": [
                    {
                        "title": "Rakshak AI — Pan-India Agronomic Copilot",
                        "category": "Assistant Ready",
                        "relevance_score": 0.99,
                        "snippet": f"Synchronized for {resolved_loc} across 25+ ICAR crop packages, live Open-Meteo weather, and mandi forecasts.",
                    }
                ],
                "disclaimer": "Verified ICAR-aligned agricultural guidance.",
            }

        # 2. Weather Intent (when weather is clearly the primary topic)
        if top_intent == "weather" and (
            intents["weather"] >= intents.get("irrigation", 0)
            and intents["weather"] >= intents.get("disease_pest", 0)
            or any(w in q_lower for w in ["weather", "forecast", "mausam", "मौसम", "barish", "बारिश", "temperature", "तापमान"])
        ):
            return self._build_weather_response(resolved_loc, resolved_lat, resolved_lon, is_hindi, detected_crops)

        # 3. Market / Mandi Price Intent
        if top_intent == "market_price":
            return self._build_market_response(detected_crops, resolved_loc, is_hindi)

        # 4. Crop Recommendation Intent (prioritize when asking which/best/suitable crop to grow)
        if (intents.get("crop_recommendation", 0) >= 2 or top_intent == "crop_recommendation") and (
            not detected_crops or "which" in q_lower or "kaun" in q_lower or "कौन" in q_lower or "best crop" in q_lower or "what crop" in q_lower
        ):
            return self._build_state_crop_recommendation(resolved_loc, q_lower, is_hindi)

        # 5. Government Schemes Intent
        if top_intent == "govt_schemes":
            scheme_doc = next((d for d in self.documents if d.get("id") == 17), None)
            if scheme_doc:
                prefix = f"नमस्ते {farmer_name} जी!\n\n🏛️ **प्रमुख सरकारी किसान योजनाएं एवं सब्सिडी जानकारी**:\n\n" if is_hindi else f"Namaste {farmer_name} ji!\n\n🏛️ **Indian Government Farmer Schemes & Subsidies**:\n\n"
                return {
                    "response": prefix + scheme_doc["content"],
                    "sources": [{"title": scheme_doc["title"], "category": scheme_doc["category"], "relevance_score": 0.98, "snippet": scheme_doc["content"][:180] + "..."}],
                    "disclaimer": "Verify current state-level subsidy portals and eligibility through your local Krishi Vigyan Kendra (KVK) or CSC.",
                }

        # 6. Crop-Specific Agronomic Answer (covers 24 crops across Disease, Fertilizer, Irrigation, Sowing, Weed, Storage)
        if detected_crops:
            primary_crop = detected_crops[0]
            if primary_crop in CROP_KB:
                return self._build_crop_response(
                    crop=primary_crop,
                    intents=intents,
                    farmer_name=farmer_name,
                    location_name=resolved_loc,
                    is_hindi=is_hindi,
                    matched_docs=matched_docs,
                )

        # 7. Hybrid RAG Document Retrieval for general topics (Soil pH, Drip, Organic/Jeevamrutha, Mushroom, Polyhouse, Dairy, Seed Treatment, Weeds, Storage)
        if matched_docs:
            best_doc, best_score = matched_docs[0]
            extra_doc = matched_docs[1][0] if len(matched_docs) > 1 and matched_docs[1][1] >= 0.35 else None

            if is_hindi:
                resp_text = (
                    f"नमस्ते {farmer_name} जी!\n\n"
                    f"📚 **{best_doc['title']}** ({resolved_loc} संदर्भ):\n\n"
                    f"{best_doc['content']}"
                )
                if extra_doc:
                    resp_text += f"\n\n📌 **संबंधित जानकारी ({extra_doc['title']})**:\n{extra_doc['content']}"
            else:
                resp_text = (
                    f"Namaste {farmer_name} ji!\n\n"
                    f"📚 **{best_doc['title']}** (Active Region: {resolved_loc}):\n\n"
                    f"{best_doc['content']}"
                )
                if extra_doc:
                    resp_text += f"\n\n📌 **Related Guidance ({extra_doc['title']})**:\n{extra_doc['content']}"

            return {
                "response": resp_text,
                "sources": [
                    {
                        "title": d["title"],
                        "category": d["category"],
                        "relevance_score": s,
                        "snippet": d["content"][:180] + "...",
                    }
                    for d, s in matched_docs[:2]
                ],
                "disclaimer": "Grounded ICAR & Agricultural Extension Knowledge Base.",
            }

        # 8. Honest, Helpful Clarification when query is outside agricultural knowledge or ambiguous
        if is_hindi:
            clarification = (
                f"नमस्ते {farmer_name} जी! मैं आपका कृषि सहायक **रक्षक AI** हूँ ({resolved_loc})।\n\n"
                f"आपके प्रश्न **\"{q_clean}\"** का सटीक उत्तर देने के लिए कृपया फसल का नाम या समस्या थोड़ा और स्पष्ट लिखें। मैं इन विषयों में तुरंत मदद कर सकता हूँ:\n"
                f"• **फसल का नाम + समस्या**: जैसे *'धान में ब्लास्ट रोग का इलाज'*, *'टमाटर में खाद'*, *'आलू की बुवाई'*\n"
                f"• **मौसम व सिंचाई**: जैसे *'{resolved_loc.split(',')[0]} का मौसम'* या *'ड्रिप सिंचाई सब्सिडी'*\n"
                f"• **मंडी भाव व योजनाएं**: जैसे *'सरसों का मंडी भाव'* या *'PM-KISAN / फसल बीमा'*"
            )
        else:
            clarification = (
                f"Namaste {farmer_name} ji! I am **Rakshak AI**, specialized in Indian agronomy, weather, and farm market intelligence ({resolved_loc}).\n\n"
                f"I want to give you an exact answer for **\"{q_clean}\"** rather than guessing. Could you mention the specific crop, symptom, or farming topic? For example:\n"
                f"• **Crop Care & Inputs**: *\"Fertilizer NPK schedule for tomato\"*, *\"How to grow onion\"*\n"
                f"• **Pest & Disease Control**: *\"Treatment for rice blast\"*, *\"Control cotton pink bollworm\"*\n"
                f"• **Weather & Mandi Rates**: *\"Weather forecast in {resolved_loc.split(',')[0]}\"*, *\"Potato mandi price\"*, or *\"PMFBY crop insurance\"*"
            )

        return {
            "response": clarification,
            "sources": [
                {
                    "title": "Agri-Wise Agronomic Knowledge Index",
                    "category": "Guidance",
                    "relevance_score": 0.85,
                    "snippet": "Specify crop name, symptom, weather location, or scheme for precision ICAR guidance.",
                }
            ],
            "disclaimer": "Specify crop, region, or farming topic for tailored ICAR recommendations.",
        }

    def translate_batch(
        self,
        texts: List[str],
        target_lang: str,
        target_lang_name: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Batch-translates UI strings into any supported Indian language using Sarvam Translate v1 + cache."""
        from concurrent.futures import ThreadPoolExecutor

        lang_code = (target_lang or "en").strip().lower()
        unique_texts = []
        seen = set()
        for raw in texts or []:
            s = str(raw or "").strip()
            if s and s not in seen and len(s) <= 1000:
                seen.add(s)
                unique_texts.append(s)

        if not unique_texts or lang_code == "en":
            return {"target_lang": lang_code, "translations": {t: t for t in unique_texts}, "provider": "identity"}

        if not hasattr(self, "_translation_cache"):
            self._translation_cache: Dict[Tuple[str, str], str] = {}

        result: Dict[str, str] = {}
        missing: List[str] = []
        for t in unique_texts[:80]:
            cached = self._translation_cache.get((lang_code, t))
            if cached:
                result[t] = cached
            else:
                missing.append(t)

        if not missing:
            return {"target_lang": lang_code, "translations": result, "provider": "cache"}

        sarvam_lang_map = {
            "hi": "hi-IN",
            "gu": "gu-IN",
            "pa": "pa-IN",
            "mr": "mr-IN",
            "te": "te-IN",
            "ta": "ta-IN",
            "bn": "bn-IN",
            "kn": "kn-IN",
            "ml": "ml-IN",
            "or": "od-IN",
        }
        sarvam_target = sarvam_lang_map.get(lang_code)

        sarvam_key = self._valid_key(os.getenv("SARVAM_API_KEY") or getattr(settings, "SARVAM_API_KEY", None))
        gemini_key = None if getattr(self, "_gemini_suspended", False) else self._valid_key(
            os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or getattr(settings, "GEMINI_API_KEY", None)
        )
        groq_key = self._valid_key(os.getenv("GROQ_API_KEY"))
        openrouter_key = self._valid_key(os.getenv("OPENROUTER_API_KEY"))
        openai_key = self._valid_key(os.getenv("OPENAI_API_KEY"))

        # 1. Primary fast path: Sarvam AI dedicated Translate API (sarvam-translate:v1)
        if sarvam_key and sarvam_target:
            def _sarvam_call(text_payload: str) -> Optional[str]:
                try:
                    resp = requests.post(
                        "https://api.sarvam.ai/translate",
                        headers={
                            "api-subscription-key": sarvam_key,
                            "Content-Type": "application/json",
                        },
                        json={
                            "input": text_payload,
                            "source_language_code": "en-IN",
                            "target_language_code": sarvam_target,
                            "model": "sarvam-translate:v1",
                        },
                        timeout=10,
                    )
                    if resp.status_code == 200:
                        return (resp.json().get("translated_text") or "").strip()
                except Exception:
                    return None
                return None

            # Group into delimiter-separated chunks (max 8 items & <= 1300 chars each)
            chunks: List[List[str]] = []
            cur_chunk: List[str] = []
            cur_len = 0
            for item in missing:
                # Items containing '###' are handled individually to protect delimiter integrity
                if "###" in item:
                    chunks.append([item])
                    continue
                if cur_chunk and (len(cur_chunk) >= 8 or cur_len + len(item) > 1300):
                    chunks.append(cur_chunk)
                    cur_chunk = []
                    cur_len = 0
                cur_chunk.append(item)
                cur_len += len(item) + 5
            if cur_chunk:
                chunks.append(cur_chunk)

            def _translate_chunk(chunk: List[str]) -> Dict[str, str]:
                out: Dict[str, str] = {}
                if len(chunk) == 1:
                    tr = _sarvam_call(chunk[0])
                    if tr:
                        out[chunk[0]] = tr
                    return out

                joined = "\n###\n".join(chunk)
                tr_joined = _sarvam_call(joined)
                if tr_joined:
                    parts = [p.strip() for p in re.split(r"\s*###\s*", tr_joined)]
                    if len(parts) == len(chunk) and all(parts):
                        for orig, tr in zip(chunk, parts):
                            out[orig] = tr
                        return out

                # Fallback per-item within this chunk if delimiter count shifted
                with ThreadPoolExecutor(max_workers=min(8, len(chunk))) as sub_pool:
                    sub_results = list(sub_pool.map(_sarvam_call, chunk))
                for orig, tr in zip(chunk, sub_results):
                    if tr:
                        out[orig] = tr
                return out

            with ThreadPoolExecutor(max_workers=min(6, max(1, len(chunks)))) as pool:
                chunk_maps = list(pool.map(_translate_chunk, chunks))

            for cmap in chunk_maps:
                for orig, tr in cmap.items():
                    clean_tr = tr.strip() or orig
                    self._translation_cache[(lang_code, orig)] = clean_tr
                    result[orig] = clean_tr

            if len(result) > 0:
                return {"target_lang": lang_code, "translations": result, "provider": "sarvam_translate"}

        lang_labels = {
            "hi": "Hindi (हिन्दी, Devanagari)",
            "gu": "Gujarati (ગુજરાતી)",
            "pa": "Punjabi (ਪੰਜਾਬੀ, Gurmukhi)",
            "mr": "Marathi (मराठी, Devanagari)",
            "te": "Telugu (తెలుగు)",
            "ta": "Tamil (தமிழ்)",
            "bn": "Bengali (বাংলা)",
            "kn": "Kannada (ಕನ್ನಡ)",
            "ml": "Malayalam (മലയാളം)",
            "or": "Odia (ଓଡ଼ିଆ)",
        }
        target_label = target_lang_name or lang_labels.get(lang_code, lang_code)

        prompt = (
            f"Translate each UI string in the JSON array below into natural, idiomatic {target_label} "
            f"for an Indian smart agriculture platform.\n"
            f"Rules:\n"
            f"1. Return ONLY a valid JSON array of translated strings in the EXACT same order and length ({len(missing)} items).\n"
            f"2. Keep numbers, percentages, dates, units (°C, km/h, kph, mm, ₹, kg, pH, AQI, NPK), and brand/program acronyms (AgriWise, Rakshak AI, PM-KISAN, PMFBY, ICAR, KCC, eNAM, APMC, GPS) accurate.\n"
            f"3. Keep UI labels concise so buttons and table headers fit cleanly.\n"
            f"Input JSON:\n{json.dumps(missing, ensure_ascii=False)}"
        )

        raw_output = ""
        provider_used = "unavailable"

        def _extract_json_array(raw_str: str) -> Optional[List[str]]:
            cleaned = (raw_str or "").strip()
            if "```" in cleaned:
                cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", cleaned, flags=re.MULTILINE).strip()
            start = cleaned.find("[")
            end = cleaned.rfind("]")
            if start != -1 and end > start:
                cleaned = cleaned[start : end + 1]
            try:
                parsed = json.loads(cleaned)
                if isinstance(parsed, list):
                    return [str(x) for x in parsed]
            except Exception:
                return None
            return None

        if gemini_key:
            base_urls = (
                [
                    f"https://aiplatform.googleapis.com/v1/publishers/google/models/{{model}}:generateContent?key={gemini_key}",
                    f"https://generativelanguage.googleapis.com/v1beta/models/{{model}}:generateContent?key={gemini_key}",
                ]
                if gemini_key.startswith("AQ.")
                else [f"https://generativelanguage.googleapis.com/v1beta/models/{{model}}:generateContent?key={gemini_key}"]
            )
            for gem_model in (os.getenv("GEMINI_MODEL", "gemini-2.0-flash"), "gemini-2.5-flash"):
                if raw_output or getattr(self, "_gemini_suspended", False):
                    break
                for url_tpl in base_urls:
                    try:
                        resp = requests.post(
                            url_tpl.format(model=gem_model),
                            json={
                                "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                                "generationConfig": {"temperature": 0.1, "maxOutputTokens": 2048},
                            },
                            timeout=10,
                        )
                        if resp.status_code == 200:
                            cands = resp.json().get("candidates", [])
                            if cands:
                                parts = cands[0].get("content", {}).get("parts", [])
                                raw_output = "".join(p.get("text", "") for p in parts).strip()
                                if raw_output:
                                    provider_used = f"gemini:{gem_model}"
                                    break
                        elif resp.status_code == 403 and "suspended" in resp.text.lower():
                            self._gemini_suspended = True
                            break
                    except Exception:
                        pass

        if not raw_output and (groq_key or openrouter_key or openai_key):
            ep = (
                "https://api.groq.com/openai/v1/chat/completions"
                if groq_key
                else ("https://openrouter.ai/api/v1/chat/completions" if openrouter_key else "https://api.openai.com/v1/chat/completions")
            )
            key = groq_key or openrouter_key or openai_key
            mdl = (
                os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
                if groq_key
                else (os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free") if openrouter_key else os.getenv("OPENAI_MODEL", "gpt-4o-mini"))
            )
            try:
                resp = requests.post(
                    ep,
                    headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
                    json={"model": mdl, "messages": [{"role": "user", "content": prompt}], "temperature": 0.1, "max_tokens": 2048},
                    timeout=12,
                )
                if resp.status_code == 200:
                    choices = resp.json().get("choices", [])
                    if choices:
                        raw_output = (choices[0].get("message", {}).get("content") or "").strip()
                        if raw_output:
                            provider_used = "cloud_llm"
            except Exception:
                pass

        parsed_list = _extract_json_array(raw_output)
        if parsed_list and len(parsed_list) == len(missing):
            for orig, tr in zip(missing, parsed_list):
                clean_tr = (tr or "").strip() or orig
                self._translation_cache[(lang_code, orig)] = clean_tr
                result[orig] = clean_tr

        return {"target_lang": lang_code, "translations": result, "provider": provider_used}


rag_service = RAGAssistantService()
