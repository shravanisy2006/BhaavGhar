import type { DeductionsPerQtl, FlipParameter, VehicleType } from "@/engine/types";
import type { RequiredField } from "@/lib/formState";
import type { Scenario } from "@/lib/scenarios";
import type { Freshness, Language, QualityGrade } from "@/schemas/domain";

export interface UiText {
  languageLabel: string;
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
  grade: string;
  grades: Record<QualityGrade, string>;
  gradeIsEstimate: string;
  buyersTitle: string;
  buyersHint: string;
  buyerName: string;
  buyerN: (n: number) => string;
  buyerOffer: string;
  buyerCuts: string;
  buyerCutsHint: string;
  paysToday: string;
  paysLater: string;
  addBuyer: string;
  removeBuyer: string;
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
  localGood: (buyer: string, offer: string) => string;
  localLow: (buyer: string, offer: string, askFor: string) => string;
  paymentNote: string;
  paysLaterWarning: (buyer: string) => string;
  staleWinner: (days: number) => string;
  vehicles: Record<VehicleType, string>;
  truckHireNote: string;
  busyTitle: string;
  busyHint: string;
  busyToggle: string;
  waitingCharge: string;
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
  // Flow
  welcomeKicker: string;
  welcomeTitle: string;
  welcomeQuote: string;
  welcomeSteps: readonly [string, string, string];
  start: string;
  liveDemo: string;
  demoLabel: string;
  demoSentence: string;
  stopDemo: string;
  tryYourself: string;
  demoTakeOver: string;
  capType: string;
  capFill: string;
  capResult: (winner: string, net: string) => string;
  capSlider: string;
  capFlip: (winner: string, value: string) => string;
  capMessage: string;
  capDone: string;
  chooseCrop: string;
  chooseCropHint: string;
  tryDemo: string;
  stepNames: readonly [string, string, string];
  examples: string;
  liveCalc: string;
  liveCalcHint: string;
  liveCalcEmpty: string;
  costsCol: string;
  showResult: string;
  seeCosts: string;
  back: string;
  editDetails: string;
  howCompare: string;
  costsPageTitle: string;
  costsPageHint: string;
  startOver: string;
  // Page
  loading: string;
  noData: string;
  footer: string;
}

