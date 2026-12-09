import type { OptionResult } from "@/engine/types";
import type { UiText } from "./types";

export type NamedOption = Pick<OptionResult, "kind" | "label" | "buyer">;

/**
 * The one rule for naming a selling option, used on screen and in explanations:
 * a mandi by its name, a buyer by the name the farmer typed (else "Buyer N"
 * in the active language), and the single spoken local offer as "Local buyer".
 */
export function optionDisplayName(o: NamedOption, text: Pick<UiText, "localBuyer" | "buyerN">): string {
  if (o.kind === "mandi") return o.label;
  if (o.buyer) return o.buyer.name || text.buyerN(o.buyer.number);
  return text.localBuyer;
}
