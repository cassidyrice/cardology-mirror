import { HOME_TESTIMONIALS } from "@/lib/home-testimonials";

/** Renders only when lib/home-testimonials.ts has at least one real entry. */
export function TestimonialsSection() {
  if (HOME_TESTIMONIALS.length === 0) {
    return null;
  }

  return (
    <section id="testimonials" className="bp-section bp-testimonials" aria-labelledby="home-testimonials-title">
      <div className="bp-rule-head">
        <span className="bp-label">Reader notes</span>
      </div>
      <h2 id="home-testimonials-title" className="bp-h2">
        What readers say
      </h2>
      <div className="bp-testimonials-grid">
        {HOME_TESTIMONIALS.map((item) => (
          <figure key={`${item.name}-${item.card}`} className="bp-panel bp-testimonial-card">
            <blockquote className="bp-testimonial-quote">&ldquo;{item.quote}&rdquo;</blockquote>
            <figcaption className="bp-testimonial-meta">
              <strong>{item.name}</strong>
              <span className="bp-quiet">{item.card}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
