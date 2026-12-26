export type Language = 'en' | 'te' | 'hi';

export interface Translations {
  appSubtitle: string;
  searchHeading: string;
  searchPlaceholder: string;
  findBtn: string;
  findingBtn: string;
  addPointsHeading: string;
  tabMap: string;
  tabText: string;
  tabCsv: string;
  markCorner: string;
  pauseTap: string;
  loadSample: string;
  undo: string;
  redo: string;
  clearPoints: string;
  resultHeading: string;
  fenceLength: string;
  enclosedArea: string;
  cornersLabel: string;
  gateTapHint: string;
  removeGate: string;
  honestyTitle: string;
  honestyBody: string;
  materialsHeading: string;
  fenceType: string;
  terrainSlope: string;
  wireRows: string;
  postSpacing: string;
  wastage: string;
  localRates: string;
  sampleRatesBadge: string;
  customRatesBadge: string;
  estimatedTotal: string;
  sendWhatsApp: string;
  getPdf: string;
  savedFarmsHeading: string;
  saveBtn: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appSubtitle: 'Farm boundary planner',
    searchHeading: 'Go to place or coordinates',
    searchPlaceholder: 'Village, town, or 17.385, 78.486',
    findBtn: 'Find',
    findingBtn: 'Finding...',
    addPointsHeading: 'Add points',
    tabMap: 'Tap map',
    tabText: 'Type / paste',
    tabCsv: 'Upload CSV',
    markCorner: 'Mark a corner',
    pauseTap: 'Pause map tap',
    loadSample: 'Load sample farm',
    undo: 'Undo',
    redo: 'Redo',
    clearPoints: 'Clear points',
    resultHeading: 'Fence result',
    fenceLength: 'Fence length',
    enclosedArea: 'Enclosed area',
    cornersLabel: 'corners',
    gateTapHint: 'Tap any yellow fence edge on the map to place a gate.',
    removeGate: 'Remove gate',
    honestyTitle: 'Honesty note:',
    honestyBody:
      'FarmFence draws the shortest closed fence around the marked points. It is not a land survey or a legal boundary. If the field bends inwards, the fence cuts across the bend and may take in a neighbour’s land.',
    materialsHeading: 'Materials & cost',
    fenceType: 'Fence type',
    terrainSlope: 'Terrain / slope',
    wireRows: 'Wire rows',
    postSpacing: 'Post spacing (m)',
    wastage: 'Wastage (%)',
    localRates: 'Local shop rates',
    sampleRatesBadge: 'Sample rates — tap to edit',
    customRatesBadge: 'Custom rates',
    estimatedTotal: 'Estimated total cost',
    sendWhatsApp: 'Send on WhatsApp',
    getPdf: 'Get PDF report',
    savedFarmsHeading: 'Saved farms',
    saveBtn: 'Save',
  },
  te: {
    appSubtitle: 'పొలం కంచె ప్లానర్',
    searchHeading: 'ఊరు లేదా కోఆర్డినేట్లు వెతకండి',
    searchPlaceholder: 'గ్రామం, పట్టణం లేదా 17.385, 78.486',
    findBtn: 'వెతకండి',
    findingBtn: 'వెతుకుతోంది...',
    addPointsHeading: 'మూలలు గుర్తించండి',
    tabMap: 'మ్యాప్ నొక్కండి',
    tabText: 'టైప్ / పేస్ట్',
    tabCsv: 'CSV అప్‌లోడ్',
    markCorner: 'మూల గుర్తించండి',
    pauseTap: 'మ్యాప్ ఆపండి',
    loadSample: 'నమూనా పొలం లోడ్',
    undo: 'వెనక్కి',
    redo: 'ముందుకు',
    clearPoints: 'అన్నీ తొలగించు',
    resultHeading: 'కంచె వివరాలు',
    fenceLength: 'కంచె పొడవు',
    enclosedArea: 'విస్తీర్ణం',
    cornersLabel: 'మూలలు',
    gateTapHint: 'గేటు పెట్టడానికి మ్యాప్‌పై పసుపు గీతను నొక్కండి.',
    removeGate: 'గేటు తీసివేయి',
    honestyTitle: 'గమనిక:',
    honestyBody:
      'FarmFence గుర్తించిన బిందువుల చుట్టూ అతి తక్కువ పొడవు గల కంచెను గీస్తుంది. ఇది భూమి సర్వే లేదా చట్టపరమైన సరిహద్దు కాదు. పొలం లోపలికి వంగి ఉంటే కంచె పక్క భూమిని కలుపుకోవచ్చు.',
    materialsHeading: 'సామగ్రి & ఖర్చు',
    fenceType: 'కంచె రకం',
    terrainSlope: 'భూమి వాలు',
    wireRows: 'తీగ వరుసలు',
    postSpacing: 'స్తంభాల దూరం (మీ)',
    wastage: 'వృథా (%)',
    localRates: 'స్థానిక ధరలు',
    sampleRatesBadge: 'నమూనా ధరలు — మార్చుకోవచ్చు',
    customRatesBadge: 'మీ ధరలు',
    estimatedTotal: 'అంచనా మొత్తం ఖర్చు',
    sendWhatsApp: 'WhatsApp లో పంపండి',
    getPdf: 'PDF రిపోర్ట్',
    savedFarmsHeading: 'సేవ్ చేసిన పొలాలు',
    saveBtn: 'సేవ్',
  },
  hi: {
    appSubtitle: 'खेत बाड़ योजनाकार',
    searchHeading: 'जगह या निर्देशांक खोजें',
    searchPlaceholder: 'गाँव, शहर, या 17.385, 78.486',
    findBtn: 'खोजें',
    findingBtn: 'खोज रहा है...',
    addPointsHeading: 'कोने जोड़ें',
    tabMap: 'मैप पर टैप',
    tabText: 'लिखें / पेस्ट',
    tabCsv: 'CSV अपलोड',
    markCorner: 'कोना चिह्नित करें',
    pauseTap: 'मैप रोकें',
    loadSample: 'नमूना खेत लोड करें',
    undo: 'पीछे',
    redo: 'आगे',
    clearPoints: 'साफ़ करें',
    resultHeading: 'बाड़ का परिणाम',
    fenceLength: 'बाड़ की लंबाई',
    enclosedArea: 'क्षेत्रफल',
    cornersLabel: 'कोने',
    gateTapHint: 'गेट लगाने के लिए मैप पर पीली बाड़ की रेखा को टैप करें।',
    removeGate: 'गेट हटाएँ',
    honestyTitle: 'जरूरी सूचना:',
    honestyBody:
      'FarmFence चिह्नित बिंदुओं के चारों ओर सबसे छोटी बंद बाड़ बनाता है। यह भूमि सर्वेक्षण या कानूनी सीमा नहीं है। यदि खेत अंदर की ओर मुड़ा है, तो बाड़ पड़ोसी की जमीन को छू सकती है।',
    materialsHeading: 'सामग्री और लागत',
    fenceType: 'बाड़ का प्रकार',
    terrainSlope: 'जमीन की ढलान',
    wireRows: 'तार की कतारें',
    postSpacing: 'खंभों की दूरी (मी)',
    wastage: 'बर्बादी (%)',
    localRates: 'स्थानीय दरें',
    sampleRatesBadge: 'नमूना दरें — बदल सकते हैं',
    customRatesBadge: 'आपकी दरें',
    estimatedTotal: 'अनुमानित कुल खर्च',
    sendWhatsApp: 'WhatsApp पर भेजें',
    getPdf: 'PDF रिपोर्ट',
    savedFarmsHeading: 'सहेजे गए खेत',
    saveBtn: 'सहेजें',
  },
};
