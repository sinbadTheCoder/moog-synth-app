/*eslint-disable */

class HomepageSectionsController {
  ENDPOINTS = {
    sections: `help_center/${LotusUtils.getLocale()}/sections.json`,
    categories: `help_center/${LotusUtils.getLocale()}/categories.json`,
  };

  constructor() {
    this.init();
  }

  init() {
    if (!LotusUtils.isHomePage()) return;

    this.request("categories")
      .then((categories) => {
        this.renderProducts(categories);
        this.renderTopics(categories);
      })
      .catch(err => console.log(err))
      .finally(() => {
        LotusIcons.insertIcons();
      })

  }

  renderProducts(categories) {
    const productsEl = document.querySelector("[data-products]");
    const productsUl = productsEl.querySelector(".lt-products-grid");
    const productIds = document
      .querySelector("[data-product-ids]")
      .innerText.split(",")
      .map((id) => id.trim());

    const filteredCategories = categories
      .filter((el) =>
        productIds.includes(el.id.toString())
      )
      .map(el => {
        return {
          ...el,
          order: productIds.indexOf(el.id.toString())
        }
      })
    
    filteredCategories.sort((a,b) => a.order - b.order).forEach((cat) => {
      const productHtml = `
        <li class="lt-product-item">
          <a href="${cat.html_url}" class="lt-product-item__link">
            <img class="lt-product-item__img" data-lotus-icon=${cat.id} />
            <h5 class="lt-product-item__title">${cat.name}</h5>
          </a>
        </li>
      `;

      productsUl.insertAdjacentHTML("beforeend", productHtml);
    });
  }

  renderTopics(categories) {
    const topicsEl = document.querySelector('[data-topics]');
    const topicsUl = topicsEl.querySelector('.lt-topics-grid');
    const topicIds = document
      .querySelector('[data-topic-ids]')
      .innerText.split(',')
      .map((id) => id.trim());

    const filteredCategories = categories
      .filter((el) => topicIds.includes(el.id.toString()))
      .map(el => {
        return {
          ...el,
          order: topicIds.indexOf(el.id.toString())
        }
      })

      
    filteredCategories.sort((a,b) => a.order - b.order).forEach((cat) => {
      const topicHtml = `
        <li class="lt-topic-item">
          <a href="${cat.html_url}" class="lt-topic-item__link">
            <img class="lt-topic-item__img" data-lotus-icon=${cat.id} />
            <h5 class="lt-topic-item__title">${cat.name}</h5>
          </a>
        </li>
      `;

      topicsUl.insertAdjacentHTML('beforeend', topicHtml);
    });
  }

  request(object) {
    return new Promise((resolve) => {
      this.fetchData(object).then((res) => resolve(res));
    });
  }

  async fetchData(object, url) {
    const fetchUrl = url || `/api/v2/${this.ENDPOINTS[object]}?page[size]=100`;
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
}

(function () {
  window.HomepageSectionsController = new HomepageSectionsController();
})();
