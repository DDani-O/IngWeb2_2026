/** Página #/asesor/dashboard (asesor): panel de la cartera. */
import { PageController } from "../../core/PageController.js";
import { alertItem } from "../../components/molecules/alertItem.js";
import { dateCard } from "../../components/molecules/dateCard.js";
import { infoCard } from "../../components/molecules/infoCard.js";
import { mediaItem } from "../../components/molecules/mediaItem.js";
import { statCard } from "../../components/molecules/statCard.js";
import { ClientList } from "../../components/organisms/ClientList.js";
import { RecommendationDialog } from "../../components/organisms/RecommendationDialog.js";
import { analysisService } from "../../services/analysis.service.js";
import { clientsService } from "../../services/clients.service.js";
import { recommendationsService } from "../../services/recommendations.service.js";
import { ROUTES } from "../../utils/constants.js";
import { formatMonth } from "../../utils/formatters.js";
import { buildHash, fillRoute } from "../../utils/helpers.js";
import { html } from "../../utils/html.js";

const BOARD_ITEMS_PER_COLUMN = 3;
const SENT_LIMIT = 10;

const clientDetailRoute = (client) => fillRoute(ROUTES.ADVISOR_CLIENTE_DETALLE, { id: client.id });

/** Título de la sección de clientes, con la cantidad asignada. */
const clientsTitle = (count) =>
  html`<h2 class="section-title"><i class="fa-solid fa-users accent" aria-hidden="true"></i>Mis Clientes (${count} asignados)</h2>`;

/**
 * Dashboard del asesor: estado de la cartera, clientes, análisis por perfil y recomendaciones enviadas.
 */
export class AsesorDashboardPage extends PageController {
  static template = "./pages/asesor/dashboard.html";

  constructor(element, options = {}) {
    super(element, options);
    this.clients = [];
    this.charts = {};
  }

  render() {
    const firstName = (this.options.authManager?.getCurrentUser()?.fullName || "").split(" ")[0];
    this._setText("#advisorWelcome", firstName ? `Hola, ${firstName}!` : "Hola!");
    this.element.querySelector("#advisorDate").innerHTML = dateCard();

    this.clientList = this.mountChild(ClientList, "#advisorClientsList", {
      actions: [{ action: "analysis", label: "Ver análisis", href: (client) => buildHash(clientDetailRoute(client)) }],
      header: clientsTitle(0),
      empty: { icon: "fa-users", title: "Todavía no tenés clientes asignados" },
    });
    this.dialog = this.mountChild(RecommendationDialog, "#advisorRecommendationDialog", { idPrefix: "advisorDashboardRec" });

    this._loadData(async () => {
      const [summary, clients, sent] = await Promise.all([
        analysisService.getAdvisorSummary(),
        clientsService.list(),
        recommendationsService.listSent({ limit: SENT_LIMIT }),
      ]);
      if (!this._isAlive()) {
        return;
      }

      this.clients = clients;
      this.dialog.setRecipients(clients);
      this._renderAlerts(summary.alerts);
      this._renderStats(summary);
      this._renderClients();
      this._renderCharts(summary);
      this._renderRecommendations(sent);
    });
  }

  attachEvents() {
    this.listen(this.element, "client-action", (event) => this.options.router?.navigate(clientDetailRoute(event.detail.client)));
    this.listen(this.element, "recommendation-submit", (event) => this._createRecommendation(event.detail.recommendation));
    this.listen(this.element.querySelector('[data-action="new-recommendation"]'), "click", () => this.dialog.open());
  }

  _renderAlerts(alerts) {
    this.element.querySelector("#advisorAlerts").innerHTML = html`${alerts.map((alert) => alertItem({ title: alert.title, description: alert.description, tone: alert.level }))}`;
  }

  _renderStats(summary) {
    const readRate = summary.sentRecommendations ? Math.round((summary.readRecommendations / summary.sentRecommendations) * 100) : 0;
    this.element.querySelector("#advisorStats").innerHTML = html`
      ${statCard({ label: "Clientes activos", icon: "fa-users", value: summary.activeClients, subtitle: "Asignados a tu cartera" })}
      ${statCard({ label: "Recomendaciones leídas", icon: "fa-envelope-open-text", value: readRate, format: "percent", subtitle: `${summary.readRecommendations} de ${summary.sentRecommendations} enviadas` })}
      ${statCard({ label: "Clientes con gastos inusuales", icon: "fa-circle-exclamation", value: summary.clientsWithAlerts, subtitle: "Requieren seguimiento" })}
    `;
  }

  _renderClients() {
    this.clientList.update({ clients: this.clients, header: clientsTitle(this.clients.length) });
  }

  _renderCharts(summary) {
    this._showCharts({
      "#advisorProfileChart": {
        title: "Clientes por perfil de gasto",
        icon: "fa-chart-pie",
        type: "doughnut",
        labels: summary.profileDistribution.map((item) => item.profile),
        datasets: [{ label: "Clientes", data: summary.profileDistribution.map((item) => item.count) }],
      },
      "#advisorSpendChart": {
        title: "Gasto mensual por perfil",
        icon: "fa-chart-column",
        type: "bar",
        valueFormat: "currency",
        caption: "Suma del gasto promedio mensual de los clientes de cada perfil.",
        labels: summary.spendByProfile.map((item) => item.profile),
        datasets: [{ label: "Gasto", data: summary.spendByProfile.map((item) => item.amount) }],
      },
      "#advisorActivityChart": {
        title: "Actividad de clientes (últimos 7 meses)",
        icon: "fa-chart-line",
        type: "line",
        caption: "Clientes que registraron al menos un gasto en el mes.",
        labels: summary.monthlyActivity.map((item) => formatMonth(item.month)),
        datasets: [{ label: "Clientes activos", data: summary.monthlyActivity.map((item) => item.activeClients) }],
      },
    });
  }

  _renderRecommendations(sent) {
    const column = (title, icon, items) =>
      infoCard({
        title,
        icon,
        subtitle: `${items.length} recomendaciones`,
        body: items.length
          ? html`<div class="media-list">${items.slice(0, BOARD_ITEMS_PER_COLUMN).map((item) => mediaItem({ title: item.title, subtitle: item.clientName }))}</div>`
          : html`<p class="text-muted">Sin recomendaciones.</p>`,
      });

    this.element.querySelector("#advisorRecommendations").innerHTML = html`
      ${column("Sin leer", "fa-envelope", sent.filter((item) => !item.read))}
      ${column("Leídas", "fa-envelope-open", sent.filter((item) => item.read))}
    `;
  }

  async _createRecommendation(recommendation) {
    this.dialog.setBusy(true);
    const created = await this._runAction(() => recommendationsService.create(recommendation), {
      successMessage: "Recomendación creada y enviada al cliente.",
    });
    this.dialog.setBusy(false);

    if (!created || !this._isAlive()) {
      return;
    }

    this.dialog.close();
    const sent = await this._runAction(() => recommendationsService.listSent({ limit: SENT_LIMIT }));
    if (sent && this._isAlive()) {
      this._renderRecommendations(sent);
    }
  }
}
