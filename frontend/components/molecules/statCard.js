/** Molécula `statCard` de la biblioteca de componentes; estilos en statCard.css. */
import { formatCurrency } from "../../utils/formatters.js";
import { html } from "../../utils/html.js";
import { icon as renderIcon } from "../atoms/icon.js";
import { trend as renderTrend } from "../atoms/trend.js";

/**
 * Formatea un valor de KPI según su tipo; es el único lugar donde se decide ese formato.
 * @param {*} value
 * @param {"currency"|"number"|"percent"|"text"} format
 */
function formatStatValue(value, format = "number") {
  if (value === null || value === undefined || value === "") {
    return "--";
  }

  switch (format) {
    case "currency":
      return formatCurrency(value);
    case "percent":
      return `${value}%`;
    case "number":
      return Number(value).toLocaleString("es-AR");
    default:
      return String(value);
  }
}

/**
 * Molécula StatCard (KPI).
 * @param {object} props
 * @param {string} props.label
 * @param {*} props.value
 * @param {"currency"|"number"|"percent"|"text"} [props.format="number"]
 * @param {string} [props.icon] ícono de Font Awesome (p. ej. "fa-tag"), en el verde de la app como los de las tarjetas.
 * @param {string} [props.subtitle]
 * @param {{value: number|null, label?: string, goodWhen?: "up"|"down"}|null} [props.trend]
 */
export function statCard({ label, value, format = "number", icon = "", subtitle = "", trend = null } = {}) {
  return html`
    <article class="stat-card">
      <div class="stat-card__head">
        <p class="stat-card__label">${label}</p>
        ${renderIcon({ name: icon, className: "stat-card__icon accent" })}
      </div>
      <p class="stat-card__value">${formatStatValue(value, format)}</p>
      ${subtitle ? html`<p class="stat-card__sub">${subtitle}</p>` : ""}
      ${trend ? html`<p class="stat-card__trend">${renderTrend(trend)}</p>` : ""}
    </article>
  `;
}
