/** Molécula `testimonialCard` de la biblioteca de componentes; estilos en testimonialCard.css. */
import { html } from "../../utils/html.js";
import { icon } from "../atoms/icon.js";

const MAX_RATING = 5;

/**
 * Molécula TestimonialCard: cita de un usuario con su puntaje en estrellas.
 * @param {{text: string, name: string, role?: string, rating?: number}} props
 *   `rating` va de 1 a 5 (se recorta a ese rango).
 */
export function testimonialCard({ text, name, role = "", rating = MAX_RATING } = {}) {
  const stars = Math.min(Math.max(Math.round(rating), 1), MAX_RATING);

  return html`
    <article class="testimonial-card">
      <div class="testimonial-card__stars" role="img" aria-label="${stars} de ${MAX_RATING} estrellas">
        ${Array.from({ length: stars }, () => icon({ name: "fa-star" }))}
      </div>
      <p class="testimonial-card__quote">"${text}"</p>
      <p class="testimonial-card__name">${name}</p>
      ${role ? html`<p class="testimonial-card__role">${role}</p>` : ""}
    </article>
  `;
}
