/** Organismo `TestimonialCarousel` de la biblioteca de componentes; estilos en TestimonialCarousel.css. */
import { Component } from "../../core/Component.js";
import { attrs, html } from "../../utils/html.js";
import { icon } from "../atoms/icon.js";
import { testimonialCard } from "../molecules/testimonialCard.js";

/**
 * Organismo TestimonialCarousel: muestra un testimonio por vez, con anterior/siguiente, contador,
 * puntos y avance automático. El avance se frena con la pestaña oculta y no arranca con
 * `prefers-reduced-motion`; al tocar una flecha, el temporizador vuelve a empezar.
 *
 * Props: testimonials [{ text, name, role, rating }], intervalMs (0 = sin avance automático).
 * Estado interno: el índice del testimonio visible.
 */
export class TestimonialCarousel extends Component {
  static DEFAULTS = { testimonials: [], intervalMs: 0 };

  constructor(element, options = {}) {
    super(element, options);
    this.index = 0;
    this._timerId = null;
  }

  render() {
    const { testimonials } = this.options;
    if (!testimonials.length) {
      this.element.replaceChildren();
      return;
    }

    const total = testimonials.length;
    this.index = ((this.index % total) + total) % total;

    this.element.innerHTML = html`
      <div class="testimonial-carousel" aria-live="polite">
        <div class="testimonial-carousel__controls">
          ${this._navButton("prev", "fa-chevron-left", "Ver testimonio anterior")}
          <span class="testimonial-carousel__counter">${this.index + 1} / ${total}</span>
          ${this._navButton("next", "fa-chevron-right", "Ver siguiente testimonio")}
        </div>
        ${testimonialCard(testimonials[this.index])}
        <div class="testimonial-carousel__dots" aria-hidden="true">
          ${testimonials.map((_, index) => html`<span class="${index === this.index ? "testimonial-carousel__dot is-active" : "testimonial-carousel__dot"}"></span>`)}
        </div>
      </div>
    `;
  }

  attachEvents() {
    this.listen(this.element, "click", (event) => {
      const nav = event.target.closest("[data-carousel-nav]");
      if (nav) {
        this._go(nav.dataset.carouselNav === "prev" ? -1 : 1);
        this._startAutoplay();
      }
    });
    this.listen(document, "visibilitychange", () => (document.hidden ? this._stopAutoplay() : this._startAutoplay()));
    this._startAutoplay();
  }

  destroy() {
    this._stopAutoplay();
    super.destroy();
  }

  _navButton(direction, iconName, label) {
    return html`<button ${attrs({ class: "testimonial-carousel__nav", type: "button", "data-carousel-nav": direction, "aria-label": label })}>${icon({ name: iconName })}</button>`;
  }

  _go(step) {
    this.index += step;
    this.render();
  }

  _startAutoplay() {
    this._stopAutoplay();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!this.options.intervalMs || this.options.testimonials.length <= 1 || reducedMotion) {
      return;
    }

    this._timerId = window.setInterval(() => this._go(1), this.options.intervalMs);
  }

  _stopAutoplay() {
    if (this._timerId !== null) {
      window.clearInterval(this._timerId);
      this._timerId = null;
    }
  }
}
