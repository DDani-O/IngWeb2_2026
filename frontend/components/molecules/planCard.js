/** Molécula `planCard` de la biblioteca de componentes; estilos en planCard.css. */
import { html } from "../../utils/html.js";
import { button } from "../atoms/button.js";

/**
 * Molécula PlanCard: plan de suscripción con precio, beneficios y botón de acción.
 * @param {object} props
 * @param {string} props.name
 * @param {string} props.price
 * @param {string} [props.period="/mes"]
 * @param {string} [props.subtitle]
 * @param {string[]} [props.features]
 * @param {boolean} [props.highlighted=false] plan destacado: borde de acento, etiqueta y botón primario
 * @param {string} [props.badge="Más popular"] etiqueta del plan destacado
 * @param {string} [props.cta="Empezar"] texto del botón
 * @param {string|null} [props.action] data-action del botón (el padre lo atiende por delegación)
 */
export function planCard({
  name,
  price,
  period = "/mes",
  subtitle = "",
  features = [],
  highlighted = false,
  badge = "Más popular",
  cta = "Empezar",
  action = null,
} = {}) {
  return html`
    <article class="plan-card ${highlighted ? "plan-card--highlight" : ""}">
      ${highlighted ? html`<span class="plan-card__badge">${badge}</span>` : ""}
      <h3 class="plan-card__name">${name}</h3>
      <p class="plan-card__price">${price}<span class="plan-card__period">${period}</span></p>
      ${subtitle ? html`<p class="plan-card__subtitle">${subtitle}</p>` : ""}
      <ul class="plan-card__features">${features.map((feature) => html`<li>${feature}</li>`)}</ul>
      ${button({ label: cta, variant: highlighted ? "primary" : "ghost", block: true, action, className: "plan-card__cta" })}
    </article>
  `;
}
