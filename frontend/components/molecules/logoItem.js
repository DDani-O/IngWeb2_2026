/** Molécula `logoItem` de la biblioteca de componentes; estilos en logoItem.css. */
import { html } from "../../utils/html.js";
import { icon } from "../atoms/icon.js";

/**
 * Molécula LogoItem: logo de una marca (ícono de Font Awesome Brands) con su nombre.
 * @param {{name: string, icon?: string}} props `icon` es la clase de la marca (ej. "fa-cc-visa").
 */
export function logoItem({ name, icon: brandIcon = null } = {}) {
  return html`
    <div class="logo-item">
      ${icon({ name: brandIcon, family: "brands" })}
      <span>${name}</span>
    </div>
  `;
}