const en: UiText = {
  languageLabel: "Language",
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
  grade: "Quality / moisture",
  grades: { FAQ: "Good (FAQ)", AVERAGE: "Average / some moisture", BELOW_AVERAGE: "Below average" },
  gradeIsEstimate: "Your own estimate. Lower quality sells nearer the day's lowest price.",
  buyersTitle: "Buyer offers",
  buyersHint: "Prices traders, adatiyas, FPOs or ginners offered you at the farm gate.",
  buyerName: "Name (optional)",
  buyerN: (n) => `Buyer ${n}`,
  buyerOffer: "Offer",
  buyerCuts: "Cuts",
  buyerCutsHint: "Hamali, weighing or bags the buyer still takes, ₹/qtl.",
  paysToday: "Pays today",
  paysLater: "Pays later",
  addBuyer: "+ Add another buyer",
  removeBuyer: "Remove buyer",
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
  localGood: (buyer, offer) => `${buyer} at ${offer}/qtl: take it, it beats every mandi.`,
  localLow: (buyer, offer, ask) => `${buyer} at ${offer}/qtl is too low. Ask for at least ${ask}/qtl.`,
  paymentNote: "Payment terms vary by mandi and buyer. Confirm when you'll be paid before you sell.",
  paysLaterWarning: (buyer) => `${buyer} pays later. Agree the date before you hand over the crop.`,
  staleWinner: (days) => `This price is ${days} days old. Check today's rate before you travel.`,
  vehicles: { tempo: "tempo", miniTruck: "mini truck", truck: "truck" },
  truckHireNote: "Tempo and mini-truck rates move with this. We pick the cheapest vehicle for your load.",
  busyTitle: "Busy mandis",
  busyHint: "Expect an overnight queue? A driver waiting charge is added per vehicle.",
  busyToggle: "Overnight queue",
  waitingCharge: "Waiting charge per vehicle",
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
  compareTitle: "Where the money goes",
  compareHint: "Tap a market to see its costs, one by one.",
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
    waiting: "Waiting",
    buyerCuts: "Buyer's cuts",
  },
  bestNetLine: (name) => `${name} net`,
  axisNote: (from) => `Scale starts at ${from} so costs are visible.`,
  trapTag: "Trap",
  summaryTitle: "Ready-made message to share",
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
  welcomeKicker: "For farmers selling at the mandi",
  welcomeTitle: "Find where your crop truly pays the most",
  welcomeQuote: "The mandi tells you the price. Only the full account tells you the profit.",
  welcomeSteps: [
    "Tell us your crop, quantity and village",
    "We compare every mandi after truck, hamali and commission",
    "Get the best place to sell and a message to share",
  ],
  chooseCrop: "Choose your crop to begin",
  chooseCropHint: "Tap your crop. The form opens with it already selected.",
  liveDemo: "▶ Watch a live demo",
  demoLabel: "Live demo",
  demoSentence: "50 quintal soybean from Ausa, local offer 4150",
  stopDemo: "Stop demo",
  tryYourself: "Try it yourself →",
  demoTakeOver: "Tap anywhere to take over.",
  capType: "A farmer says what they are selling, by voice or text.",
  capFill: "The form fills itself, and every mandi is calculated live after truck, hamali and commission.",
  capResult: (winner, net) => `The answer: sell at ${winner}, about ${net}/qtl in hand.`,
  capSlider: "Costs change the answer. Watch what happens as truck hire gets cheaper…",
  capFlip: (winner, value) => `Truck hire is now below ${value}, so ${winner} pays more: the answer flipped.`,
  capMessage: "A ready-made message in the farmer's language, with the price date and an honest estimate note, to share on WhatsApp.",
  capDone: "That's BhaavGhar. Now try it with your own crop.",
  start: "Start →",
  tryDemo: "See an example",
  stepNames: ["Your crop", "Best place", "Costs & message"],
  examples: "Examples",
  liveCalc: "Live calculation",
  liveCalcHint: "Updates as you type. Net is after truck, hamali, commission and weight loss.",
  liveCalcEmpty: "Enter your quantity to see the calculation.",
  costsCol: "Costs",
  showResult: "Show best place to sell →",
  seeCosts: "See costs & ready message →",
  back: "← Back",
  editDetails: "Change details",
  howCompare: "How every market compares",
  costsPageTitle: "Your costing",
  costsPageHint: "Move the sliders: the answer and the message update together.",
  startOver: "Start over",
  loading: "Loading prices…",
  noData: "No mandi prices available for this crop.",
  footer: "Estimates from reference prices and your cost settings. Not a guaranteed price.",
};

