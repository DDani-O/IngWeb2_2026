/** Landing pública: secciones informativas y modales de login y registro. */
import { Component } from "../../core/Component.js";
import { featureCard } from "../../components/molecules/featureCard.js";
import { logoItem } from "../../components/molecules/logoItem.js";
import { planCard } from "../../components/molecules/planCard.js";
import { AuthModals } from "../../components/organisms/AuthModals.js";
import { TestimonialCarousel } from "../../components/organisms/TestimonialCarousel.js";
import { LANDING_CONTENT, UI_LAYOUT, UI_TIMING } from "../../utils/constants.js";
import { isSafeRelativeUrl, parseQueryString } from "../../utils/helpers.js";
import { html } from "../../utils/html.js";

/** Página `#/`. `?modal=login|register` abre el modal correspondiente al entrar. */
export class LandingPage extends Component {
  static template = "./pages/public/landing.html";

  constructor(element, options = {}) {
    super(element, options);
    this.authModals = null;
  }

  render() {
    this._renderLandingNavLinks();
    this._renderLandingBrands();
    this._renderLandingFeatures();
    this._renderLandingAdvantages();
    this._renderLandingPlans();

    const yearElement = this.element.querySelector("#landingYear");
    if (yearElement) {
      yearElement.textContent = String(new Date().getFullYear());
    }
  }

  attachEvents() {
    this.authModals = this.mountChild(AuthModals, "#landingAuthModals", {
      authManager: this.options.authManager,
      showToast: this.options.showToast,
    });
    this.listen(this.element, "auth-success", (event) => this._navigateByRole(event.detail.user.role));
    this.mountChild(TestimonialCarousel, "#landingTestimonialsGrid", {
      testimonials: LANDING_CONTENT.testimonials,
      intervalMs: UI_TIMING.TESTIMONIAL_AUTOPLAY_MS,
    });
    this._wireLandingInteractions();
    this._playDemoVideo();
    this._openModalFromQuery(this.options.query);
  }

  /**
   * El router la llama cuando solo cambia la query (p. ej. #/?modal=login estando en la landing).
   */
  onRouteUpdate(to) {
    this.options.query = to.query;
    this._openModalFromQuery(to.query);
  }

  _openModalFromQuery(query = {}) {
    if (query.modal === "login" || query.modal === "register") {
      this.openAuthModal(query.modal);
    }
  }

  /** Abre el modal de login o de registro (cierra el otro). @param {"login"|"register"} mode */
  openAuthModal(mode = "login") {
    this.authModals?.open(mode);
  }

  /** Los modales y el carrusel se liberan solos: son hijos montados con `mountChild`. */
  destroy() {
    this.authModals = null;
    super.destroy();
  }

  /**
   * Arranca el video de demo al entrar. Va desde acá y no con `autoplay` en el HTML para
   * respetar `prefers-reduced-motion`: con esa preferencia queda quieto, con su portada, y
   * solo se descarga si el usuario le da play. Está silenciado, así que el navegador lo deja
   * reproducirse solo; si igual lo bloquea, queda la portada con los controles.
   */
  _playDemoVideo() {
    const video = this.element.querySelector(".landing-video-card__player");
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    video.play().catch(() => {});
  }

  _wireLandingInteractions() {
    this.element.querySelectorAll("[data-scroll-target]").forEach((node) => {
      this.listen(node, "click", (event) => {
        if (event.currentTarget instanceof HTMLAnchorElement) {
          event.preventDefault();
        }

        const targetId = node.dataset.scrollTarget;
        if (targetId) {
          this._scrollToLandingSection(targetId);
        }
      });
    });

    this.element.querySelectorAll("[data-auth-open]").forEach((node) => {
      this.listen(node, "click", () => {
        this.openAuthModal(node.dataset.authOpen);
      });
    });

    this.listen(this.element.querySelector("#landingPlansGrid"), "click", (event) => {
      if (event.target.closest('[data-action="register"]')) {
        this.openAuthModal("register");
      }
    });
  }

  /**
   * Después de entrar vuelve a la ruta que se había pedido (`next`) o al inicio del rol.
   * Si `next` es de otro rol, el guard del router lo redirige al inicio que corresponde.
   */
  _navigateByRole(role) {
    const next = this.options.query?.next;
    if (next && isSafeRelativeUrl(next)) {
      const [path, queryString = ""] = next.split("?");
      this.options.router?.navigate(path, parseQueryString(queryString));
      return;
    }

    this.options.router?.navigate(this.options.authManager.getDefaultRouteForRole(role));
  }

  _scrollToLandingSection(targetId) {
    const target = this.element.querySelector(`#${targetId}`);
    if (!target) {
      return;
    }

    const navbar = this.element.querySelector(".landing-navbar");
    const navbarHeight = navbar?.getBoundingClientRect().height || 0;
    const extraOffset = UI_LAYOUT.LANDING_SCROLL_OFFSET;
    const targetTop = window.scrollY + target.getBoundingClientRect().top;

    window.scrollTo({
      top: Math.max(targetTop - navbarHeight - extraOffset, 0),
      behavior: "smooth",
    });
  }

  /** Links a las secciones de la landing (estilo propio de la navbar pública, en landing.css). */
  _renderLandingNavLinks() {
    this._renderList("#landingNavLinks", LANDING_CONTENT.nav, (item) =>
      html`<button class="landing-nav-link" data-scroll-target="${item.id}" type="button">${item.label}</button>`
    );
  }

  _renderLandingBrands() {
    this._renderList("#landingBrandsTrack", LANDING_CONTENT.brands, logoItem);
  }

  _renderLandingFeatures() {
    this._renderList("#landingFeaturesGrid", LANDING_CONTENT.features, (feature, index) =>
      featureCard({ icon: feature.icon, title: feature.title, text: feature.description, step: index + 1 })
    );
  }

  _renderLandingAdvantages() {
    this._renderList("#landingAdvantagesGrid", LANDING_CONTENT.advantages, (item) => featureCard({ ...item, layout: "inline" }));
  }

  _renderLandingPlans() {
    this._renderList("#landingPlansGrid", LANDING_CONTENT.plans, (plan) => planCard({ ...plan, action: "register" }));
  }

  /** Dibuja una lista de contenido fijo con la molécula que corresponde. */
  _renderList(selector, items, renderItem) {
    const container = this.element.querySelector(selector);
    if (container) {
      container.innerHTML = html`${items.map(renderItem)}`;
    }
  }
}
