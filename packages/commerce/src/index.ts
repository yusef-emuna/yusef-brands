/**
 * Stage 1 commerce contract placeholder.
 *
 * Rules (from AGENTS.md & DECISIONS.md):
 * - No Stripe or Lemon Squeezy accounts or SDKs in Stage 1.
 * - Commerce slots remain disabled (`enabled: false`) until explicitly approved.
 * - Riba-based BNPL / installment financing is permanently prohibited.
 */

export type CommerceMode = "store" | "donation" | "subscription" | "specialty-content";

export type FutureCommerceProvider = "stripe" | "lemon-squeezy";

/** Explicitly disallowed payment methods under Islamic values screen. */
export const FORBIDDEN_BNPL_METHODS = [
  "klarna",
  "afterpay_clearpay",
  "affirm",
  "sezzle",
  "zip",
  "paypal_pay_later",
] as const;

export interface CommerceSlotConfig {
  enabled: false;
  brand: "collective-remembering" | "divinerightly" | "emuna-institute" | "panafricaconnect";
  mode: CommerceMode;
  label?: string;
}

export const STAGE_1_COMMERCE_ENABLED = false as const;

export function createDisabledCommerceSlot(
  brand: CommerceSlotConfig["brand"],
  mode: CommerceMode,
  label?: string
): CommerceSlotConfig {
  return {
    enabled: false,
    brand,
    mode,
    label,
  };
}
