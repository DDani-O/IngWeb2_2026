/** Molécula `featureCard` de la biblioteca de componentes; estilos en featureCard.css. */
import { html } from "../../utils/html.js";
import { icon as renderIcon } from "../atoms/icon.js";

/**
 * Molécula FeatureCard: ícono, título y texto de una funcionalidad o ventaja.
 * @param {object} props
 * @param {string} props.icon clase de Font Awesome
 * @param {string} props.title
 * @param {string} props.text
 * @param {number|null} [props.step] número de paso sobre el ícono (solo en `layout: "stacked"`)
 * @param {"stacked"|"inline"} [props.layout="stacked"] stacked: ícono grande arriba y centrado
 *   (pasos de "Cómo funciona"); inline: ícono al lado del título, alineado a la izquierda (ventajas).
 */
export function featureCard({ icon, title, text, step = null, layout = "stacked" } = {}) {
  if (layout === "inline") {
    return html`
      <article class="feature-card feature-card--inline">
        <h3 class="feature-card__title">${renderIcon({ name: icon, className: "accent" })}${title}</h3>
        <p class="feature-card__text">${text}</p>
      </article>
    `;
  }

  return html`
    <article class="feature-card">
      <span class="feature-card__icon">
        ${renderIcon({ name: icon })}
        ${step !== null ? html`<span class="feature-card__step">${step}</span>` : ""}
      </span>
      <h3 class="feature-card__title">${title}</h3>
      <p class="feature-card__text">${text}</p>
    </article>
  `;
}
