/**
 * Copyright (c) 2014-2024 Lotus Themes
 * https://www.lotusthemes.com
 */

(function () {
  const PROPERTIES = [
    "id",
    "title",
    "name",
    "html_url",
    "position",
    "category_id",
    "parent_section_id",
    "section_id",
    "promoted",
    "category_id",
    "parent_section_id",
  ];

  const ENDPOINTS = {
    sections: `help_center/${LotusUtils.getLocale()}/sections.json`,
    categories: `help_center/${LotusUtils.getLocale()}/categories.json`,
  };

  const MINUTE = 60;

  const nest = (items, id = null, link = "parent_section_id") =>
    items
      .filter((item) => item[link] === id)
      .map((item) => ({
        ...item,
        sections: nest(items, item.id),
      }));

  if (!customElements.get("sidenav-article-list")) {
    class SideNavArticleList extends HTMLElement {
      constructor() {
        super();
        this.articles = [];
        this.sections = [];
      }

      connectedCallback() {
        const sectionId = parseInt(this.getAttribute("section-id"), 10);
        const key = `sidenav:section:${sectionId}:articles:${LotusUtils.getLocale()}`;

        const { store } = document.querySelector("sidenav-component");
        this.sections = store.sections.filter(
          (e) => e.parent_section_id === sectionId
        );

        if (LotusUtils.getWithExpiry(key)) {
          this.articles = LotusUtils.getWithExpiry(key);
          this.render(this.articles);
        } else {
          this.fetchArticlesForSection(sectionId).then((articles) => {
            const sortedArticles = articles.sort(LotusUtils.sortByPosition);
            this.articles = sortedArticles;
            this.render(this.articles);
            LotusUtils.setWithExpiry(key, sortedArticles, MINUTE);
          });
        }
      }

      async fetchArticlesForSection(id, url) {
        const locale = LotusUtils.getLocale();
        const fetchUrl =
          url ||
          `/api/v2/help_center/${locale}/sections/${id}/articles.json?page[size]=100`;
        const response = await fetch(fetchUrl);

        if (!response.ok) throw new Error("HTTP error");

        const responseJSON = await response.json();
        return [
          ...responseJSON.articles
            .filter((e) => !e.draft)
            .map((e) => LotusUtils.pick(e, PROPERTIES)),
          ...(responseJSON.meta.has_more
            ? await this.fetchArticlesForSection(id, responseJSON.links.next)
            : []),
        ];
      }

      render(articles) {
        if (!articles.length) return;
        const html = articles
          .map((article) => this.getArticleTemplate(article))
          .join("");

        this.innerHTML = this.getArticleListTemplate(html);
      }

      getArticleListTemplate(html) {
        return `<ul class="sidenav__list sidenav__articles-list">${html}</ul>`;
      }

      getArticleTemplate(article) {
        const isCurrent = article.id === LotusUtils.getPageId();
        return `
        <li class="sidenav__article ${isCurrent ? "is-active" : ""}">
          <a class="sidenav__article-name" href="${article.html_url}"
          ${isCurrent ? 'aria-current="page"' : ""}
          >${article.title}</a>
        </li>
      `;
      }
    }
    customElements.define("sidenav-article-list", SideNavArticleList);
  }

  if (!customElements.get("sidenav-component")) {
    class SideNavComponent extends HTMLElement {
      constructor() {
        super();
        this.store = {
          categories: [],
          sections: [],
          activeCategoryId: null,
          activeSectionIds: [],
          activeArticleId: null,
          isMobileActive: false,
          tree: [],
        };

        this.previousStates = {};
      }

      connectedCallback() {
        const categoryKey = `sidenav:categories:${LotusUtils.getLocale()}`;
        const sectionKey = `sidenav:sections:${LotusUtils.getLocale()}`;

        this.options = {
          buttonText: this.getAttribute("button-text") || "Browse help topics",
          forceStateClose: this.getAttribute("force-close") || false,
          forceStateOpen: this.getAttribute("force-open") || false,
          forceStateRestore: false,
          showCurrentCategoryOnly:
            this.hasAttribute("show-current-category-only") || false,
          showCurrentSectionOnly:
            this.hasAttribute("show-current-section-only") || false,
        };

        const styleId = "lotus-sidenav";
        if (!document.getElementById(styleId)) {
          const styleEl = document.createElement("style");
          styleEl.id = styleId;
          styleEl.innerHTML = `
          @media ${this.options.forceStateClose}{
            .sidenav__drawer-content {
              font-size: calc(var(--sidenav-text-base) * var(--sidenav-text-scale));
            }
          }

          @media ${this.options.forceStateOpen} {
            .sidenav {
              --sidenav-text-scale: 1;
            }
            .sidenav__toggle {
              display: none;
            }
          }

        `
            .replace(/\s\s+/g, " ")
            .trim();
          document.head.appendChild(styleEl);
        }

        window.addEventListener("DOMContentLoaded", () => {
          if (
            LotusUtils.getWithExpiry(categoryKey) &&
            LotusUtils.getWithExpiry(sectionKey)
          ) {
            const categories = LotusUtils.getWithExpiry(categoryKey);
            const sections = LotusUtils.getWithExpiry(sectionKey);
            this.setInitialState(categories, sections);
            this.render();
            this.cacheElements();
            this.bindEvents();
          } else {
            Promise.all([
              this.request("categories"),
              this.request("sections"),
            ]).then((response) => {
              const categories = response[0].map((e) =>
                LotusUtils.pick(e, PROPERTIES)
              );
              const sections = response[1].map((e) =>
                LotusUtils.pick(e, PROPERTIES)
              );

              LotusUtils.setWithExpiry(categoryKey, categories, MINUTE);
              LotusUtils.setWithExpiry(sectionKey, sections, MINUTE);
              this.setInitialState(categories, sections);
              this.render();
              this.cacheElements();
              this.bindEvents();
            });
          }
        });
      }

      cacheElements() {
        this.mainDetails = this.querySelector("details");
      }

      addListener(matchmedia, type) {
        if (!matchmedia || !("addListener" in matchmedia)) {
          return;
        }

        // Force stated based on force-open/force-close attribute value in a media query listener
        matchmedia.addListener((e) => {
          if (e.matches) {
            this.previousStates[type] = this.mainDetails.open;
            if (this.mainDetails.open !== (type === "for-open")) {
              this.setState(type === "for-open");
            }
          } else if (
            this.options.forceStateRestore &&
            this.previousStates[type] !== undefined
          ) {
            if (this.mainDetails.open !== this.previousStates[type]) {
              this.setState(this.previousStates[type]);
            }
          }
        });
      }

      setState(setOpen) {
        if (setOpen) {
          this.mainDetails.setAttribute("open", "open");
        } else {
          this.mainDetails.removeAttribute("open");
        }
      }

      bindEvents() {
        document.documentElement.classList.add("sidenav-enabled");
        this.mainDetails.addEventListener("toggle", () => {
          document.documentElement.classList.toggle(
            "sidenav-open",
            this.mainDetails.open
          );
        });

        const openMatchMedia = this.getMatchMedia(
          this.mainDetails,
          this.options.forceStateOpen
        );
        const closeMatchMedia = this.getMatchMedia(
          this.mainDetails,
          this.options.forceStateClose
        );

        // When both force-close and force-open are valid, it toggles state
        if (
          openMatchMedia &&
          openMatchMedia.matches &&
          closeMatchMedia &&
          closeMatchMedia.matches
        ) {
          this.setState(!this.mainDetails.open);
        } else {
          if (openMatchMedia && openMatchMedia.matches) {
            this.setState(true);
          }

          if (closeMatchMedia && closeMatchMedia.matches) {
            this.setState(false);
          }
        }

        this.addListener(openMatchMedia, "for-open");
        this.addListener(closeMatchMedia, "for-close");
      }

      getMatchMedia(el, mq) {
        if (!el) return;
        if (mq && mq === true) {
          return {
            matches: true,
          };
        }

        if (mq && "matchMedia" in window) {
          return window.matchMedia(mq);
        }
      }

      getLevelItemTemplate(level) {
        const levelClass = level.category_id
          ? "sidenav__section"
          : "sidenav__category";
        return `
        <li class="${levelClass} sidenav__has-sections"
          data-id="${level.id}">
          ${this.renderLevel(level)}
        </li>
      `;
      }

      getLevelListTemplate(html) {
        return `<ul class="sidenav__list">${html}</ul>`;
      }

      render() {
        const html = this.tree
          .map((level) => this.getLevelItemTemplate(level))
          .join("");

        this.innerHTML = `
        <details id="SideNavContainer">
          <summary id="SideNavSummary" role="button" aria-controls="SideNav-Drawer">
            <span class="sidenav__toggle">
              <span>${this.options.buttonText}</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </summary>
          <div class="sidenav__drawer" id="SideNav-Drawer" aria-labelledby="SideNavSummary">
            <div class="sidenav__drawer-content">
              <ul class="sidenav__list sidenav__list--main ${
                this.store.categories.length > 1
                  ? "sidenav__categories-list"
                  : ""
              }">
                ${html}
              </ul>
            </div>
          </div>
        </details>
      `;
      }

      getLevelTemplate(level, content = "") {
        const isSection = level.category_id;
        const summaryId = `SideNavDetails-${level.id}`;
        const contentId = `SideNavDetailsContent-${level.id}`;
        return `
        <sidenav-details ${isSection ? `section-id="${level.id}"` : ""}>
          <details ${level.isActive ? "open" : ""} >
            <summary
              id="${summaryId}" role="button"
              aria-controls="${contentId}"
            >
              <span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
                <span class="sidenav__label">${level.name}</span>
              </span>
            </summary>
            <div class="sidenav__content" id="${contentId}" aria-labelledby="${summaryId}">${content}</div>
          </details>
        </sidenav-details>
      `;
      }

      renderLevel(level) {
        const isSection = level.category_id;
        let html = "";
        if (level.sections && level.sections.length) {
          const sections = level.sections
            .map((section) => this.getLevelItemTemplate(section))
            .join("");
          html += this.getLevelListTemplate(sections);
        }
        if (isSection && level.isActive) {
          html += `<sidenav-article-list class="sidenav__articles" section-id="${level.id}"></sidenav-article-list>`;
        }

        return this.getLevelTemplate(level, html);
      }

      setInitialState(categories, sections) {
        this.setDefaultStore(categories, sections);
        this.setAllActiveSectionIds();

        if (
          categories.length > 1 &&
          !this.options.showCurrentCategoryOnly &&
          !this.options.showCurrentSectionOnly
        ) {
          this.tree = this.mapSectionsToCategories(sections, categories);
        } else if (this.options.showCurrentSectionOnly) {
          this.tree = this.mapSectionsToSubsections(sections);
        } else {
          this.tree = this.mapSectionsToSections(sections);
        }
      }

      setDefaultStore(categories, sections) {
        const currentPageId = LotusUtils.getPageId();
        this.store.sections = sections;

        if (LotusUtils.isCategoryPage()) {
          this.store.activeCategoryId = currentPageId;
        }

        if (LotusUtils.isSectionPage()) {
          const currentSection = sections.filter(
            (e) => e.id === currentPageId
          )[0];
          this.store.activeCategoryId = currentSection.category_id;
          this.store.activeSectionIds = [currentPageId];
        }

        if (LotusUtils.isArticlePage()) {
          const currentSection = sections.filter(
            (e) => e.id === LotusUtils.getSectionId()
          )[0];

          const currentCategory = categories.filter(
            (e) => e.id === currentSection.category_id
          )[0];
          this.store.activeCategoryId = currentCategory.id;
          this.store.activeSectionIds = [currentSection.id];
          this.store.activeArticleId = currentPageId;
        }
      }

      setAllActiveSectionIds(section) {
        if (this.store.activeSectionIds && this.store.activeSectionIds.length) {
          const currentSection =
            section ||
            this.store.sections.filter(
              (e) => e.id === this.store.activeSectionIds[0]
            )[0];

          if (currentSection && currentSection.parent_section_id) {
            const parentSection = this.store.sections.filter(
              (e) => e.id === currentSection.parent_section_id
            )[0];

            if (parentSection) {
              this.store.activeSectionIds.push(parentSection.id);
              this.setAllActiveSectionIds(parentSection);
            }
          }
        }
      }

      request(object) {
        return new Promise((resolve) => {
          this.fetchData(object).then((res) => resolve(res));
        });
      }

      async fetchData(object, url) {
        const fetchUrl = url || `/api/v2/${ENDPOINTS[object]}?page[size]=100`;
        const response = await fetch(fetchUrl);

        if (!response.ok) throw new Error("HTTP error");

        const responseJSON = await response.json();
        return [
          ...responseJSON[object],
          ...(responseJSON.meta.has_more
            ? await this.fetchData(object, responseJSON.links.next)
            : []),
        ];
      }

      mapSectionsToSubsections(sections) {
        const filteredSections = this.options.showCurrentCategoryOnly
          ? sections.filter(
              (section) => section.category_id === this.store.activeCategoryId
            )
          : sections;

        const sectionsWithActiveIds = filteredSections.map((section) => ({
          ...section,
          isActive: this.store.activeSectionIds.includes(section.id),
        }));

        const currentSections = sectionsWithActiveIds.filter(
          (el) => el.isActive
        );

        const currentSectionsWithParentCount = currentSections.map((sec) => {
          return {
            ...sec,
            parentCount: findSectionParentCount(sec),
          };
        });

        const currentSection = currentSectionsWithParentCount.sort(
          (a, b) => b.parentCount - a.parentCount
        )[0];

        function findSectionParentCount(section, parentCount = 0) {
          if (!section) {
            return parentCount;
          }

          let count = parentCount;
          const parent = currentSections.find(
            (el) => el.id === section.parent_section_id
          );

          if (parent) {
            count++;
            return findSectionParentCount(parent, count);
          }

          return count;
        }

        return [
          {
            ...currentSection,
            sections: nest(
              sectionsWithActiveIds,
              this.store.activeSectionIds[0]
            ),
          },
        ];
      }

      mapSectionsToSections(sections) {
        const filteredSections = this.options.showCurrentCategoryOnly
          ? sections.filter(
              (section) => section.category_id === this.store.activeCategoryId
            )
          : sections;

        const sectionsWithActiveIds = filteredSections.map((section) => ({
          ...section,
          isActive: this.store.activeSectionIds.includes(section.id),
        }));
        return nest(sectionsWithActiveIds);
      }

      mapSectionsToCategories(sections, categories) {
        const sectionTree = this.mapSectionsToSections(sections);

        return categories
          .map((category) => {
            const categorySections = sectionTree
              .filter(
                (section) =>
                  section.category_id === category.id &&
                  !section.parent_section_id
              )
              .sort(LotusUtils.sortByPosition);

            return {
              ...category,
              isActive: category.id === this.store.activeCategoryId,
              sections: categorySections,
            };
          })
          .sort(LotusUtils.sortByPosition);
      }
    }

    customElements.define("sidenav-component", SideNavComponent);
  }

  if (!customElements.get("sidenav-details")) {
    class SideNavDetails extends HTMLElement {
      connectedCallback() {
        this.details = this.querySelector(":scope > details");
        this.summary = this.details.querySelector(":scope > summary");
        this.summary.setAttribute("aria-expanded", this.details.open);

        const sectionId = this.getAttribute("section-id");

        this.details.addEventListener("toggle", () => {
          this.content = this.summary.nextElementSibling;
          this.articleList = this.content.querySelector("sidenav-article-list");
          this.summary.setAttribute("aria-expanded", this.details.open);
          if (this.details.open && !this.articleList && sectionId) {
            const sideNavListElement = document.createElement(
              "sidenav-article-list"
            );
            sideNavListElement.setAttribute("section-id", sectionId);
            this.content.appendChild(sideNavListElement);
          }
        });
      }
    }
    customElements.define("sidenav-details", SideNavDetails);
  }
})();
