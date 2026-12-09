import type { Commodity, Language } from "@/schemas/domain";

/** Crop names shown on screen and used in explanations. */
export const COMMODITY_NAMES: Readonly<Record<Language, Readonly<Record<Commodity, string>>>> = {
  en: { soybean: "soybean", tur: "tur (pigeon pea)", cotton: "cotton", onion: "onion", chana: "chana (gram)" },
  hi: { soybean: "सोयाबीन", tur: "अरहर (तूर)", cotton: "कपास", onion: "प्याज", chana: "चना" },
  mr: { soybean: "सोयाबीन", tur: "तूर", cotton: "कापूस", onion: "कांदा", chana: "हरभरा" },
};
