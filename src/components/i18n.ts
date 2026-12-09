import type { DeductionsPerQtl, FlipParameter } from "@/engine/types";
import type { Scenario } from "@/lib/scenarios";
import type { CostAssumptions, Freshness, Language, QualityGrade } from "@/schemas/domain";

export interface UiText {
  tagline: string;
  languageLabel: string;
  tellUs: string;
  inputPlaceholder: string;
  inputExample: string;
  read: string;
  reading: string;
  speak: string;
  listening: string;
  voiceUnsupported: string;
  voiceNote: string;
  understood: string;
  checkThis: string;
  stillNeeded: string;
  orFillIn: string;
  crop: string;
  quantity: string;
  qtl: string;
  village: string;
  chooseVillage: string;
  grade: string;
  grades: Record<QualityGrade, string>;
  gradeIsEstimate: string;
  localOffer: string;
  localOfferHint: string;
  sharedTruck: string;
  sharedTruckHint: string;
  poolSize: string;
  verdict: string;
  estNet: string;
  perQtl: string;
  inHand: string;
  trap: string;
  trapLine: (adv: string, short: string) => string;
  deductionsTotal: string;
  noDeductions: string;
  seeDetails: string;
  localCheck: string;
  offerGood: string;
  offerLow: string;
  askAtLeast: string;
  compare: string;
  advertised: string;
  youKeep: string;
  deductions: Record<keyof DeductionsPerQtl, string>;
  flipTitle: string;
  flipIntro: string;
  flipNone: string;
  flipBelow: (v: string) => string;
  flipAbove: (v: string) => string;
  flipAtLeast: (v: string) => string;
  flipAtMost: (v: string) => string;
  flipParams: Record<FlipParameter, string>;
  assumptions: string;
  assumptionsHint: string;
  reset: string;
  sliders: Record<keyof CostAssumptions, string>;
  explanation: string;
  explainAi: string;
  explaining: string;
  byAi: string;
  byTemplate: string;
  aiRejected: string;
  aiFailed: string;
  aiOff: string;
  share: string;
  copy: string;
  copied: string;
  whatsapp: string;
  sourceDemo: string;
  sourceLive: string;
  liveFallback: string;
  freshness: Record<Freshness, string>;
  daysOld: (n: number) => string;
  asOf: string;
  km: string;
  loading: string;
  noData: string;
  fixInputs: string;
  footer: string;
  tryCase: string;
  scenarios: Record<Scenario["id"], string>;
  referencePrice: string;
  estimateTag: string;
  option: string;
  waterfallTitle: string;
  waterfallHint: string;
  axisNote: string;
  yourNet: string;
  compareWith: string;
  flipPoint: string;
  flipNear: string;
  flipMarker: string;
  winsIf: (runner: string) => string;
  moreFlips: (n: number) => string;
  listeningHint: string;
}

const en: UiText = {
  tagline: "What you actually take home, not just the mandi price.",
  languageLabel: "Language",
  tellUs: "Tell us what you're selling",
  inputPlaceholder: "e.g. 50 quintal soybean from Ausa, local offer 4150",
  inputExample: "Try: 50 quintal soybean Ausa se, local offer 4150",
  read: "Read",
  reading: "Reading…",
  speak: "Speak",
  listening: "Listening… tap to stop",
  voiceUnsupported: "Voice input isn't available in this browser. Please type instead.",
  voiceNote: "Voice uses your browser's speech service.",
  understood: "We understood (tap a field below to change it):",
  checkThis: "check",
  stillNeeded: "Still needed:",
  orFillIn: "Your details",
  crop: "Crop",
  quantity: "Your lot",
  qtl: "qtl",
  village: "Selling from",
  chooseVillage: "Choose village / taluka",
  grade: "Quality",
  grades: { FAQ: "Good (FAQ)", AVERAGE: "Average / slight moisture", BELOW_AVERAGE: "Below average" },
  gradeIsEstimate: "Your own estimate. Lower grades sell closer to the day's minimum price.",
  localOffer: "Local buyer / adatiya offer (₹/qtl)",
  localOfferHint: "Optional. We'll tell you if it's worth taking.",
  sharedTruck: "Share a truck with other farmers / FPO",
  sharedTruckHint: "Truck cost is split by quintals.",
  poolSize: "Total qtl on the shared truck (incl. yours)",
  verdict: "Best option",
  estNet: "Estimated net",
  perQtl: "/qtl",
  inHand: "in hand",
  trap: "Price trap",
  trapLine: (adv, short) => `shows ${adv}/qtl more, but you take home ${short} less.`,
  deductionsTotal: "Costs",
  noDeductions: "No transport or mandi costs (buyer collects)",
  seeDetails: "Details",
  localCheck: "Local offer check",
  offerGood: "Take it: it beats the best mandi.",
  offerLow: "Too low.",
  askAtLeast: "Ask for at least",
  compare: "Where the money goes",
  advertised: "Advertised",
  youKeep: "You keep",
  deductions: {
    gradeAdjustment: "Grade",
    transitShrinkage: "Weight loss",
    commission: "Commission",
    mandiCess: "Cess",
    hamali: "Hamali",
    freight: "Freight",
  },
  flipTitle: "What would change the answer",
  flipIntro: "changes only if:",
  flipNone: "No single change within normal ranges would change the answer.",
  flipBelow: (v) => `below ${v}`,
  flipAbove: (v) => `above ${v}`,
  flipAtLeast: (v) => `${v} or more`,
  flipAtMost: (v) => `${v} or less`,
  flipParams: {
    vehicleRatePerKm: "Truck hire (₹/km)",
    tripFixedCost: "Fixed trip cost (₹)",
    hamaliPerQtl: "Hamali (₹/qtl)",
    commissionPct: "Commission (%)",
    mandiCessPct: "Mandi cess (%)",
    transitShrinkagePct: "Weight loss in transit (%)",
    quantityQtl: "Your lot (qtl)",
    sharedTruckPoolQtl: "Shared truck load (qtl)",
  },
  assumptions: "Your costs",
  assumptionsHint: "Typical values. Change them to match your area: the answer updates instantly.",
  reset: "Reset to typical",
  sliders: {
    vehicleRatePerKm: "Truck hire (₹/km)",
    tripFixedCost: "Fixed cost per trip (₹)",
    vehicleCapacityQtl: "Truck capacity (qtl)",
    hamaliPerQtl: "Hamali, loading/unloading (₹/qtl)",
    commissionPct: "Adatiya commission (%)",
    mandiCessPct: "Mandi cess (%)",
    transitShrinkagePct: "Weight loss in transit (%)",
  },
  explanation: "In simple words",
  explainAi: "Explain with AI",
  explaining: "Explaining…",
  byAi: "Written by Gemini from the calculated figures only.",
  byTemplate: "Standard explanation from the calculated figures.",
  aiRejected: "The AI's answer used a number we didn't calculate, so we show the standard explanation.",
  aiFailed: "AI explanation isn't available right now. Showing the standard explanation.",
  aiOff: "AI explanations are off on this server.",
  share: "Share on WhatsApp",
  copy: "Copy",
  copied: "Copied",
  whatsapp: "WhatsApp",
  sourceDemo: "Demo prices (illustrative, not official)",
  sourceLive: "Live Agmarknet prices",
  liveFallback: "Live prices unavailable, showing demo prices",
  freshness: { FRESH: "Fresh", AGING: "Aging", STALE: "Stale" },
  daysOld: (n) => (n === 0 ? "today" : n === 1 ? "1 day old" : `${n} days old`),
  asOf: "Prices as of",
  km: "km",
  loading: "Loading prices…",
  noData: "No mandi prices available for this crop.",
  fixInputs: "Please check the highlighted fields.",
  tryCase: "Try a case",
  scenarios: {
    "headline-trap": "Headline trap",
    "local-offer": "Adatiya offer",
    "shared-truck": "Shared truck",
    "far-wins": "Far mandi wins",
    "moist-onion": "Moist onion",
  },
  referencePrice: "Reference price",
  estimateTag: "Estimate",
  option: "Option",
  waterfallTitle: "From advertised price to your net",
  waterfallHint: "Each bar is a cost taken out of every quintal. Tap an option to compare.",
  axisNote: "Scale starts above ₹0 so the costs are visible",
  yourNet: "Your net",
  compareWith: "Compare with",
  flipPoint: "Flip point",
  flipNear: "Close to the flip point",
  flipMarker: "flip",
  winsIf: (runner) => `${runner} wins if`,
  moreFlips: (n) => `+${n} more in “Your costs”`,
  listeningHint: "Speak now: crop, quintals, village, offer",
  footer: "Estimates from reference prices and your cost assumptions. Not a guaranteed price.",
};

const hi: UiText = {
  tagline: "मंडी का भाव नहीं, असल में हाथ में कितना आएगा।",
  languageLabel: "भाषा",
  tellUs: "बताइए, आप क्या बेच रहे हैं",
  inputPlaceholder: "जैसे: 50 क्विंटल सोयाबीन औसा से, व्यापारी का भाव 4150",
  inputExample: "उदाहरण: 50 क्विंटल सोयाबीन औसा से, व्यापारी का भाव 4150",
  read: "समझें",
  reading: "समझ रहे हैं…",
  speak: "बोलें",
  listening: "सुन रहे हैं… रोकने के लिए दबाएँ",
  voiceUnsupported: "इस ब्राउज़र में बोलकर लिखना उपलब्ध नहीं है। कृपया टाइप करें।",
  voiceNote: "आवाज़ आपके ब्राउज़र की स्पीच सेवा से पहचानी जाती है।",
  understood: "हमने यह समझा (बदलने के लिए नीचे दबाएँ):",
  checkThis: "जाँचें",
  stillNeeded: "अभी चाहिए:",
  orFillIn: "आपकी जानकारी",
  crop: "फसल",
  quantity: "आपका माल",
  qtl: "क्विंटल",
  village: "कहाँ से बेच रहे हैं",
  chooseVillage: "गाँव / तालुका चुनें",
  grade: "गुणवत्ता",
  grades: { FAQ: "अच्छा (FAQ)", AVERAGE: "औसत / थोड़ी नमी", BELOW_AVERAGE: "औसत से कम" },
  gradeIsEstimate: "यह आपका अनुमान है। कम ग्रेड का भाव दिन के न्यूनतम भाव के पास होता है।",
  localOffer: "स्थानीय व्यापारी / आढ़तिया का भाव (₹/क्विंटल)",
  localOfferHint: "वैकल्पिक। हम बताएँगे कि लेना ठीक है या नहीं।",
  sharedTruck: "दूसरे किसानों / FPO के साथ ट्रक साझा करें",
  sharedTruckHint: "ट्रक का खर्च क्विंटल के हिसाब से बँटता है।",
  poolSize: "साझा ट्रक में कुल क्विंटल (आपका मिलाकर)",
  verdict: "सबसे अच्छा विकल्प",
  estNet: "अनुमानित शुद्ध",
  perQtl: "/क्विंटल",
  inHand: "हाथ में",
  trap: "भाव का जाल",
  trapLine: (adv, short) => `में भाव ${adv}/क्विंटल ज़्यादा दिखता है, पर हाथ में ${short} कम आता है।`,
  deductionsTotal: "खर्च",
  noDeductions: "भाड़ा या मंडी खर्च नहीं (व्यापारी खुद ले जाता है)",
  seeDetails: "विवरण",
  localCheck: "स्थानीय ऑफ़र की जाँच",
  offerGood: "ले लीजिए: यह सबसे अच्छी मंडी से बेहतर है।",
  offerLow: "बहुत कम है।",
  askAtLeast: "कम से कम माँगें",
  compare: "पैसा कहाँ जाता है",
  advertised: "दिखाया भाव",
  youKeep: "आपको मिलता है",
  deductions: {
    gradeAdjustment: "ग्रेड",
    transitShrinkage: "वज़न घट",
    commission: "कमीशन",
    mandiCess: "सेस",
    hamali: "हमाली",
    freight: "भाड़ा",
  },
  flipTitle: "जवाब कब बदलेगा",
  flipIntro: "तभी बेहतर होगा जब:",
  flipNone: "सामान्य सीमा में कोई एक बदलाव जवाब नहीं बदलता।",
  flipBelow: (v) => `${v} से कम`,
  flipAbove: (v) => `${v} से ज़्यादा`,
  flipAtLeast: (v) => `${v} या ज़्यादा`,
  flipAtMost: (v) => `${v} या कम`,
  flipParams: {
    vehicleRatePerKm: "ट्रक भाड़ा (₹/किमी)",
    tripFixedCost: "हर फेरे का तय खर्च (₹)",
    hamaliPerQtl: "हमाली (₹/क्विंटल)",
    commissionPct: "कमीशन (%)",
    mandiCessPct: "मंडी सेस (%)",
    transitShrinkagePct: "रास्ते में वज़न घट (%)",
    quantityQtl: "आपका माल (क्विंटल)",
    sharedTruckPoolQtl: "साझा ट्रक का माल (क्विंटल)",
  },
  assumptions: "आपके खर्च",
  assumptionsHint: "सामान्य मान। अपने इलाके के हिसाब से बदलें: जवाब तुरंत बदलेगा।",
  reset: "सामान्य मान पर लौटें",
  sliders: {
    vehicleRatePerKm: "ट्रक भाड़ा (₹/किमी)",
    tripFixedCost: "हर फेरे का तय खर्च (₹)",
    vehicleCapacityQtl: "ट्रक क्षमता (क्विंटल)",
    hamaliPerQtl: "हमाली, चढ़ाई/उतराई (₹/क्विंटल)",
    commissionPct: "आढ़त कमीशन (%)",
    mandiCessPct: "मंडी सेस (%)",
    transitShrinkagePct: "रास्ते में वज़न घट (%)",
  },
  explanation: "आसान शब्दों में",
  explainAi: "AI से समझाएँ",
  explaining: "समझा रहे हैं…",
  byAi: "Gemini ने केवल गणना किए गए आँकड़ों से लिखा।",
  byTemplate: "गणना किए गए आँकड़ों से सामान्य समझाइश।",
  aiRejected: "AI के जवाब में ऐसा आँकड़ा था जो हमने नहीं निकाला, इसलिए सामान्य समझाइश दिखा रहे हैं।",
  aiFailed: "AI समझाइश अभी उपलब्ध नहीं है। सामान्य समझाइश दिखा रहे हैं।",
  aiOff: "इस सर्वर पर AI समझाइश बंद है।",
  share: "WhatsApp पर भेजें",
  copy: "कॉपी करें",
  copied: "कॉपी हो गया",
  whatsapp: "WhatsApp",
  sourceDemo: "डेमो भाव (उदाहरण, आधिकारिक नहीं)",
  sourceLive: "Agmarknet के ताज़ा भाव",
  liveFallback: "ताज़ा भाव नहीं मिले, डेमो भाव दिखा रहे हैं",
  freshness: { FRESH: "ताज़ा", AGING: "पुराना हो रहा", STALE: "पुराना" },
  daysOld: (n) => (n === 0 ? "आज" : `${n} दिन पुराना`),
  asOf: "भाव की तारीख",
  km: "किमी",
  loading: "भाव लोड हो रहे हैं…",
  noData: "इस फसल के मंडी भाव उपलब्ध नहीं हैं।",
  fixInputs: "कृपया चिह्नित जानकारी जाँचें।",
  tryCase: "उदाहरण देखें",
  scenarios: {
    "headline-trap": "भाव का जाल",
    "local-offer": "आढ़तिया ऑफ़र",
    "shared-truck": "साझा ट्रक",
    "far-wins": "दूर की मंडी बेहतर",
    "moist-onion": "नम प्याज",
  },
  referencePrice: "संदर्भ भाव",
  estimateTag: "अनुमान",
  option: "विकल्प",
  waterfallTitle: "दिखाए भाव से आपके शुद्ध तक",
  waterfallHint: "हर पट्टी हर क्विंटल से कटने वाला खर्च है। तुलना के लिए कोई विकल्प दबाएँ।",
  axisNote: "पैमाना ₹0 से ऊपर शुरू होता है ताकि खर्च दिखें",
  yourNet: "आपका शुद्ध",
  compareWith: "तुलना करें",
  flipPoint: "जवाब बदलने का बिंदु",
  flipNear: "जवाब बदलने के करीब",
  flipMarker: "बदल",
  winsIf: (runner) => `${runner} बेहतर होगा अगर`,
  moreFlips: (n) => `+${n} और, “आपके खर्च” में`,
  listeningHint: "अब बोलें: फसल, क्विंटल, गाँव, भाव",
  footer: "ये संदर्भ भावों और आपके खर्च के अनुमान पर आधारित हैं। पक्का भाव नहीं है।",
};

