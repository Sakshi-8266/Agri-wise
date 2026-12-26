import { translations } from './translations';

/**
 * Rich UI phrase & pattern dictionary across Indian languages.
 * Combines keys from translations.js with comprehensive domain labels
 * across Weather, Crop Advisory, Disease Scanner, Marketplace, Orders, FPO, Admin & Delivery.
 */
const EXTRA_PHRASES = {
  // Navigation, Layout & Common Controls
  'Dashboard': { hi: 'डैशबोर्ड', gu: 'ડેશબોર્ડ', pa: 'ਡੈਸ਼ਬੋਰਡ', mr: 'डॅशबोर्ड', te: 'డ్యాష్‌బోర్డ్', ta: 'முகப்பு', bn: 'ড্যাশবোর্ড', kn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', ml: 'ഡാഷ്‌ബോർഡ്', or: 'ଡ୍ୟାସବୋର୍ଡ' },
  'Farms & Crops': { hi: 'खेत और फसलें', gu: 'ખેતરો અને પાક', pa: 'ਖੇਤ ਅਤੇ ਫ਼ਸਲਾਂ', mr: 'शेत आणि पिके', te: 'పొలాలు & పంటలు', ta: 'பண்ணைகள் & பயிர்கள்', bn: 'খামার ও ফসল', kn: 'ಕೃಷಿಭೂಮಿ ಮತ್ತು ಬೆಳೆಗಳು', ml: 'കൃഷിയിടങ്ങളും വിളകളും', or: 'ଚାଷଜମି ଓ ଫସଲ' },
  'Crop Advisory': { hi: 'फसल परामर्श', gu: 'પાક સલાહ', pa: 'ਫ਼ਸਲ ਸਲਾਹ', mr: 'पीक सल्ला', te: 'పంట సలహా', ta: 'பயிர் ஆலோசனை', bn: 'ফসল পরামর্শ', kn: 'ಬೆಳೆ ಸಲಹೆ', ml: 'വിള ഉപദേശം', or: 'ଫସଲ ପରାମର୍ଶ' },
  'Disease Scanner': { hi: 'रोग पहचान स्कैनर', gu: 'રોગ સ્કેનર', pa: 'ਰੋਗ ਸਕੈਨਰ', mr: 'रोग स्कॅनर', te: 'వ్యాధి స్కానర్', ta: 'நோய் கண்டறிதல்', bn: 'রোগ স্ক্যানার', kn: 'ರೋಗ ಸ್ಕ್ಯಾನರ್', ml: 'രോഗ നിർണ്ണയം', or: 'ରୋଗ ସ୍କାନର୍' },
  'Weather & Soil': { hi: 'मौसम और मिट्टी', gu: 'હવામાન અને માટી', pa: 'ਮੌਸਮ ਅਤੇ ਮਿੱਟੀ', mr: 'हवामान आणि माती', te: 'వాతావరణం & నేల', ta: 'வானிலை & மண்', bn: 'আবহাওয়া ও মাটি', kn: 'ಹವಾಮಾನ ಮತ್ತು ಮಣ್ಣು', ml: 'കാലാവസ്ഥയും മണ്ണും', or: 'ପାଣିପାଗ ଓ ମାଟି' },
  'Demand Forecast': { hi: 'मांग पूर्वानुमान', gu: 'માંગની આગાહી', pa: 'ਮੰਗ ਪੂਰਵ-ਅਨੁਮਾਨ', mr: 'मागणी अंदाज', te: 'డిమాండ్ అంచనా', ta: 'தேவை முன்னறிவிப்பு', bn: 'চাহিদা পূর্বাভাস', kn: 'ಬೇಡಿಕೆ ಮುನ್ಸೂಚನೆ', ml: 'ഡിമാൻഡ് പ്രവചനം', or: 'ଚାହିଦା ପୂର୍ବାନୁମାନ' },
  'Produce Listings': { hi: 'उपज सूचियाँ', gu: 'ઉપજ યાદી', pa: 'ਉਪਜ ਸੂਚੀਆਂ', mr: 'उत्पादन यादी', te: 'ఉత్పత్తి జాబితాలు', ta: 'விளைபொருள் பட்டியல்', bn: 'ফসলের তালিকা', kn: 'ಉತ್ಪನ್ನ ಪಟ್ಟಿಗಳು', ml: 'ഉൽപ്പന്ന പട്ടികകൾ', or: 'ଉତ୍ପାଦ ତାଲିକା' },
  'Create a Product': { hi: 'नया उत्पाद जोड़ें', gu: 'નવું ઉત્પાદન ઉમેરો', pa: 'ਨਵਾਂ ਉਤਪਾਦ ਬਣਾਓ', mr: 'नवीन उत्पादन जोडा', te: 'కొత్త ఉత్పత్తిని జోడించండి', ta: 'புதிய பொருளைச் சேர்க்கவும்', bn: 'নতুন পণ্য যোগ করুন', kn: 'ಹೊಸ ಉತ್ಪನ್ನ ಸೇರಿಸಿ', ml: 'പുതിയ ഉൽപ്പന്നം ചേർക്കുക', or: 'ନୂଆ ଉତ୍ପାଦ ଯୋଡ଼ନ୍ତୁ' },
  'Orders Received': { hi: 'प्राप्त ऑर्डर', gu: 'મળેલા ઓર્ડર', pa: 'ਪ੍ਰਾਪਤ ਆਰਡਰ', mr: 'प्राप्त ऑर्डर्स', te: 'వచ్చిన ఆర్డర్లు', ta: 'பெறப்பட்ட ஆர்டர்கள்', bn: 'প্রাপ্ত অর্ডার', kn: 'ಸ್ವೀಕರಿಸಿದ ಆರ್ಡರ್‌ಗಳು', ml: 'ലഭിച്ച ഓർഡറുകൾ', or: 'ପ୍ରାପ୍ତ ଅର୍ଡର' },
  'Done': { hi: 'पूर्ण', gu: 'પૂર્ણ', pa: 'ਮੁਕੰਮਲ', mr: 'पूर्ण', te: 'పూర్తయింది', ta: 'முடிந்தது', bn: 'সম্পন্ন', kn: 'ಮುಗಿಯಿತು', ml: 'പൂർത്തിയായി', or: 'ସମ୍ପୂର୍ଣ୍ণ' },
  'Save': { hi: 'सहेजें', gu: 'સાચવો', pa: 'ਸੰਭਾਲੋ', mr: 'जतन करा', te: 'సేవ్ చేయండి', ta: 'சேமி', bn: 'সংরক্ষণ করুন', kn: 'ಉಳಿಸಿ', ml: 'സേവ് ചെയ്യുക', or: 'ସଂରକ୍ଷଣ କରନ୍ତୁ' },
  'Cancel': { hi: 'रद्द करें', gu: 'રદ કરો', pa: 'ਰੱਦ ਕਰੋ', mr: 'रद्द करा', te: 'రద్దు చేయండి', ta: 'ரத்து செய்', bn: 'বাতিল করুন', kn: 'ರದ್ದುಮಾಡಿ', ml: 'റദ്ദാക്കുക', or: 'ବାତିଲ କରନ୍ତୁ' },
  'Retry': { hi: 'पुनः प्रयास करें', gu: 'ફરી પ્રયાસ કરો', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', mr: 'पुन्हा प्रयत्न करा', te: 'మళ్ళీ ప్రయత్నించండి', ta: 'மீண்டும் முயற்சிக்கவும்', bn: 'আবার চেষ্টা করুন', kn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', ml: 'വീണ്ടും ശ്രമിക്കുക', or: 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ' },
  'Refresh': { hi: 'रीफ़्रेश करें', gu: 'રિફ્રેશ કરો', pa: 'ਰੀਫ੍ਰੈਸ਼ ਕਰੋ', mr: 'रीफ्रेश करा', te: 'రిఫ్రెష్ చేయండి', ta: 'புதுப்பிக்கவும்', bn: 'রিফ্রেশ করুন', kn: 'ರಿಫ್ರೆಶ್ ಮಾಡಿ', ml: 'പുതുക്കുക', or: 'ରିଫ୍ରେସ୍ କରନ୍ତୁ' },
  'Live Sync': { hi: 'लाइव सिंक', gu: 'લાઇવ સિંક', pa: 'ਲਾਈਵ ਸਿੰਕ', mr: 'लाइव्ह सिंक', te: 'లైవ్ సింక్', ta: 'நேரலை ஒத்திசைவு', bn: 'লাইভ সিঙ্ক', kn: 'ಲೈವ್ ಸಿಂಕ್', ml: 'ലൈവ് സിങ്ക്', or: 'ଲାଇଭ୍ ସିଙ୍କ୍' },
  'Role:': { hi: 'भूमिका:', gu: 'ભૂમिका:', pa: 'ਭੂਮਿਕਾ:', mr: 'भूमिका:', te: 'పాత్ర:', ta: 'பங்கு:', bn: 'ভূমিকা:', kn: 'ಪಾತ್ರ:', ml: 'പങ്ക്:', or: 'ଭୂମିକା:' },
  'Session Active': { hi: 'सत्र सक्रिय', gu: 'સત્ર સક્રિય', pa: 'ਸੈਸ਼ਨ ਸਰਗਰਮ', mr: 'सत्र सक्रिय', te: 'సెషన్ యాక్టివ్', ta: 'அமர்வு செயலில்', bn: 'সেশন সক্রিয়', kn: 'ಅಧಿವೇಶನ ಸಕ್ರಿಯ', ml: 'സെഷൻ സജീവം', or: 'ସେସନ୍ ସକ୍ରିୟ' },
  'Enterprise Agricultural Intelligence Platform': { hi: 'एंटरप्राइज़ कृषि बुद्धिमत्ता प्लेटफ़ॉर्म', gu: 'એન્ટરપ્રાઇઝ કૃષિ ઇન્ટેલિજન્સ પ્લેટફોર્મ', mr: 'एंटरप्राइझ कृषी इंटेलिजन्स प्लॅटफॉर्म' },
  'Real-time Agronomy & Telemetry Network': { hi: 'वास्तविक समय कृषि विज्ञान और टेलीमेट्री नेटवर्क', gu: 'રીઅલ-ટાઇમ કૃષિ વિજ્ઞાન અને ટેલિમેટ્રી નેટવर्क', mr: 'रिअल-टाइम कृषीशास्त्र आणि टेलिमेट्री नेटवर्क' },
  'Smart Agriculture, Farm Records & Market Intelligence': { hi: 'स्मार्ट कृषि, खेत अभिलेख और मंडी बुद्धिमत्ता' },
  'Change': { hi: 'बदलें', gu: 'બદલો', pa: 'ਬਦਲੋ', mr: 'बदला', te: 'మార్చండి', ta: 'மாற்று', bn: 'পরিবর্তন করুন', kn: 'ಬದಲಿಸಿ', ml: 'മാറ്റുക', or: 'ପରିବର୍ତ୍ତନ କରନ୍ତୁ' },
  'GPS': { hi: 'जीपीएस', gu: 'જીપીએસ', pa: 'ਜੀਪੀਐਸ', mr: 'जीपीएस' },

  // Weather Center & Google Weather Widget
  'Now': { hi: 'अभी', gu: 'અત્યારે', pa: 'ਹੁਣ', mr: 'आता', te: 'ఇప్పుడు', ta: 'இப்போது', bn: 'এখন', kn: 'ಈಗ', ml: 'ഇപ്പോൾ', or: 'ବର୍ତ୍ତମାନ' },
  'Weather': { hi: 'मौसम', gu: 'હવામાન', pa: 'ਮੌਸਮ', mr: 'हवामान', te: 'వాతావరణం', ta: 'வானிலை', bn: 'আবহাওয়া', kn: 'ಹವಾಮಾನ', ml: 'കാലാവസ്ഥ', or: 'ପାଣିପାଗ' },
  'Precipitation': { hi: 'वर्षा संभावना', gu: 'વરસાદ', pa: 'ਮੀਂਹ', mr: 'पाऊस', te: 'వర్షపాతం', ta: 'மழைப்பொழிவு', bn: 'বৃষ্টিপাত', kn: 'ಮಳೆ', ml: 'മഴ', or: 'ବର୍ଷା' },
  'Wind': { hi: 'हवा', gu: 'પવન', pa: 'ਹਵਾ', mr: 'वारा', te: 'గాలి', ta: 'காற்று', bn: 'বাতাস', kn: 'ಗಾಳಿ', ml: 'കാറ്റ്', or: 'ପବନ' },
  'Humidity': { hi: 'नमी (आर्द्रता)', gu: 'ભેજ', pa: 'ਨਮੀ', mr: 'आर्द्रता', te: 'తేమ', ta: 'ஈரப்பதம்', bn: 'আর্দ্রতা', kn: 'ತೇವಾಂಶ', ml: 'ഈർപ്പം', or: 'ଆର୍ଦ୍ରता' },
  'Air quality': { hi: 'वायु गुणवत्ता', gu: 'હવાની ગુણવત્તા', pa: 'ਹਵਾ ਦੀ ਗੁਣਵੱਤਾ', mr: 'हवेची गुणवत्ता', te: 'గాలి నాణ్యత', ta: 'காற்றின் தரம்', bn: 'বায়ুর মান', kn: 'ಗಾಳಿಯ ಗುಣಮಟ್ಟ', ml: 'വായുവിന്റെ ഗുണനിലവാരം', or: 'ବାୟୁ ଗୁଣବତ୍ତା' },
  'Clear sky': { hi: 'साफ़ आसमान', gu: 'સ્વચ્છ આકાશ', pa: 'ਸਾਫ਼ ਅਸਮਾਨ', mr: 'निरभ्र आकाश', te: 'నిర్మలమైన ఆకాశం', ta: 'தெளிவான வானம்', bn: 'পরিষ্কার আকাশ', kn: 'ಶುಭ್ರ ಆಕಾಶ', ml: 'തെളിഞ്ഞ ആകാശം', or: 'ନିର୍ମଳ ଆକାଶ' },
  'Clear night sky': { hi: 'साफ़ रात', gu: 'સ્વચ્છ રાત્રિ', pa: 'ਸਾਫ਼ ਰਾਤ', mr: 'निरभ्र रात्र', te: 'నిర్మలమైన రాత్రి', ta: 'தெளிவான இரவு', bn: 'পরিষ্কার রাত', kn: 'ಶುಭ್ರ ರಾತ್ರಿ', ml: 'തെളിഞ്ഞ രാത്രി', or: 'ନିର୍ମଳ ରାତି' },
  'Partly cloudy': { hi: 'आंशिक बादल', gu: 'આંશિક વાદળછાયું', pa: 'ਅੰਸ਼ਕ ਬੱਦਲਵਾਈ', mr: 'अंशतः ढगाळ', te: 'పాక్షికంగా మేఘావృతం', ta: 'பகுதியளவு மேகமூட்டம்', bn: 'আংশিক মেঘলা', kn: 'ಭಾಗಶಃ ಮೋಡ', ml: 'ഭാഗികമായി മേഘാവൃതം', or: 'ଆଂଶିକ ମେଘୁଆ' },
  'Overcast': { hi: 'घने बादल', gu: 'વાદળછાયું', pa: 'ਬੱਦਲਵਾਈ', mr: 'ढगाळ', te: 'మేఘావృతం', ta: 'மேகமூட்டம்', bn: 'মেঘলা', kn: 'ಮೋಡ ಕವಿದ ವಾತಾವರಣ', ml: 'മേഘാവൃതം', or: 'ମେଘୁଆ' },
  'Light rain': { hi: 'हल्की बारिश', gu: 'હળવો વરસાદ', pa: 'ਹਲਕਾ ਮੀਂਹ', mr: 'हलका पाऊस', te: 'తేలికపాటి వర్షం', ta: 'லேசான மழை', bn: 'হালকা বৃষ্টি', kn: 'ತುಂತುರು ಮಳೆ', ml: 'നേരിയ മഴ', or: 'ହାଲୁକା ବର୍ଷା' },
  'Moderate rain': { hi: 'मध्यम बारिश', gu: 'મધ્યમ વરસાદ', pa: 'ਦਰਮਿਆਨਾ ਮੀਂਹ', mr: 'मध्यम पाऊस', te: 'మోస్తరు వర్షం', ta: 'மிதமான மழை', bn: 'মাঝারি বৃষ্টি', kn: 'ಸಾಧಾರಣ ಮಳೆ', ml: 'മിതമായ മഴ', or: 'ମଧ୍ୟମ ବର୍ଷା' },
  'Heavy rain': { hi: 'तेज़ बारिश', gu: 'ભારે વરસાદ', pa: 'ਭਾਰੀ ਮੀਂਹ', mr: 'मुसळधार पाऊस', te: 'భారీ వర్షం', ta: 'கனமழை', bn: 'ভারী বৃষ্টি', kn: 'ಭಾರಿ ಮಳೆ', ml: 'കനത്ത മഴ', or: 'ପ୍ରବଳ ବର୍ଷା' },
  'Thunderstorm': { hi: 'आंधी-तूफ़ान', gu: 'વાવાઝોડું', pa: 'ਤੂਫ਼ਾਨ', mr: 'वादळी पाऊस', te: 'ఉరుములతో కూడిన వర్షం', ta: 'இடியுடன் மழை', bn: 'বজ্রবৃষ্টি', kn: 'ಗುಡುಗು ಸಹಿತ ಮಳೆ', ml: 'ഇടിമിന്നലോട് കൂടിയ മഴ', or: 'ବଜ୍ରପାତ ସହ ବର୍ଷା' },
  'Good air quality': { hi: 'अच्छी वायु गुणवत्ता', gu: 'સારી હવાની ગુણવત્તા', mr: 'चांगली हवा' },
  'Moderate air quality': { hi: 'मध्यम वायु गुणवत्ता', gu: 'મધ્યમ હવાની ગુણવત્તા', mr: 'मध्यम हवा', te: 'మధ్యస్థ గాలి నాణ్యత', ta: 'மிதமான காற்றின் தரம்', bn: 'মাঝারি বায়ুর মান' },
  'Poor air quality': { hi: 'खराब वायु गुणवत्ता', gu: 'ખરાબ હવાની ગુણવત્તા', mr: 'खराब हवा' },
  '7-Day & Hourly Forecast': { hi: '7-दिन और प्रति घंटा पूर्वानुमान', gu: '7-દિવસ અને કલાકદીઠ આગાહી', pa: '7-ਦਿਨ ਅਤੇ ਘੰਟਾਵਾਰ ਪੂਰਵ-ਅਨੁਮਾਨ', mr: '7-दिवस आणि तासाचा अंदाज', te: '7-రోజుల & గంటల వారీ వాతావరణం', ta: '7-நாள் & மணிநேர வானிலை', bn: '৭-দিনের ও ঘণ্টাভিত্তিক পূর্বাভাস' },
  'Sun': { hi: 'रवि', gu: 'રવિ', pa: 'ਐਤ', mr: 'रवि', te: 'ఆది', ta: 'ஞாயி', bn: 'রবি', kn: 'ಭಾನು', ml: 'ഞായർ', or: 'ରବି' },
  'Mon': { hi: 'सोम', gu: 'સોમ', pa: 'ਸੋਮ', mr: 'सोम', te: 'సోమ', ta: 'திங்', bn: 'সোম', kn: 'ಸೋಮ', ml: 'തിങ്കൾ', or: 'ସୋମ' },
  'Tue': { hi: 'मंगल', gu: 'મંગળ', pa: 'ਮੰਗਲ', mr: 'मंगळ', te: 'మంగళ', ta: 'செவ்', bn: 'মঙ্গল', kn: 'ಮಂಗಳ', ml: 'ചൊവ്വ', or: 'ମଙ୍ଗଳ' },
  'Wed': { hi: 'बुध', gu: 'બુધ', pa: 'ਬੁੱਧ', mr: 'बुध', te: 'బుధ', ta: 'புதன்', bn: 'বুধ', kn: 'ಬುಧ', ml: 'ബുധൻ', or: 'ବୁଧ' },
  'Thu': { hi: 'गुरु', gu: 'ગુરુ', pa: 'ਵੀਰ', mr: 'गुरु', te: 'గురు', ta: 'வியா', bn: 'বৃহ', kn: 'ಗುರು', ml: 'വ്യാഴം', or: 'ଗୁରୁ' },
  'Fri': { hi: 'शुक्र', gu: 'શુક્ર', pa: 'ਸ਼ੁੱਕਰ', mr: 'शुक्र', te: 'శుక్ర', ta: 'வெள்', bn: 'শুক্র', kn: 'ಶುಕ್ರ', ml: 'വെള്ളി', or: 'ଶୁକ୍ର' },
  'Sat': { hi: 'शनि', gu: 'શનિ', pa: 'ਸ਼ਨੀ', mr: 'शनि', te: 'శని', ta: 'சனி', bn: 'শনি', kn: 'ಶನಿ', ml: 'ശനി', or: 'ଶନି' },

  // Logout Modal & Profile Modal
  'Confirm Session Termination': { hi: 'सत्र समाप्त करने की पुष्टि करें', gu: 'સત્ર સમાપ્ત કરવાની પુષ્ટિ કરો', mr: 'सत्र समाप्त करण्याची पुष्टी करा' },
  'Agri-Wise Field Desk Security': { hi: 'एग्री-वाइज़ फील्ड डेस्क सुरक्षा', gu: 'એગ્રી-વાઇઝ ફીલ્ડ ડેસ્ક સુરક્ષા', mr: 'ॲग्री-वाइज फील्ड डेस्क सुरक्षा' },
  'Yes, Log Out of Session': { hi: 'हाँ, सत्र से लॉग आउट करें', gu: 'હા, સત્રમાંથી લૉગ આઉટ કરો', mr: 'होय, सत्रातून लॉग आउट करा' },
  'Cancel & Stay on Dashboard': { hi: 'रद्द करें और डैशबोर्ड पर रहें', gu: 'રદ કરો અને ડેશબોર્ડ પર રહો', mr: 'रद्द करा आणि डॅशबोर्डवर राहा' },
  'Are you sure you want to end your active workspace session? Any unsaved form drafts or temporary uploads will be cleared.': {
    hi: 'क्या आप वाकई अपना सक्रिय कार्यक्षेत्र सत्र समाप्त करना चाहते हैं? सहेजे न गए फॉर्म ड्राफ्ट या अस्थायी अपलोड हटा दिए जाएंगे।',
    gu: 'શું તમે ખરેખર તમારું સક્રિય સત્ર સમાપ્ત કરવા માંગો છો? સાચવેલા ન હોય તેવા ફોર્મ ડ્રાફ્ટ્સ અથવા અસ્થાયી અપલોડ્સ દૂર કરવામાં આવશે.',
    mr: 'तुम्हाला खरोखर तुमचे सक्रिय सत्र समाप्त करायचे आहे का? जतन न केलेले फॉर्म मसुदे किंवा तात्पुरते अपलोड काढले जातील.',
  },

  // Rakshak AI & Voice Copilot
  'Chat Advisor': { hi: 'चैट सलाहकार', gu: 'ચેટ સલાહકાર', pa: 'ਚੈਟ ਸਲਾਹਕਾਰ', mr: 'चॅट सल्लागार', te: 'చాట్ సలహాదారు', ta: 'அரட்டை ஆலோசகர்', bn: 'চ্যাট পরামর্শদাতা' },
  'Voice Copilot': { hi: 'वॉयस कोपायलट', gu: 'વોઇસ કોપાયલટ', pa: 'ਵੌਇਸ ਕੋਪਾਇਲਟ', mr: 'व्हॉईस कोपायलट', te: 'వాయిస్ కోపైలట్', ta: 'குரல் உதவியாளர்', bn: 'ভয়েস কোপাইলট' },
  'Rakshak AI Copilot': { hi: 'रक्षक AI कोपायलट', gu: 'રક્ષક AI કોપાયલટ', mr: 'रक्षक AI कोपायलट' },
  'Gemini & Sarvam Voice': { hi: 'जेमिनी और सर्वम वॉयस', gu: 'જેમિની અને સર્વમ વોઇસ', mr: 'जेमिनी आणि सर्वम व्हॉईस' },
  'AI Key': { hi: 'AI कुंजी', gu: 'AI કી', mr: 'AI की' },
  'Ask about any crop, weather, price...': { hi: 'किसी भी फसल, मौसम या मंडी भाव के बारे में पूछें...', gu: 'કોઈપણ પાક, હવામાન કે ભાવ વિશે પૂછો...', mr: 'कोणत्याही पिकाबद्दल, हवामानाबद्दल किंवा भावाबद्दल विचारा...' },

  // Additional common dashboard / crop / market headings
  'Agricultural Decision & Operations Overview': { hi: 'कृषि निर्णय एवं संचालन अवलोकन', gu: 'કૃષિ નિર્ણય અને કામગીरी વિહંગાવલોકन', mr: 'कृषी निर्णय आणि कामकाज आढावा' },
  'Crop & Weather Recommendations': { hi: 'फसल और मौसम सिफारिशें', gu: 'પાક અને હવામાન ભલામણો', mr: 'पीक आणि हवामान शिफारसी' },
  'Smart Advisory Engine': { hi: 'स्मार्ट सलाह इंजन', gu: 'સ્માર્ટ સલાહ એન્જિન', mr: 'स्मार्ट सल्ला इंजिन' },
  'Weather & Soil Telemetry Center': { hi: 'मौसम और मृदा टेलीमेट्री केंद्र', gu: 'હવામાન અને જમીન ટેલિમેટ્રી કેન્દ્ર', mr: 'हवामान आणि माती टेलिमेट्री केंद्र' },
  'AI Crop Recommendation Engine': { hi: 'AI फसल अनुशंसा इंजन', gu: 'AI પાક ભલામણ એન્જિન', mr: 'AI पीक शिफारस इंजिन' },
  'Computer Vision Crop Disease Scanner': { hi: 'कंप्यूटर विज़न फसल रोग स्कैनर', gu: 'કમ્પ્યુટર વિઝન પાક રોગ સ્કેનर', mr: 'कॉम्प्युटर व्हिजन पीक रोग स्कॅनर' },
  'Farm & Cultivation Management': { hi: 'खेत एवं खेती प्रबंधन', gu: 'ખેતર અને ખેતી વ્યવસ્થાપન', mr: 'शेत आणि लागवड व्यवस्थापन' },
  'India Agricultural Interactive Map': { hi: 'भारत कृषि इंटरैक्टिव मानचित्र', gu: 'ભારત કૃષિ ઇન્ટરેક્ટિવ નકશો', mr: 'भारत कृषी संवादात्मक नकाशा' },
};

// Build fast lookup map: English string -> { langCode: translatedString }
const STATIC_MAP = new Map();

function addMapping(enText, langCode, translatedText) {
  if (!enText || !translatedText || typeof enText !== 'string' || typeof translatedText !== 'string') return;
  const key = enText.trim();
  if (!key) return;
  let entry = STATIC_MAP.get(key);
  if (!entry) {
    entry = {};
    STATIC_MAP.set(key, entry);
  }
  entry[langCode] = translatedText.trim();
}

// Auto-ingest every English -> regional language pair from translations.js
(function buildFromTranslations() {
  const enObj = translations?.en;
  if (!enObj) return;

  const langCodes = Object.keys(translations).filter((c) => c !== 'en');
  const walk = (enNode, path) => {
    if (!enNode || typeof enNode !== 'object') return;
    for (const [k, v] of Object.entries(enNode)) {
      const nextPath = [...path, k];
      if (typeof v === 'string') {
        for (const code of langCodes) {
          let cur = translations[code];
          for (const p of nextPath) {
            cur = cur && typeof cur === 'object' ? cur[p] : undefined;
          }
          if (typeof cur === 'string' && cur.trim()) {
            addMapping(v, code, cur);
          }
        }
      } else if (v && typeof v === 'object') {
        walk(v, nextPath);
      }
    }
  };
  walk(enObj, []);

  for (const [enStr, langMap] of Object.entries(EXTRA_PHRASES)) {
    for (const [code, trStr] of Object.entries(langMap)) {
      addMapping(enStr, code, trStr);
    }
  }
})();

export function lookupExactStatic(text, langCode) {
  if (!text || langCode === 'en') return null;
  const entry = STATIC_MAP.get(text.trim());
  if (entry && entry[langCode]) return entry[langCode];
  return null;
}

/**
 * Resolves static dictionary phrases + structured composite strings like:
 * - "Feels like 17°"
 * - "7-Day & Hourly Forecast • Meerut"
 * - "Precipitation • 0%"
 * - "Wind • 5 kph"
 * - "Humidity • 86%"
 * - "Air quality • 186 • Moderate air quality"
 */
export function lookupStaticOrPattern(text, langCode, dynamicCache = {}) {
  if (!text || langCode === 'en') return text;
  const trimmed = text.trim();
  if (!trimmed) return text;

  // 1. Direct exact hit (static dictionary or dynamic cache)
  const direct = lookupExactStatic(trimmed, langCode) || dynamicCache[trimmed];
  if (direct) return direct;

  // 2. "Feels like 17°" pattern
  const feelsMatch = trimmed.match(/^Feels like\s+(.+)$/i);
  if (feelsMatch) {
    const labelMap = {
      hi: 'महसूस तापमान',
      gu: 'અનુભવાતું તાપમાન',
      pa: 'ਮਹਿਸੂਸ ਹੁੰਦਾ',
      mr: 'जाणवणारे तापमान',
      te: 'అనిపించేది',
      ta: 'உணரப்படும் வெப்பநிலை',
      bn: 'অনুভূত তাপমাত্রা',
      kn: 'ಅನಿಸುವಿಕೆ',
      ml: 'അനുഭവപ്പെടുന്നത്',
      or: 'ଅନୁଭୂତ ତାପମାତ्रा',
    };
    const lbl = labelMap[langCode] || dynamicCache['Feels like'];
    if (lbl) return `${lbl} ${feelsMatch[1]}`;
  }

  // 3. Composite segments joined by " • " (bullet separator)
  if (trimmed.includes(' • ')) {
    const parts = trimmed.split(' • ');
    let anyTranslated = false;
    const mapped = parts.map((part) => {
      const p = part.trim();
      const sub = lookupExactStatic(p, langCode) || dynamicCache[p];
      if (sub) {
        anyTranslated = true;
        return sub;
      }
      return p;
    });
    if (anyTranslated) {
      return mapped.join(' • ');
    }
  }

  return null;
}

export function shouldSkipTextForTranslation(raw) {
  if (!raw || typeof raw !== 'string') return true;
  const s = raw.trim();
  if (s.length < 2) return true;
  if (!/[a-zA-Z]{2,}/.test(s)) return true; // must contain at least 2 ASCII letters (already localized or numeric/symbolic)
  if (/^https?:\/\//i.test(s)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return true; // email
  if (/^\+?\d[\d\s\-()]{5,}$/.test(s)) return true; // phone number
  if (/^\d{1,2}(:\d{2})?\s*(AM|PM)$/i.test(s)) return true; // e.g. 10 PM
  if (/^\d+(\.\d+)?\s*(°[CF]?|%|mm|kph|km\/h|pH|USD|INR|MB|KB)$/i.test(s)) return true;
  if (/^\d+(\.\d+)?°[NS],?\s*\d+(\.\d+)?°[EW]$/i.test(s)) return true; // GPS coords
  if (/^(agriwise|FIELD DESK|AgriWise|Rakshak AI|AI|EN|EN\s*\/\s*HI|OK|GPS|OTP|KYC|NPK|ICAR|PM-KISAN|PMFBY|KCC|eNAM|APMC|AQI|PM2\.5|PM10)$/i.test(s)) return true;
  return false;
}
