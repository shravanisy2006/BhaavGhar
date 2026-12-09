import type { DeductionsPerQtl, FlipParameter } from "@/engine/types";
import type { RequiredField } from "@/lib/formState";
import type { Scenario } from "@/lib/scenarios";
import type { Freshness, Language, QualityGrade } from "@/schemas/domain";

export interface UiText {
  languageLabel: string;
  tryCase: string;
  scenarios: Record<Scenario["id"], string>;
  // Input card
  inputTitle: string;
  quickFill: string;
  inputPlaceholder: string;
  listeningHint: string;
  read: string;
  reading: string;
  speak: string;
  listening: string;
  voiceUnsupported: string;
  parseFailed: string;
  filledIn: string;
  checkThis: string;
  stillNeeded: string;
  required: Record<RequiredField, string>;
  crop: string;
  quantity: string;
  quintals: string;
  village: string;
  optional: string;
  remove: string;
  grade: string;
  grades: Record<QualityGrade, string>;
  gradeIsEstimate: string;
  localOffer: string;
  localOfferShort: string;
  localOfferHint: string;
  sharedTruck: string;
  sharedTruckHint: string;
  poolSize: string;
  fixInputs: string;
  // Units
  qtl: string;
  perQtl: string;
  km: string;
  // Cost card
  costsTitle: string;
  costsHint: string;
  truckHire: string;
  hamali: string;
  commissionCess: string;
  cessIncluded: (cess: string) => string;
  moreCosts: string;
  tripFixedCost: string;
  vehicleCapacity: string;
  shrinkage: string;
  resetDefaults: string;
  flipNear: string;
  // Verdict
  verdict: string;
  estimateTag: string;
  inHand: string;
  trapGain: (trap: string, advertisedMore: string, lessInHand: string) => string;
  gainOver: (amount: string, other: string) => string;
  localGood: (offer: string) => string;
  localLow: (offer: string, askFor: string) => string;
  winsIf: (runner: string) => string;
  flipParams: Record<FlipParameter, string>;
  flipBelow: (v: string) => string;
  flipAbove: (v: string) => string;
  flipAtLeast: (v: string) => string;
  flipAtMost: (v: string) => string;
  localBuyer: string;
  // Comparison
  compareTitle: string;
  compareHint: string;
  referencePrice: string;
  yourNet: string;
  advertised: string;
  deductions: Record<keyof DeductionsPerQtl, string>;
  bestNetLine: (name: string) => string;
  axisNote: (from: string) => string;
  trapTag: string;
  // Summary
  summaryTitle: string;
  referenceData: string;
  estimatedNet: string;
  sourceDemo: string;
  sourceLive: string;
  freshness: Record<Freshness, string>;
  daysOld: (n: number) => string;
  asOf: string;
  rewriteAi: string;
  rewriting: string;
  byAi: string;
  aiRejected: string;
  aiFailed: string;
  copy: string;
  copied: string;
  whatsapp: string;
  // Page
  loading: string;
  noData: string;
  footer: string;
}

