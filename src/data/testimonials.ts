/**
 * Genuine, verified customer feedback only. Each entry must be traceable to a
 * real purchase and published with the customer's permission. Empty = hidden.
 */
export interface Testimonial { quote: string; name: string; role?: string; verifiedPurchase: boolean; date: string }
export const testimonials: Testimonial[] = [];
