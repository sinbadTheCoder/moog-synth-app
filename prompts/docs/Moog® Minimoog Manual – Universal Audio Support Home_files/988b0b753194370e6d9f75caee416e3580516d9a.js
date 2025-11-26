/**
 * Alerts extension for Zendesk Guide v1.1.1
 *
 * Copyright (c) 2014-2024 Lotus Themes
 * https://www.lotusthemes.com
 */

(function () {
  const LOCAL_STORAGE_KEY = "alerts:closed_ids";

  const alertStyles = `
    .alert {
      display: flex;
      flex-flow: row nowrap;
      padding: 1rem;
      align-items: center;
      position: relative;
    }

    .alert,
    .alert * {
      box-sizing: border-box;
    }

    .alert {
      color: var(--alert-text-color);
      background-color: var(--alert-bg-color);
    }

    .alert__body,
    .alert__close {
      margin-left: 1rem;
    }

    .alert--alert_info {
      --alert-bg-color: #44a9ef;
      --alert-text-color: #fff;
    }

    .alert--alert_success {
      --alert-bg-color: #1eca94;
      --alert-text-color: #fff;
    }


    .alert--alert_warning {
      --alert-bg-color: #f8d88b;
      --alert-text-color: #333;
    }

    .alert--alert_danger {
      --alert-bg-color: #ff7f7f;
      --alert-text-color: #fff;
    }

    .alert__icon {
      width: 2rem;
      height: 2rem;
      flex-shrink: 0;
    }

    .alert__close {
      margin: 0;
      border: 0;
      background-image: none;
      background-color: transparent;
      color: var(--alert-text-color);
      flex-shrink: 0;
    }

    .alert__close svg {
      width: 1.5rem;
      height: 1.5rem;
    }

    .alert__body {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .alert__body * {
      margin-bottom: 0;
    }
    .alert__body > * + * {
      margin-top: 0.5rem;
    }

    .alert__title {
      font-weight: var(--alert-font-weight-bold, bold);
    }

    .alert__text:empty {
      display: none;
    }

    .alert__text a {
      color: currentColor;
      text-decoration: underline;
    }`;

  class LotusAlertItem extends HTMLElement {
    connectedCallback() {
      const alertsStyleSheetId = "lotus-alerts-styles";
      if (!document.getElementById(alertsStyleSheetId)) {
        const styleEl = document.createElement("style");
        styleEl.id = alertsStyleSheetId;
        styleEl.innerHTML = alertStyles;
        document.head.appendChild(styleEl);
      }
      this.articleId = this.getAttribute("article-id");
      this.closeButton = this.querySelector('[data-target="close"]');
      if (this.closeButton) {
        this.closeButton.addEventListener("click", this.handleClose.bind(this));
      }
    }

    getClosedAlertsIds() {
      return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
    }

    handleClose() {
      const closedAlertsIds = this.getClosedAlertsIds();
      if (!closedAlertsIds.includes(this.articleId)) {
        closedAlertsIds.push(parseInt(this.articleId, 10));
      }
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(closedAlertsIds));
      this.remove();
    }
  }

  customElements.define("lotus-alert", LotusAlertItem);

  class LotusAlerts extends HTMLElement {
    constructor() {
      super();
      this.options = {
        labels: [
          "alert_info",
          "alert_warning",
          "alert_danger",
          "alert_success",
        ],
      };
    }

    async connectedCallback() {
      const urls = this.options.labels.map(
        (label) =>
          `/api/v2/help_center/${LotusUtils.getLocale()}/articles.json?label_names=${label}`
      );
      const masterPromiseResolved = await Promise.all(
        urls.map((u) => fetch(u).then((response) => response.json()))
      );
      const articles = masterPromiseResolved
        .flatMap((e) => e.articles)
        .filter((el) => !el.draft);
      this.render(articles);
    }

    getActiveAlerts(articles) {
      const closedAlertsIds = this.getClosedAlertsIds();
      return articles.filter(
        (article) => !closedAlertsIds.includes(article.id)
      );
    }

    getClosedAlertsIds() {
      return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
    }

    getAlertTemplate(article) {
      const labelName = this.options.labels.filter((label) =>
        article.label_names.includes(label)
      )[0];

      const { id, title, body } = article;
      const hasBody = body && body.length > 0;
      const text = hasBody ? body.replace(/<p>[\s]*<\/p>/, "") : "";

      let icon;
      switch (labelName) {
        case "alert_info":
          icon = `<svg class="alert__icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
      </svg>`;
          break;
        case "alert_warning":
          icon = `<svg class="alert__icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>`;
          break;
        case "alert_danger":
          icon = `<svg class="alert__icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>`;
          break;
        case "alert_success":
          icon = `<svg class="alert__icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" >
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>`;
          break;
        default: {
          console.log("Empty action received.");
        }
      }

      return `
    <lotus-alert article-id="${id}" class="alert alert--${labelName}">
      ${icon}
      <div class="alert__body">
        <div class="alert__title">${title}</div>
        <div class="alert__text">${text}</div>
      </div>
        <button class="alert__close" data-target="close">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span class="sr-only">Close</span>
        </button>
    </lotus-alert>
  `;
    }

    prepareTemplate(articles) {
      return this.getActiveAlerts(articles)
        .map((article) => this.getAlertTemplate(article))
        .join("");
    }

    render(articles) {
      const template = this.prepareTemplate(articles);
      this.innerHTML = template;
    }
  }
  customElements.define("lotus-alerts", LotusAlerts);

  function initAlerts() {
    this.previewBar = document.getElementById("preview-bar-container");
    this.navbar = document.getElementById("navbar-container");
    if (document.querySelector("lotus-alerts")) return;

    const alerts = document.createElement("lotus-alerts");

    if (this.previewBar) {
      this.previewBar.after(alerts);
    } else if (this.navbar) {
      this.navbar.after(alerts);
    } else {
      document.body.prepend(alerts);
    }
  }

  window.addEventListener("DOMContentLoaded", initAlerts);
})();
