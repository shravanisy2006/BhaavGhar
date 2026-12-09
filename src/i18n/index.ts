import type { Language } from "@/schemas/domain";
import { en } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";
import type { UiText } from "./types";

export type { UiText } from "./types";
export { COMMODITY_NAMES } from "./names";
export { optionDisplayName, type NamedOption } from "./optionName";

export const UI_TEXT: Readonly<Record<Language, UiText>> = { en, hi, mr };

export const LANGUAGE_LABELS: Readonly<Record<Language, string>> = { en: "English", hi: "हिंदी", mr: "मराठी" };
export const LANGUAGE_SHORT: Readonly<Record<Language, string>> = { en: "EN", hi: "हिं", mr: "म" };
export const SPEECH_LOCALES: Readonly<Record<Language, string>> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };
