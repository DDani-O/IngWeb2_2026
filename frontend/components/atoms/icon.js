/** Átomo `icon` de la biblioteca de componentes (sin estilos propios). */
import { attrs, html } from "../../utils/html.js";

/**
 * Átomo Icon: ícono de Font Awesome.
 * @param {{name: string, label?: string|null, className?: string, family?: "solid"|"brands"}} props
 *   `label` lo hace accesible (role="img"); sin label es decorativo (aria-hidden).
 *   `family` elige la familia de Font Awesome: "solid" (por defecto) o "brands" (logos de marcas).
 */
export function icon({ name, label = null, className = "", family = "solid" } = {}) {
  if (!name) {
    return html``;
  }

  return html`<i ${attrs({
    class: `${family === "brands" ? "fa-brands" : "fa-solid"} ${name} ${className}`.trim(),
    role: label ? "img" : null,
    "aria-label": label,
    "aria-hidden": label ? null : "true",
  })}></i>`;
}