const hi: UiText = {
  languageLabel: "भाषा",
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
  grade: "गुणवत्ता / नमी",
  grades: { FAQ: "अच्छा (FAQ)", AVERAGE: "औसत / थोड़ी नमी", BELOW_AVERAGE: "औसत से कम" },
  gradeIsEstimate: "यह आपका अनुमान है। कम गुणवत्ता का भाव दिन के न्यूनतम भाव के पास होता है।",
  buyersTitle: "व्यापारियों के भाव",
  buyersHint: "व्यापारी, आढ़तिया, FPO या जिनिंग वालों ने खेत पर जो भाव दिया।",
  buyerName: "नाम (वैकल्पिक)",
  buyerN: (n) => `व्यापारी ${n}`,
  buyerOffer: "भाव",
  buyerCuts: "कटौती",
  buyerCutsHint: "हमाली, तौल या बोरी जो व्यापारी फिर भी काटता है, ₹/क्विंटल।",
  paysToday: "आज भुगतान",
  paysLater: "बाद में भुगतान",
  addBuyer: "+ और व्यापारी जोड़ें",
  removeBuyer: "व्यापारी हटाएँ",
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
  localGood: (buyer, offer) => `${buyer}: ${offer}/क्विंटल — ले लीजिए, यह हर मंडी से बेहतर है।`,
  localLow: (buyer, offer, ask) => `${buyer}: ${offer}/क्विंटल कम है। कम से कम ${ask}/क्विंटल माँगें।`,
  paymentNote: "भुगतान की शर्तें हर मंडी और व्यापारी की अलग होती हैं। बेचने से पहले भुगतान की तारीख पक्की करें।",
  paysLaterWarning: (buyer) => `${buyer} बाद में भुगतान करेगा। माल देने से पहले तारीख तय कर लें।`,
  staleWinner: (days) => `यह भाव ${days} दिन पुराना है। जाने से पहले आज का भाव पता करें।`,
  vehicles: { tempo: "टेम्पो", miniTruck: "छोटा ट्रक", truck: "ट्रक" },
  truckHireNote: "टेम्पो और छोटे ट्रक का भाड़ा भी इसके साथ बदलता है। हम आपके माल के लिए सबसे सस्ती गाड़ी चुनते हैं।",
  busyTitle: "भीड़ वाली मंडियाँ",
  busyHint: "रात भर कतार की उम्मीद है? हर गाड़ी पर ड्राइवर का रुकने का खर्च जुड़ता है।",
  busyToggle: "रात भर कतार",
  waitingCharge: "हर गाड़ी का रुकने का खर्च",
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
  compareTitle: "पैसा कहाँ जाता है",
  compareHint: "हर खर्च देखने के लिए मंडी दबाएँ।",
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
    waiting: "रुकना",
    buyerCuts: "व्यापारी कटौती",
  },
  bestNetLine: (name) => `${name} शुद्ध`,
  axisNote: (from) => `खर्च दिखें इसलिए पैमाना ${from} से शुरू होता है।`,
  trapTag: "जाल",
  summaryTitle: "भेजने के लिए तैयार संदेश",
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
  welcomeKicker: "मंडी में बेचने वाले किसानों के लिए",
  welcomeTitle: "जानिए आपकी फसल कहाँ सच में सबसे ज़्यादा कमाएगी",
  welcomeQuote: "मंडी भाव बताती है, पर कमाई तो पूरा हिसाब बताता है।",
  welcomeSteps: [
    "अपनी फसल, मात्रा और गाँव बताइए",
    "हम ट्रक, हमाली और कमीशन घटाकर हर मंडी की तुलना करेंगे",
    "सबसे अच्छी जगह और भेजने लायक संदेश पाइए",
  ],
  chooseCrop: "शुरू करने के लिए अपनी फसल चुनें",
  chooseCropHint: "अपनी फसल दबाएँ। फ़ॉर्म उसी फसल के साथ खुलेगा।",
  liveDemo: "▶ लाइव डेमो देखें",
  demoLabel: "लाइव डेमो",
  demoSentence: "मेरे पास ५० क्विंटल सोयाबीन है, औसा से, व्यापारी का भाव 4150 है",
  stopDemo: "डेमो रोकें",
  tryYourself: "खुद आज़माएँ →",
  demoTakeOver: "खुद चलाने के लिए कहीं भी दबाएँ।",
  capType: "किसान बोलकर या लिखकर बताता है कि वह क्या बेच रहा है।",
  capFill: "फ़ॉर्म अपने आप भर जाता है, और हर मंडी का हिसाब ट्रक, हमाली और कमीशन घटाकर तुरंत होता है।",
  capResult: (winner, net) => `जवाब: ${winner} में बेचें, हाथ में लगभग ${net}/क्विंटल।`,
  capSlider: "खर्च बदलने से जवाब बदलता है। देखिए ट्रक भाड़ा कम होने पर क्या होता है…",
  capFlip: (winner, value) => `ट्रक भाड़ा अब ${value} से कम है, इसलिए ${winner} में ज़्यादा मिलता है: जवाब बदल गया।`,
  capMessage: "किसान की भाषा में तैयार संदेश, भाव की तारीख और साफ़ अनुमान वाली सूचना के साथ, WhatsApp पर भेजने के लिए।",
  capDone: "यह है BhaavGhar। अब अपनी फसल के साथ आज़माइए।",
  start: "शुरू करें →",
  tryDemo: "उदाहरण देखें",
  stepNames: ["आपकी फसल", "सबसे अच्छी जगह", "खर्च और संदेश"],
  examples: "उदाहरण",
  liveCalc: "तुरंत हिसाब",
  liveCalcHint: "लिखते ही बदलता है। शुद्ध = ट्रक, हमाली, कमीशन और वज़न घट के बाद।",
  liveCalcEmpty: "हिसाब देखने के लिए मात्रा भरें।",
  costsCol: "खर्च",
  showResult: "सबसे अच्छी जगह दिखाएँ →",
  seeCosts: "खर्च और तैयार संदेश देखें →",
  back: "← पीछे",
  editDetails: "जानकारी बदलें",
  howCompare: "हर मंडी की तुलना",
  costsPageTitle: "आपका खर्च हिसाब",
  costsPageHint: "स्लाइडर बदलें: जवाब और संदेश साथ में बदलेंगे।",
  startOver: "फिर से शुरू करें",
  loading: "भाव लोड हो रहे हैं…",
  noData: "इस फसल के मंडी भाव उपलब्ध नहीं हैं।",
  footer: "ये संदर्भ भावों और आपकी खर्च सेटिंग पर आधारित अनुमान हैं। पक्का भाव नहीं है।",
};

const mr: UiText = {
  languageLabel: "भाषा",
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
  grade: "दर्जा / ओलावा",
  grades: { FAQ: "चांगला (FAQ)", AVERAGE: "सरासरी / थोडा ओलावा", BELOW_AVERAGE: "सरासरीपेक्षा कमी" },
  gradeIsEstimate: "हा तुमचा अंदाज आहे. कमी दर्जाला दिवसाच्या किमान भावाजवळ भाव मिळतो.",
  buyersTitle: "व्यापाऱ्यांचे भाव",
  buyersHint: "व्यापारी, अडत्या, FPO किंवा जिनिंगवाल्यांनी शेतावर दिलेला भाव.",
  buyerName: "नाव (ऐच्छिक)",
  buyerN: (n) => `व्यापारी ${n}`,
  buyerOffer: "भाव",
  buyerCuts: "कपात",
  buyerCutsHint: "हमाली, वजन किंवा पोती जी व्यापारी तरीही कापतो, ₹/क्विंटल.",
  paysToday: "आज पैसे",
  paysLater: "नंतर पैसे",
  addBuyer: "+ आणखी व्यापारी जोडा",
  removeBuyer: "व्यापारी काढा",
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
  localGood: (buyer, offer) => `${buyer}: ${offer}/क्विंटल — घ्या, ती प्रत्येक बाजारापेक्षा चांगली आहे.`,
  localLow: (buyer, offer, ask) => `${buyer}: ${offer}/क्विंटल कमी आहे. किमान ${ask}/क्विंटल मागा.`,
  paymentNote: "पैसे मिळण्याच्या अटी प्रत्येक बाजार आणि व्यापाऱ्यानुसार वेगळ्या असतात. विकण्यापूर्वी पैसे कधी मिळतील ते पक्के करा.",
  paysLaterWarning: (buyer) => `${buyer} नंतर पैसे देईल. माल देण्यापूर्वी तारीख ठरवा.`,
  staleWinner: (days) => `हा भाव ${days} दिवस जुना आहे. जाण्यापूर्वी आजचा भाव तपासा.`,
  vehicles: { tempo: "टेम्पो", miniTruck: "छोटा ट्रक", truck: "ट्रक" },
  truckHireNote: "टेम्पो आणि छोट्या ट्रकचे भाडेही यासोबत बदलते. तुमच्या मालासाठी सर्वात स्वस्त गाडी आम्ही निवडतो.",
  busyTitle: "गर्दीचे बाजार",
  busyHint: "रात्रभर रांग अपेक्षित आहे? प्रत्येक गाडीवर ड्रायव्हरचा थांबण्याचा खर्च जोडला जातो.",
  busyToggle: "रात्रभर रांग",
  waitingCharge: "प्रत्येक गाडीचा थांबण्याचा खर्च",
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
  compareTitle: "पैसा कुठे जातो",
  compareHint: "प्रत्येक खर्च पाहण्यासाठी बाजार दाबा.",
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
    waiting: "थांबणे",
    buyerCuts: "व्यापारी कपात",
  },
  bestNetLine: (name) => `${name} निव्वळ`,
  axisNote: (from) => `खर्च दिसावा म्हणून मापन ${from} पासून सुरू होते.`,
  trapTag: "सापळा",
  summaryTitle: "पाठवण्यासाठी तयार संदेश",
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
  welcomeKicker: "बाजारात माल विकणाऱ्या शेतकऱ्यांसाठी",
  welcomeTitle: "तुमच्या पिकाला खरोखर सर्वाधिक पैसे कुठे मिळतील ते जाणून घ्या",
  welcomeQuote: "बाजार भाव सांगतो, पण नफा तर पूर्ण हिशोबच सांगतो.",
  welcomeSteps: [
    "तुमचे पीक, प्रमाण आणि गाव सांगा",
    "ट्रक, हमाली आणि अडत वजा करून आम्ही प्रत्येक बाजाराची तुलना करू",
    "सर्वोत्तम ठिकाण आणि पाठवण्यासाठी तयार संदेश मिळवा",
  ],
  chooseCrop: "सुरू करण्यासाठी तुमचे पीक निवडा",
  chooseCropHint: "तुमचे पीक दाबा. फॉर्म तेच पीक निवडून उघडेल.",
  liveDemo: "▶ लाइव्ह डेमो पाहा",
  demoLabel: "लाइव्ह डेमो",
  demoSentence: "माझ्याकडे ५० क्विंटल सोयाबीन आहे, औसाहून, व्यापाऱ्याचा भाव 4150 आहे",
  stopDemo: "डेमो थांबवा",
  tryYourself: "स्वतः वापरून पाहा →",
  demoTakeOver: "स्वतः चालवण्यासाठी कुठेही दाबा.",
  capType: "शेतकरी बोलून किंवा लिहून सांगतो की तो काय विकत आहे.",
  capFill: "फॉर्म आपोआप भरतो, आणि प्रत्येक बाजाराचा हिशोब ट्रक, हमाली आणि अडत वजा करून लगेच होतो.",
  capResult: (winner, net) => `उत्तर: ${winner} येथे विका, हातात सुमारे ${net}/क्विंटल.`,
  capSlider: "खर्च बदलला की उत्तर बदलते. ट्रक भाडे कमी झाल्यावर काय होते ते पाहा…",
  capFlip: (winner, value) => `ट्रक भाडे आता ${value} पेक्षा कमी आहे, म्हणून ${winner} येथे जास्त मिळतात: उत्तर बदलले.`,
  capMessage: "शेतकऱ्याच्या भाषेत तयार संदेश, भावाची तारीख आणि प्रामाणिक अंदाज सूचनेसह, WhatsApp वर पाठवण्यासाठी.",
  capDone: "हे आहे BhaavGhar. आता तुमच्या पिकासह वापरून पाहा.",
  start: "सुरू करा →",
  tryDemo: "उदाहरण पाहा",
  stepNames: ["तुमचे पीक", "सर्वोत्तम ठिकाण", "खर्च आणि संदेश"],
  examples: "उदाहरणे",
  liveCalc: "लगेच हिशोब",
  liveCalcHint: "लिहिताच बदलतो. निव्वळ = ट्रक, हमाली, अडत आणि वजनघटीनंतर.",
  liveCalcEmpty: "हिशोब पाहण्यासाठी प्रमाण भरा.",
  costsCol: "खर्च",
  showResult: "सर्वोत्तम ठिकाण दाखवा →",
  seeCosts: "खर्च आणि तयार संदेश पाहा →",
  back: "← मागे",
  editDetails: "माहिती बदला",
  howCompare: "प्रत्येक बाजाराची तुलना",
  costsPageTitle: "तुमचा खर्च हिशोब",
  costsPageHint: "स्लायडर बदला: उत्तर आणि संदेश एकत्र बदलतील.",
  startOver: "पुन्हा सुरू करा",
  loading: "भाव लोड होत आहेत…",
  noData: "या पिकाचे बाजारभाव उपलब्ध नाहीत.",
  footer: "हे संदर्भ भाव आणि तुमच्या खर्च सेटिंगवर आधारित अंदाज आहेत. हमी भाव नाही.",
};

export const UI_TEXT: Readonly<Record<Language, UiText>> = { en, hi, mr };

export const LANGUAGE_LABELS: Readonly<Record<Language, string>> = { en: "English", hi: "हिंदी", mr: "मराठी" };
export const LANGUAGE_SHORT: Readonly<Record<Language, string>> = { en: "EN", hi: "हिं", mr: "म" };
export const SPEECH_LOCALES: Readonly<Record<Language, string>> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };
