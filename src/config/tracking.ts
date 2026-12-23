/**
 * Advertising measurement (Meta Pixel). Off unless NEXT_PUBLIC_META_PIXEL_ID is set, and then only on the
 * live domain and only after the visitor agrees in the cookie banner. The privacy policy section about it is
 * shown only while it is on, so the policy always matches what the site does.
 */
export const metaPixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim();
export const trackingHosts = ["ai-business-automation.prodxstore.com"];
export const checkoutOrigin = "https://pay.prodxstore.com";
export const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