const en: UiText = {
  languageLabel: "Language",
  tryCase: "Try a case",
  scenarios: {
    "headline-trap": "Headline trap",
    "local-offer": "Adatiya offer",
    "shared-truck": "Shared truck",
    "far-wins": "Far mandi wins",
    "moist-onion": "Moist onion",
  },
  inputTitle: "What are you selling?",
  quickFill: "Say it or type it",
  inputPlaceholder: "e.g. 50 quintal soybean from Latur",
  listeningHint: "Speak now: crop, quintals, village",
  read: "Fill in",
  reading: "Reading…",
  speak: "Speak",
  listening: "Listening, tap to stop",
  voiceUnsupported: "Voice isn't available in this browser. Please type.",
  parseFailed: "Couldn't read that. Please fill the fields below.",
  filledIn: "Filled in:",
  checkThis: "check",
  stillNeeded: "Still needed:",
  required: { quantityQtl: "quantity", origin: "selling from" },
  crop: "Crop",
  quantity: "Quantity",
  quintals: "quintals",
  village: "Selling from",
  optional: "Optional",
  remove: "Remove",
  grade: "Quality / moisture",
  grades: { FAQ: "Good (FAQ)", AVERAGE: "Average / some moisture", BELOW_AVERAGE: "Below average" },
  gradeIsEstimate: "Your own estimate. Lower quality sells nearer the day's lowest price.",
  localOffer: "Local buyer (adatiya) offer",
  localOfferShort: "Adatiya offer",
  localOfferHint: "₹ per quintal. We'll say whether to take it.",
  sharedTruck: "Shared truck / FPO",
  sharedTruckHint: "Truck cost is split by quintals.",
  poolSize: "Total on the truck, including yours",
  fixInputs: "Please check the highlighted field.",
  qtl: "qtl",
  perQtl: "/qtl",
  km: "km",
  costsTitle: "Your costs",
  costsHint: "Typical values. Change them to match your area.",
  truckHire: "Truck hire",
  hamali: "Hamali (loading)",
  commissionCess: "Commission & cess",
  cessIncluded: (cess) => `includes ${cess} mandi cess`,
  moreCosts: "More cost settings",
  tripFixedCost: "Fixed cost per trip",
  vehicleCapacity: "Truck capacity",
  shrinkage: "Weight loss on the way",
  resetDefaults: "Reset defaults",
  flipNear: "Close to the flip point:",
  verdict: "Best place to sell",
  estimateTag: "Estimate",
  inHand: "in hand",
  trapGain: (trap, more, less) => `${trap} shows ${more}/qtl more, but pays ${less} less in hand.`,
  gainOver: (amount, other) => `${amount} more than ${other}.`,
  localGood: (offer) => `Local offer ${offer}/qtl: take it, it beats every mandi.`,
  localLow: (offer, ask) => `Local offer ${offer}/qtl is too low. Ask for at least ${ask}/qtl.`,
  winsIf: (runner) => `${runner} wins if`,
  flipParams: {
    vehicleRatePerKm: "truck hire is",
    tripFixedCost: "fixed trip cost is",
    hamaliPerQtl: "hamali is",
    commissionPct: "commission is",
    mandiCessPct: "mandi cess is",
    transitShrinkagePct: "weight loss is",
    quantityQtl: "your lot is",
    sharedTruckPoolQtl: "the shared truck carries",
  },
  flipBelow: (v) => `below ${v}`,
  flipAbove: (v) => `above ${v}`,
  flipAtLeast: (v) => `${v} or more`,
  flipAtMost: (v) => `${v} or less`,
  localBuyer: "Local buyer",
  compareTitle: "Compare markets",
  compareHint: "Tap a market to see where its price goes.",
  referencePrice: "Reference price",
  yourNet: "Your net",
  advertised: "Price",
  deductions: {
    gradeAdjustment: "Quality",
    transitShrinkage: "Weight loss",
    commission: "Commission",
    mandiCess: "Cess",
    hamali: "Hamali",
    freight: "Truck",
  },
  bestNetLine: (name) => `${name} net`,
  axisNote: (from) => `Scale starts at ${from} so costs are visible.`,
  trapTag: "Trap",
  summaryTitle: "Summary to share",
  referenceData: "Reference market data",
  estimatedNet: "Estimated net realization",
  sourceDemo: "Demo prices (illustrative, not official)",
  sourceLive: "Live Agmarknet prices",
  freshness: { FRESH: "Fresh", AGING: "Aging", STALE: "Stale" },
  daysOld: (n) => (n === 0 ? "today" : n === 1 ? "1 day old" : `${n} days old`),
  asOf: "as of",
  rewriteAi: "Rewrite with AI",
  rewriting: "Rewriting…",
  byAi: "Reworded by Gemini from the calculated figures only.",
  aiRejected: "The AI used a number we didn't calculate, so the standard summary is shown.",
  aiFailed: "AI isn't available right now. Showing the standard summary.",
  copy: "Copy",
  copied: "Copied",
  whatsapp: "Share on WhatsApp",
  loading: "Loading prices…",
  noData: "No mandi prices available for this crop.",
  footer: "Estimates from reference prices and your cost settings. Not a guaranteed price.",
};