const mr: UiText = {
  tagline: "बाजारभाव नाही, प्रत्यक्ष हातात किती येतील ते.",
  languageLabel: "भाषा",
  tellUs: "तुम्ही काय विकत आहात ते सांगा",
  inputPlaceholder: "उदा. ५० क्विंटल सोयाबीन औसाहून, व्यापाऱ्याचा भाव 4150",
  inputExample: "उदाहरण: ५० क्विंटल सोयाबीन औसाहून, व्यापाऱ्याचा भाव 4150",
  read: "समजून घ्या",
  reading: "समजून घेत आहोत…",
  speak: "बोला",
  listening: "ऐकत आहोत… थांबवण्यासाठी दाबा",
  voiceUnsupported: "या ब्राउझरमध्ये बोलून लिहिणे उपलब्ध नाही. कृपया टाइप करा.",
  voiceNote: "आवाज तुमच्या ब्राउझरच्या स्पीच सेवेने ओळखला जातो.",
  understood: "आम्हाला हे समजले (बदलण्यासाठी खाली दाबा):",
  checkThis: "तपासा",
  stillNeeded: "अजून हवे:",
  orFillIn: "तुमची माहिती",
  crop: "पीक",
  quantity: "तुमचा माल",
  qtl: "क्विंटल",
  village: "कुठून विकत आहात",
  chooseVillage: "गाव / तालुका निवडा",
  grade: "दर्जा",
  grades: { FAQ: "चांगला (FAQ)", AVERAGE: "सरासरी / थोडा ओलावा", BELOW_AVERAGE: "सरासरीपेक्षा कमी" },
  gradeIsEstimate: "हा तुमचा अंदाज आहे. कमी दर्जाला दिवसाच्या किमान भावाजवळ भाव मिळतो.",
  localOffer: "स्थानिक व्यापारी / अडत्याचा भाव (₹/क्विंटल)",
  localOfferHint: "ऐच्छिक. घ्यावा की नाही ते आम्ही सांगू.",
  sharedTruck: "इतर शेतकरी / FPO सोबत ट्रक शेअर करा",
  sharedTruckHint: "ट्रकचा खर्च क्विंटलप्रमाणे वाटला जातो.",
  poolSize: "शेअर ट्रकमधील एकूण क्विंटल (तुमच्यासह)",
  verdict: "सर्वोत्तम पर्याय",
  estNet: "अंदाजे निव्वळ",
  perQtl: "/क्विंटल",
  inHand: "हातात",
  trap: "भावाचा सापळा",
  trapLine: (adv, short) => `येथे भाव ${adv}/क्विंटल जास्त दिसतो, पण हातात ${short} कमी येतात.`,
  deductionsTotal: "खर्च",
  noDeductions: "भाडे किंवा बाजार खर्च नाही (व्यापारी स्वतः नेतो)",
  seeDetails: "तपशील",
  localCheck: "स्थानिक ऑफरची तपासणी",
  offerGood: "घ्या: सर्वोत्तम बाजारापेक्षा चांगली आहे.",
  offerLow: "खूप कमी आहे.",
  askAtLeast: "किमान मागा",
  compare: "पैसा कुठे जातो",
  advertised: "दाखवलेला भाव",
  youKeep: "तुम्हाला मिळतात",
  deductions: {
    gradeAdjustment: "दर्जा",
    transitShrinkage: "वजनघट",
    commission: "अडत",
    mandiCess: "सेस",
    hamali: "हमाली",
    freight: "भाडे",
  },
  flipTitle: "उत्तर कधी बदलेल",
  flipIntro: "तेव्हाच फायदेशीर जेव्हा:",
  flipNone: "सामान्य मर्यादेत कोणताही एक बदल उत्तर बदलत नाही.",
  flipBelow: (v) => `${v} पेक्षा कमी`,
  flipAbove: (v) => `${v} पेक्षा जास्त`,
  flipAtLeast: (v) => `${v} किंवा जास्त`,
  flipAtMost: (v) => `${v} किंवा कमी`,
  flipParams: {
    vehicleRatePerKm: "ट्रक भाडे (₹/किमी)",
    tripFixedCost: "प्रत्येक फेरीचा ठराविक खर्च (₹)",
    hamaliPerQtl: "हमाली (₹/क्विंटल)",
    commissionPct: "अडत (%)",
    mandiCessPct: "बाजार सेस (%)",
    transitShrinkagePct: "वाहतुकीत वजनघट (%)",
    quantityQtl: "तुमचा माल (क्विंटल)",
    sharedTruckPoolQtl: "शेअर ट्रकमधील माल (क्विंटल)",
  },
  assumptions: "तुमचे खर्च",
  assumptionsHint: "सामान्य मूल्ये. तुमच्या भागानुसार बदला: उत्तर लगेच बदलेल.",
  reset: "सामान्य मूल्यांवर परत",
  sliders: {
    vehicleRatePerKm: "ट्रक भाडे (₹/किमी)",
    tripFixedCost: "प्रत्येक फेरीचा ठराविक खर्च (₹)",
    vehicleCapacityQtl: "ट्रक क्षमता (क्विंटल)",
    hamaliPerQtl: "हमाली, चढउतार (₹/क्विंटल)",
    commissionPct: "अडत (%)",
    mandiCessPct: "बाजार सेस (%)",
    transitShrinkagePct: "वाहतुकीत वजनघट (%)",
  },
  explanation: "सोप्या शब्दांत",
  explainAi: "AI ने समजावून सांगा",
  explaining: "समजावत आहोत…",
  byAi: "Gemini ने फक्त मोजलेल्या आकड्यांवरून लिहिले.",
  byTemplate: "मोजलेल्या आकड्यांवरून नेहमीचे स्पष्टीकरण.",
  aiRejected: "AI च्या उत्तरात आम्ही न मोजलेला आकडा होता, म्हणून नेहमीचे स्पष्टीकरण दाखवत आहोत.",
  aiFailed: "AI स्पष्टीकरण सध्या उपलब्ध नाही. नेहमीचे स्पष्टीकरण दाखवत आहोत.",
  aiOff: "या सर्व्हरवर AI स्पष्टीकरण बंद आहे.",
  share: "WhatsApp वर पाठवा",
  copy: "कॉपी करा",
  copied: "कॉपी झाले",
  whatsapp: "WhatsApp",
  sourceDemo: "डेमो भाव (उदाहरणादाखल, अधिकृत नाहीत)",
  sourceLive: "Agmarknet चे ताजे भाव",
  liveFallback: "ताजे भाव मिळाले नाहीत, डेमो भाव दाखवत आहोत",
  freshness: { FRESH: "ताजा", AGING: "जुना होत आहे", STALE: "जुना" },
  daysOld: (n) => (n === 0 ? "आज" : `${n} दिवस जुना`),
  asOf: "भावाची तारीख",
  km: "किमी",
  loading: "भाव लोड होत आहेत…",
  noData: "या पिकाचे बाजारभाव उपलब्ध नाहीत.",
  fixInputs: "कृपया खूण केलेली माहिती तपासा.",
  tryCase: "उदाहरण पाहा",
  scenarios: {
    "headline-trap": "भावाचा सापळा",
    "local-offer": "अडत्याची ऑफर",
    "shared-truck": "शेअर ट्रक",
    "far-wins": "दूरचा बाजार फायदेशीर",
    "moist-onion": "ओलसर कांदा",
  },
  referencePrice: "संदर्भ भाव",
  estimateTag: "अंदाज",
  option: "पर्याय",
  waterfallTitle: "दाखवलेल्या भावापासून तुमच्या निव्वळपर्यंत",
  waterfallHint: "प्रत्येक पट्टी म्हणजे प्रत्येक क्विंटलमधून कापला जाणारा खर्च. तुलनेसाठी पर्याय दाबा.",
  axisNote: "खर्च दिसावा म्हणून मापन ₹0 च्या वरून सुरू होते",
  yourNet: "तुमचे निव्वळ",
  compareWith: "तुलना करा",
  flipPoint: "उत्तर बदलण्याचा बिंदू",
  flipNear: "उत्तर बदलण्याच्या जवळ",
  flipMarker: "बदल",
  winsIf: (runner) => `${runner} तेव्हा फायदेशीर जेव्हा`,
  moreFlips: (n) => `+${n} अजून, “तुमचे खर्च” मध्ये`,
  listeningHint: "आता बोला: पीक, क्विंटल, गाव, भाव",
  footer: "हे संदर्भ भाव आणि तुमच्या खर्चाच्या अंदाजावर आधारित आहेत. हमी भाव नाही.",
};

export const UI_TEXT: Readonly<Record<Language, UiText>> = { en, hi, mr };

export const LANGUAGE_LABELS: Readonly<Record<Language, string>> = { en: "English", hi: "हिंदी", mr: "मराठी" };
export const LANGUAGE_SHORT: Readonly<Record<Language, string>> = { en: "EN", hi: "हिं", mr: "म" };
export const SPEECH_LOCALES: Readonly<Record<Language, string>> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };
