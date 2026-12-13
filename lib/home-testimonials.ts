export interface HomeTestimonial {
  name: string;
  card: string;
  quote: string;
}

/**
 * Real reader testimonials only. Leave empty until verified quotes are collected.
 * Format: { name: "First name", card: "Eight of Diamonds", quote: "..." }
 * When empty, TestimonialsSection does not render.
 */
export const HOME_TESTIMONIALS: readonly HomeTestimonial[] = [];
