/** Organismo `ClientList` de la biblioteca de componentes (sin estilos propios: usa `section-header` y `client-grid`). */
import { Component } from "../../core/Component.js";
import { attrs, html } from "../../utils/html.js";
import { CLIENT_TABLE_COLUMNS, CLIENT_VIEW_MODES, clientCard } from "../molecules/clientCard.js";
import { emptyState } from "../molecules/stateBlock.js";
import { DataTable } from "./DataTable.js";
import { ViewToggle } from "./ViewToggle.js";

/**
 * Organismo ClientList: la cartera de clientes en tarjetas o en tabla, con el selector de vista.
 * Lo usan el dashboard y la gestión de clientes del asesor.
 *
 * Props:
 * - clients: clientes del modelo de clientsService
 * - actions: [{ action, label, variant?, href?(client) }]. En las tarjetas, una acción con `href`
 *   es un link que navega solo; en la tabla todas son botones y emiten el evento
 * - header: SafeHtml a la izquierda del selector de vista (título o contador)
 * - announceHeader: true para que los lectores de pantalla anuncien el header al cambiar (contador de filtros)
 * - empty: { icon, title, message } — se muestra si no hay clientes
 * - caption: descripción accesible de la tabla
 * - label: nombre accesible del selector de vista
 *
 * Eventos: `client-action` { action, id, client } desde las tarjetas o la tabla.
 * La vista elegida (tarjetas o tabla) es estado interno y se conserva al actualizar las props.
 */
export class ClientList extends Component {
  static DEFAULTS = {
    clients: [],
    actions: [],
    header: "",
    announceHeader: false,
    empty: { icon: "fa-users", title: "No hay clientes para mostrar" },
    caption: "Clientes asignados",
    label: "Vista de clientes",
  };

  render() {
    if (!this._built) {
      this._build();
    }

    const { clients, empty, header } = this.options;
    this._header.innerHTML = html`${header}`;
    this._cards.innerHTML = clients.length
      ? html`${clients.map((client) => clientCard({ client, actions: this._actionsFor(client) }))}`
      : emptyState(empty);
    this.table.update({ rows: clients, empty, actions: this.options.actions });
  }

  /** Arma el esqueleto y monta los hijos una sola vez; los renders siguientes solo cambian el contenido. */
  _build() {
    this.view = "cards";
    this.element.innerHTML = html`
      <div class="section-header">
        <div ${attrs({ "data-role": "header", "aria-live": this.options.announceHeader ? "polite" : null })}></div>
        <div data-role="view"></div>
      </div>
      <div class="client-grid" data-role="cards"></div>
      <div class="app-hidden" data-role="table"></div>
    `;
    this._header = this.element.querySelector('[data-role="header"]');
    this._cards = this.element.querySelector('[data-role="cards"]');
    this._tableElement = this.element.querySelector('[data-role="table"]');

    this.mountChild(ViewToggle, '[data-role="view"]', { label: this.options.label, value: this.view, modes: CLIENT_VIEW_MODES });
    this.table = this.mountChild(DataTable, this._tableElement, { columns: CLIENT_TABLE_COLUMNS, caption: this.options.caption });
    this._built = true;
  }

  /** Acciones de la tarjeta de un cliente, con el `href` resuelto para ese cliente. */
  _actionsFor(client) {
    return this.options.actions.map((item) => ({ ...item, href: item.href ? item.href(client) : null }));
  }

  attachEvents() {
    this.listen(this.element, "view-change", (event) => {
      event.stopPropagation();
      this.view = event.detail.value;
      this._cards.classList.toggle("app-hidden", this.view === "table");
      this._tableElement.classList.toggle("app-hidden", this.view !== "table");
    });

    this.listen(this.element, "row-action", (event) => {
      event.stopPropagation();
      this._emitAction(event.detail.action, event.detail.id);
    });

    this.listen(this._cards, "click", (event) => {
      const trigger = event.target.closest("[data-action]");
      if (trigger && !trigger.hasAttribute("href")) {
        this._emitAction(trigger.dataset.action, trigger.dataset.id);
      }
    });
  }

  _emitAction(action, id) {
    const client = this.options.clients.find((item) => String(item.id) === String(id));
    if (client) {
      this.dispatch("client-action", { action, id: client.id, client });
    }
  }
}
