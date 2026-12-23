import type { LaunchMode } from "./launch-types";

export type CheckoutState = "loading" | "test" | "live" | "closed";

/**
 * What the purchase buttons show before the sale status arrives. A launched site starts on sale, so
 * buyers never see "not on sale yet" while the page loads. In pre-launch the status stays unknown.
 */
export function initialCheckoutState(mode: LaunchMode): CheckoutState {
  return mode === "live" ? "live" : "loading";
}

/**
 * State after /api/checkout/config answers. An explicit "closed" always wins. "unknown" (the central
 * checkout didn't answer) or a failed request (undefined) keeps a launched site on sale: the buttons
 * only link to the central checkout, which alone decides whether it takes a payment.
 */
export function resolveCheckoutState(mode: LaunchMode, reported: string | undefined): CheckoutState {
  if (reported === "live" || reported === "test" || reported === "closed") return reported;
  return mode === "live" ? "live" : "closed";
}
