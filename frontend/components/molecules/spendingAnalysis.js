/** Bloques del análisis de consumo (indicadores, gráficos, ranking e inusuales) que comparten varias páginas. */
import { formatCurrency, formatDate, formatMonth, formatShortDate } from "../../utils/formatters.js";
import { html } from "../../utils/html.js";
import { alertItem } from "./alertItem.js";
import { mediaItem } from "./mediaItem.js";
import { emptyState } from "./stateBlock.js";
import { statCard } from "./statCard.js";

/**
 * Bloques de presentación del análisis de consumo (modelo de analysisService).
 * Los comparten el dashboard del cliente, patrones de consumo y el análisis por cliente del asesor.
 */

/** KPIs principales del análisis. */
export function analysisStats(analysis) {
  return html`
    ${statCard({ label: "Gasto del mes", icon: "fa-money-bill-wave", value: analysis.totalThisMonth, format: "currency", subtitle: "Mes en curso", trend: { value: analysis.changeVsPreviousMonth, label: "vs. mismo periodo del mes anterior" } })}
    ${statCard({ label: "Promedio mensual", icon: "fa-chart-column", value: analysis.monthlyAverage, format: "currency", subtitle: "Meses completos anteriores con gastos" })}
    ${statCard({ label: "Categoría principal", icon: "fa-tag", value: analysis.dominantCategory?.name || "--", format: "text", subtitle: analysis.dominantCategory ? `${analysis.dominantCategory.percentage}% de los gastos` : "Sin gastos registrados" })}
    ${statCard({ label: "Gastos inusuales", icon: "fa-magnifying-glass", value: analysis.unusualExpenses.length, subtitle: "Últimos 30 días" })}
  `;
}

/**
 * Props de ChartCard para los gráficos de la consigna: por día, por categoría (torta) y por mes (barras con promedio).
 * @param {object} analysis
 * @param {{categoryLink?: object}} options
 */
export function analysisCharts(analysis, { categoryLink = null } = {}) {
  // La línea de promedio es el mismo `gasto_promedio_mensual` del KPI (backend/README.md §4), no un
  // promedio simple de la serie: así los dos números que se ven en pantalla coinciden.
  const average = analysis.monthlyAverage || 0;

  return {
    daily: {
      title: "Gastos por día (últimas 2 semanas)",
      icon: "fa-chart-line",
      type: "line",
      valueFormat: "currency",
      labels: analysis.byDay.map((item) => formatShortDate(item.date)),
      datasets: [{ label: "Gasto diario", data: analysis.byDay.map((item) => item.amount) }],
    },
    category: {
      title: "Gastos por categoría",
      icon: "fa-chart-pie",
      type: "doughnut",
      valueFormat: "currency",
      labels: analysis.byCategory.map((item) => item.category),
      datasets: [{ label: "Gasto", data: analysis.byCategory.map((item) => item.amount) }],
      link: categoryLink,
    },
    monthly: {
      title: "Gasto mensual",
      icon: "fa-chart-column",
      type: "bar",
      valueFormat: "currency",
      caption: "Últimos 7 meses. La línea punteada es el promedio.",
      labels: analysis.byMonth.map((item) => formatMonth(item.month)),
      datasets: [
        { label: "Gasto mensual", data: analysis.byMonth.map((item) => item.amount) },
        { label: "Promedio", kind: "line", dashed: true, data: analysis.byMonth.map(() => Math.round(average * 100) / 100) },
      ],
    },
  };
}

/** Cantidad de categorías que se muestran en el gráfico de evolución por categoría. */
const EVOLUTION_TOP_CATEGORIES = 4;

/**
 * Gasto mensual de una categoría, alineado con la serie de meses (0 en los meses sin gastos).
 * @returns {number[]}
 */
function monthlyAmountsOf(analysis, category) {
  return analysis.byMonth.map(
    ({ month }) => analysis.byMonthCategory.find((item) => item.month === month && item.category === category)?.amount || 0
  );
}

/**
 * Props de ChartCard de la página Patrones: distribución por categoría, gasto mensual,
 * evolución de las categorías principales y gastos inusuales contra su promedio.
 * @returns {{category: object, monthly: object, byCategory: object, unusual: object}}
 */
export function patternCharts(analysis) {
  const monthLabels = analysis.byMonth.map((item) => formatMonth(item.month));
  const topCategories = analysis.byCategory.slice(0, EVOLUTION_TOP_CATEGORIES).map((item) => item.category);

  return {
    category: {
      title: "Distribución por categoría",
      icon: "fa-chart-pie",
      type: "doughnut",
      valueFormat: "percent",
      // Va al lado de la lista de categorías, que es más alta y ya funciona como leyenda.
      height: "fill",
      showLegend: false,
      labels: analysis.byCategory.map((item) => item.category),
      datasets: [{ label: "Porcentaje", data: analysis.byCategory.map((item) => item.percentage) }],
    },
    monthly: {
      title: "Gasto total mensual",
      icon: "fa-chart-line",
      type: "line",
      valueFormat: "currency",
      labels: monthLabels,
      datasets: [{ label: "Gasto mensual", data: analysis.byMonth.map((item) => item.amount) }],
    },
    byCategory: {
      title: "Evolución por categoría",
      icon: "fa-chart-line",
      type: "line",
      valueFormat: "currency",
      labels: monthLabels,
      datasets: topCategories.map((category) => ({ label: category, data: monthlyAmountsOf(analysis, category) })),
    },
    unusual: {
      title: "Inusual vs. promedio de la categoría",
      icon: "fa-chart-column",
      type: "bar",
      valueFormat: "currency",
      emptyMessage: "No hay gastos inusuales para comparar.",
      labels: analysis.unusualExpenses.map((item) => item.merchant),
      datasets: [
        { label: "Promedio de la categoría", data: analysis.unusualExpenses.map((item) => item.categoryAverage) },
        { label: "Gasto detectado", data: analysis.unusualExpenses.map((item) => item.amount) },
      ],
    },
  };
}

/** Ranking de comercios por monto (consigna §4.4). */
export function merchantRanking(ranking) {
  return ranking.length
    ? html`${ranking.map((merchant, index) =>
        mediaItem({ variant: "accent", leading: html`${index + 1}.`, title: merchant.merchant, subtitle: `${merchant.count} compras`, trailing: formatCurrency(merchant.amount) })
      )}`
    : emptyState({ icon: "fa-store", title: "Sin comercios todavía", message: "Cuando haya gastos registrados vas a ver acá los comercios más frecuentes." });
}

/** Gastos inusuales detectados por el backend (consigna §4.5). */
export function unusualExpenseList(unusualExpenses) {
  return unusualExpenses.length
    ? html`${unusualExpenses.map((item) =>
        alertItem({
          tone: item.deviationPercent >= 100 ? "danger" : "warning",
          title: `${item.merchant} · ${item.category}`,
          description: `${formatDate(item.date)}: ${formatCurrency(item.amount)} contra un promedio de ${formatCurrency(item.categoryAverage)} (+${item.deviationPercent}%).`,
        })
      )}`
    : emptyState({ icon: "fa-circle-check", title: "Sin gastos inusuales", message: "No se detectaron gastos fuera del patrón en los últimos 30 días." });
}