const hi: UiText = {
  languageLabel: "भाषा",
  tryCase: "उदाहरण देखें",
  scenarios: {
    "headline-trap": "भाव का जाल",
    "local-offer": "आढ़तिया ऑफ़र",
    "shared-truck": "साझा ट्रक",
    "far-wins": "दूर की मंडी बेहतर",
    "moist-onion": "नम प्याज",
  },
  inputTitle: "आप क्या बेच रहे हैं?",
  quickFill: "बोलें या लिखें",
  inputPlaceholder: "जैसे: 50 क्विंटल सोयाबीन लातूर से",
  listeningHint: "अब बोलें: फसल, क्विंटल, गाँव",
  read: "भरें",
  reading: "पढ़ रहे हैं…",
  speak: "बोलें",
  listening: "सुन रहे हैं, रोकने के लिए दबाएँ",
  voiceUnsupported: "इस ब्राउज़र में बोलकर भरना उपलब्ध नहीं है। कृपया लिखें।",
  parseFailed: "समझ नहीं पाए। कृपया नीचे के खाने भरें।",
  filledIn: "भर दिया:",
  checkThis: "जाँचें",
  stillNeeded: "अभी चाहिए:",
  required: { quantityQtl: "मात्रा", origin: "कहाँ से बेच रहे हैं" },
  crop: "फसल",
  quantity: "मात्रा",
  quintals: "क्विंटल",
  village: "कहाँ से बेच रहे हैं",
  optional: "वैकल्पिक",
  remove: "हटाएँ",
  grade: "गुणवत्ता / नमी",
  grades: { FAQ: "अच्छा (FAQ)", AVERAGE: "औसत / थोड़ी नमी", BELOW_AVERAGE: "औसत से कम" },
  gradeIsEstimate: "यह आपका अनुमान है। कम गुणवत्ता का भाव दिन के न्यूनतम भाव के पास होता है।",
  localOffer: "स्थानीय व्यापारी (आढ़तिया) का भाव",
  localOfferShort: "आढ़तिया भाव",
  localOfferHint: "₹ प्रति क्विंटल। हम बताएँगे कि लेना ठीक है या नहीं।",
  sharedTruck: "साझा ट्रक / FPO",
  sharedTruckHint: "ट्रक का खर्च क्विंटल के हिसाब से बँटता है।",
  poolSize: "ट्रक में कुल माल, आपका मिलाकर",
  fixInputs: "कृपया चिह्नित खाना जाँचें।",
  qtl: "क्विंटल",
  perQtl: "/क्विंटल",
  km: "किमी",
  costsTitle: "आपके खर्च",
  costsHint: "सामान्य मान। अपने इलाके के हिसाब से बदलें।",
  truckHire: "ट्रक भाड़ा",
  hamali: "हमाली (लदाई)",
  commissionCess: "कमीशन और सेस",
  cessIncluded: (cess) => `इसमें ${cess} मंडी सेस शामिल`,
  moreCosts: "और खर्च सेटिंग",
  tripFixedCost: "हर फेरे का तय खर्च",
  vehicleCapacity: "ट्रक की क्षमता",
  shrinkage: "रास्ते में वज़न घट",
  resetDefaults: "सामान्य मान पर लौटें",
  flipNear: "जवाब बदलने के करीब:",
  verdict: "बेचने की सबसे अच्छी जगह",
  estimateTag: "अनुमान",
  inHand: "हाथ में",
  trapGain: (trap, more, less) => `${trap} में भाव ${more}/क्विंटल ज़्यादा दिखता है, पर हाथ में ${less} कम आता है।`,
  gainOver: (amount, other) => `${other} से ${amount} ज़्यादा।`,
  localGood: (offer) => `स्थानीय ऑफ़र ${offer}/क्विंटल: ले लीजिए, यह हर मंडी से बेहतर है।`,
  localLow: (offer, ask) => `स्थानीय ऑफ़र ${offer}/क्विंटल कम है। कम से कम ${ask}/क्विंटल माँगें।`,
  winsIf: (runner) => `${runner} बेहतर होगा अगर`,
  flipParams: {
    vehicleRatePerKm: "ट्रक भाड़ा",
    tripFixedCost: "फेरे का तय खर्च",
    hamaliPerQtl: "हमाली",
    commissionPct: "कमीशन",
    mandiCessPct: "मंडी सेस",
    transitShrinkagePct: "वज़न घट",
    quantityQtl: "आपका माल",
    sharedTruckPoolQtl: "साझा ट्रक का माल",
  },
  flipBelow: (v) => `${v} से कम हो`,
  flipAbove: (v) => `${v} से ज़्यादा हो`,
  flipAtLeast: (v) => `${v} या ज़्यादा हो`,
  flipAtMost: (v) => `${v} या कम हो`,
  localBuyer: "स्थानीय व्यापारी",
  compareTitle: "मंडियों की तुलना",
  compareHint: "भाव कहाँ जाता है देखने के लिए मंडी दबाएँ।",
  referencePrice: "संदर्भ भाव",
  yourNet: "आपका शुद्ध",
  advertised: "भाव",
  deductions: {
    gradeAdjustment: "गुणवत्ता",
    transitShrinkage: "वज़न घट",
    commission: "कमीशन",
    mandiCess: "सेस",
    hamali: "हमाली",
    freight: "ट्रक",
  },
  bestNetLine: (name) => `${name} शुद्ध`,
  axisNote: (from) => `खर्च दिखें इसलिए पैमाना ${from} से शुरू होता है।`,
  trapTag: "जाल",
  summaryTitle: "भेजने लायक सारांश",
  referenceData: "संदर्भ मंडी भाव",
  estimatedNet: "अनुमानित शुद्ध कमाई",
  sourceDemo: "डेमो भाव (उदाहरण, आधिकारिक नहीं)",
  sourceLive: "Agmarknet के ताज़ा भाव",
  freshness: { FRESH: "ताज़ा", AGING: "पुराना हो रहा", STALE: "पुराना" },
  daysOld: (n) => (n === 0 ? "आज" : `${n} दिन पुराना`),
  asOf: "तारीख",
  rewriteAi: "AI से दोबारा लिखें",
  rewriting: "लिख रहे हैं…",
  byAi: "Gemini ने केवल गणना किए गए आँकड़ों से दोबारा लिखा।",
  aiRejected: "AI ने ऐसा आँकड़ा लिखा जो हमने नहीं निकाला, इसलिए सामान्य सारांश दिखा रहे हैं।",
  aiFailed: "AI अभी उपलब्ध नहीं है। सामान्य सारांश दिखा रहे हैं।",
  copy: "कॉपी करें",
  copied: "कॉपी हो गया",
  whatsapp: "WhatsApp पर भेजें",
  loading: "भाव लोड हो रहे हैं…",
  noData: "इस फसल के मंडी भाव उपलब्ध नहीं हैं।",
  footer: "ये संदर्भ भावों और आपकी खर्च सेटिंग पर आधारित अनुमान हैं। पक्का भाव नहीं है।",
};

const mr: UiText = {
  languageLabel: "भाषा",
  tryCase: "उदाहरण पाहा",
  scenarios: {
    "headline-trap": "भावाचा सापळा",
    "local-offer": "अडत्याची ऑफर",
    "shared-truck": "शेअर ट्रक",
    "far-wins": "दूरचा बाजार फायदेशीर",
    "moist-onion": "ओलसर कांदा",
  },
  inputTitle: "तुम्ही काय विकत आहात?",
  quickFill: "बोला किंवा लिहा",
  inputPlaceholder: "उदा. ५० क्विंटल सोयाबीन लातूरहून",
  listeningHint: "आता बोला: पीक, क्विंटल, गाव",
  read: "भरा",
  reading: "वाचत आहोत…",
  speak: "बोला",
  listening: "ऐकत आहोत, थांबवण्यासाठी दाबा",
  voiceUnsupported: "या ब्राउझरमध्ये बोलून भरणे उपलब्ध नाही. कृपया लिहा.",
  parseFailed: "समजले नाही. कृपया खालील रकाने भरा.",
  filledIn: "भरले:",
  checkThis: "तपासा",
  stillNeeded: "अजून हवे:",
  required: { quantityQtl: "प्रमाण", origin: "कुठून विकत आहात" },
  crop: "पीक",
  quantity: "प्रमाण",
  quintals: "क्विंटल",
  village: "कुठून विकत आहात",
  optional: "ऐच्छिक",
  remove: "काढा",
  grade: "दर्जा / ओलावा",
  grades: { FAQ: "चांगला (FAQ)", AVERAGE: "सरासरी / थोडा ओलावा", BELOW_AVERAGE: "सरासरीपेक्षा कमी" },
  gradeIsEstimate: "हा तुमचा अंदाज आहे. कमी दर्जाला दिवसाच्या किमान भावाजवळ भाव मिळतो.",
  localOffer: "स्थानिक व्यापारी (अडत्या) भाव",
  localOfferShort: "अडत्याचा भाव",
  localOfferHint: "₹ प्रति क्विंटल. घ्यावा की नाही ते आम्ही सांगू.",
  sharedTruck: "शेअर ट्रक / FPO",
  sharedTruckHint: "ट्रकचा खर्च क्विंटलप्रमाणे वाटला जातो.",
  poolSize: "ट्रकमधील एकूण माल, तुमच्यासह",
  fixInputs: "कृपया खूण केलेला रकाना तपासा.",
  qtl: "क्विंटल",
  perQtl: "/क्विंटल",
  km: "किमी",
  costsTitle: "तुमचे खर्च",
  costsHint: "सामान्य मूल्ये. तुमच्या भागानुसार बदला.",
  truckHire: "ट्रक भाडे",
  hamali: "हमाली (भरणी)",
  commissionCess: "अडत आणि सेस",
  cessIncluded: (cess) => `यात ${cess} बाजार सेस समाविष्ट`,
  moreCosts: "आणखी खर्च सेटिंग",
  tripFixedCost: "प्रत्येक फेरीचा ठराविक खर्च",
  vehicleCapacity: "ट्रकची क्षमता",
  shrinkage: "वाहतुकीत वजनघट",
  resetDefaults: "सामान्य मूल्यांवर परत",
  flipNear: "उत्तर बदलण्याच्या जवळ:",
  verdict: "विक्रीसाठी सर्वोत्तम ठिकाण",
  estimateTag: "अंदाज",
  inHand: "हातात",
  trapGain: (trap, more, less) => `${trap} येथे भाव ${more}/क्विंटल जास्त दिसतो, पण हातात ${less} कमी येतात.`,
  gainOver: (amount, other) => `${other} पेक्षा ${amount} जास्त.`,
  localGood: (offer) => `स्थानिक ऑफर ${offer}/क्विंटल: घ्या, ती प्रत्येक बाजारापेक्षा चांगली आहे.`,
  localLow: (offer, ask) => `स्थानिक ऑफर ${offer}/क्विंटल कमी आहे. किमान ${ask}/क्विंटल मागा.`,
  winsIf: (runner) => `${runner} तेव्हा फायदेशीर जेव्हा`,
  flipParams: {
    vehicleRatePerKm: "ट्रक भाडे",
    tripFixedCost: "फेरीचा ठराविक खर्च",
    hamaliPerQtl: "हमाली",
    commissionPct: "अडत",
    mandiCessPct: "बाजार सेस",
    transitShrinkagePct: "वजनघट",
    quantityQtl: "तुमचा माल",
    sharedTruckPoolQtl: "शेअर ट्रकमधील माल",
  },
  flipBelow: (v) => `${v} पेक्षा कमी असेल`,
  flipAbove: (v) => `${v} पेक्षा जास्त असेल`,
  flipAtLeast: (v) => `${v} किंवा जास्त असेल`,
  flipAtMost: (v) => `${v} किंवा कमी असेल`,
  localBuyer: "स्थानिक व्यापारी",
  compareTitle: "बाजारांची तुलना",
  compareHint: "भाव कुठे जातो ते पाहण्यासाठी बाजार दाबा.",
  referencePrice: "संदर्भ भाव",
  yourNet: "तुमचे निव्वळ",
  advertised: "भाव",
  deductions: {
    gradeAdjustment: "दर्जा",
    transitShrinkage: "वजनघट",
    commission: "अडत",
    mandiCess: "सेस",
    hamali: "हमाली",
    freight: "ट्रक",
  },
  bestNetLine: (name) => `${name} निव्वळ`,
  axisNote: (from) => `खर्च दिसावा म्हणून मापन ${from} पासून सुरू होते.`,
  trapTag: "सापळा",
  summaryTitle: "पाठवण्यासाठी सारांश",
  referenceData: "संदर्भ बाजारभाव",
  estimatedNet: "अंदाजे निव्वळ कमाई",
  sourceDemo: "डेमो भाव (उदाहरणादाखल, अधिकृत नाहीत)",
  sourceLive: "Agmarknet चे ताजे भाव",
  freshness: { FRESH: "ताजा", AGING: "जुना होत आहे", STALE: "जुना" },
  daysOld: (n) => (n === 0 ? "आज" : `${n} दिवस जुना`),
  asOf: "तारीख",
  rewriteAi: "AI ने पुन्हा लिहा",
  rewriting: "लिहित आहोत…",
  byAi: "Gemini ने फक्त मोजलेल्या आकड्यांवरून पुन्हा लिहिले.",
  aiRejected: "AI ने आम्ही न मोजलेला आकडा लिहिला, म्हणून नेहमीचा सारांश दाखवत आहोत.",
  aiFailed: "AI सध्या उपलब्ध नाही. नेहमीचा सारांश दाखवत आहोत.",
  copy: "कॉपी करा",
  copied: "कॉपी झाले",
  whatsapp: "WhatsApp वर पाठवा",
  loading: "भाव लोड होत आहेत…",
  noData: "या पिकाचे बाजारभाव उपलब्ध नाहीत.",
  footer: "हे संदर्भ भाव आणि तुमच्या खर्च सेटिंगवर आधारित अंदाज आहेत. हमी भाव नाही.",
};

export const UI_TEXT: Readonly<Record<Language, UiText>> = { en, hi, mr };

export const LANGUAGE_LABELS: Readonly<Record<Language, string>> = { en: "English", hi: "हिंदी", mr: "मराठी" };
export const LANGUAGE_SHORT: Readonly<Record<Language, string>> = { en: "EN", hi: "हिं", mr: "म" };
export const SPEECH_LOCALES: Readonly<Record<Language, string>> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };
