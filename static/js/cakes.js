const totalPages =
  JSON.parse(document.getElementById("pageData").textContent).totalPages || 1;

const url = new URLSearchParams(window.location.search);

let currentPage = url.get("page") || 1;
let lastActiveSubTag = null;

let transferedFilter = "";

document.addEventListener("DOMContentLoaded", () => {
  const gallery = document.getElementById("cakeGallery");
  const subSearchTabElements = document.querySelectorAll(".quick-search-tags");
  const mobileSubSearchElements = document.querySelectorAll(
    ".mobile-quick-search-tags",
  );
  //Keep global category search
  if (url.get("category")) {
    document
      .querySelector(`[data-category-search="${url.get("category")}"]`)
      .classList.add("active-tag");
  }

  updateSearchUrl();
  renderPagination(totalPages, currentPage);

  //Search-tag logic
  const searchTags = [...document.querySelectorAll(".search-tag")];

  searchTags.forEach((tag) => {
    tag.addEventListener("click", async () => {
      const isAlreadyActive = tag.classList.contains("active-tag");

      refreshAllSearchTags();

      if (!isAlreadyActive) {
        tag.classList.add("active-tag");
      }

      currentPage = 1;
      const serverData = await loadCakes(updateSearchUrl());

      if (serverData.cakes && serverData.cakes.length > 0) {
        renderCakes(serverData.cakes);
        renderPagination(serverData.totalPages, currentPage);
      }
      if (serverData.cakes <= 0) {
        renderNotFound();
      }
      closeMobileNav();
    });
  });

  //Search dynamic sub-tag logic

  [...subSearchTabElements, ...mobileSubSearchElements].forEach((el) =>
    el.addEventListener("click", async (e) => {
      const button = e.target.closest(".sub-search-tag");
      if (!button) return;
      button.classList.toggle("active-sub-tag");

      if (button.classList.contains("active-sub-tag")) {
        lastActiveSubTag = button;
      }

      currentPage = 1;
      const serverData = await loadCakes(updateSearchUrl());
      const cakesToRender = serverData.cakes;

      if (cakesToRender?.length) {
        renderCakes(cakesToRender);
        renderPagination(serverData.totalPages, currentPage);
      } else {
        renderNotFound();
      }
      closeMobileNav();
    }),
  );

  function updateSearchUrl() {
    //active search cateogory tag can be only one
    const activeSearchTagsEl = document.querySelector(".active-tag");
    let activeCategory = activeSearchTagsEl?.dataset.categorySearch || "all";

    const activeSuBTagsEls = [...document.querySelectorAll(".active-sub-tag")];
    let activeTags = activeSuBTagsEls.map((el) => el.dataset.tagSearch);
    //Refresh active category if tag is not in its list (mainly for mobile search)

    if (lastActiveSubTag && activeTags.length > 0) {
      const parentCategory =
        lastActiveSubTag.parentElement.parentElement.dataset.category;

      if (parentCategory && parentCategory !== activeCategory) {
        refreshAllSearchTags();
        activeCategory = parentCategory;
        document
          .querySelector(`[data-category-search="${activeCategory}"]`)
          .classList.add("active-tag");
        activeTags = [lastActiveSubTag.dataset.tagSearch];

        lastActiveSubTag.classList.add("active-sub-tag");
      }
    }

    if (url.get("category")) {
      activeCategory = url.get("category");
      url.forEach((_, key) => url.delete(key));
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    renderTags(activeCategory);

    const queryString = `category=${activeCategory}&tag=${activeTags}&page=${currentPage}`;
    transferedFilter = queryString;
    console.log(queryString);

    return queryString;
  }

  //Render cakes
  function renderCakes(cakes) {
    gallery.innerHTML = "";

    if (cakes.length > 0 && cakes) {
      cakes.forEach((cake) => {
        gallery.appendChild(createCake(cake));

        addDeleteBtnEventListener();
      });
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }

  //Refresh filter tags
  function refreshAllSearchTags() {
    document
      .querySelectorAll(".active-tag")
      .forEach((active) => active.classList.remove("active-tag"));
    document
      .querySelectorAll(".active-sub-tag")
      .forEach((active) => active.classList.remove("active-sub-tag"));
  }

  //Render pages pagination

  function renderPagination(totalPages, currentPage) {
    const paginationContainer = document.querySelector(
      ".cakes-galley-pagination",
    );
    if (!paginationContainer) return;

    paginationContainer.innerHTML = "";

    // if (totalPages <= 1) return;

    function createButton(page, isActive = false) {
      const btn = document.createElement("button");
      btn.textContent = page;
      btn.dataset.page = page;

      if (isActive) {
        btn.classList.add("active-pagination");
      }

      paginationContainer.appendChild(btn);
    }

    function createDots() {
      const span = document.createElement("span");
      span.textContent = "...";
      paginationContainer.appendChild(span);
    }

    // Always show first page
    createButton(1, currentPage === 1);

    // Left dots
    if (currentPage > 3) {
      createDots();
    }

    // Pages around current
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      createButton(i, i === currentPage);
    }

    // Right dots
    if (currentPage < totalPages - 2) {
      createDots();
    }

    // Always show last page (if more than 1)
    if (totalPages > 1) {
      createButton(totalPages, currentPage === totalPages);
    }
  }
  //pagination button logic
  document
    .querySelector(".cakes-galley-pagination")
    ?.addEventListener("click", async (e) => {
      const button = e.target.closest("button");

      if (!button) return;
      document
        .querySelectorAll(".active-pagination")
        .forEach((active) => active.classList.remove("active-pagination"));

      button.classList.add("active-pagination");
      currentPage = Number(button.dataset.page);

      const serverData = await loadCakes(updateSearchUrl());

      renderCakes(serverData.cakes);
    });

  function renderNotFound() {
    gallery.innerHTML = "";
    const div = document.createElement("div");
    div.innerHTML = `<div class="error-page">
    <div class="error-icon">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#5C3D1E" width="80" height="80">
        <path
            d="M12 6a2 2 0 0 0-2 2c0 .74.4 1.39 1 1.73V10h2V9.73c.6-.34 1-.99 1-1.73a2 2 0 0 0-2-2M7 12v1h1v5H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1m10 0h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2v-5h1v-1m-3 1v5h-4v-5h4M6 7a2 2 0 0 0-2 2v1h1v-1a1 1 0 0 1 1-1h1V7H6m12 0h-1v1h1a1 1 0 0 1 1 1v1h1V9a2 2 0 0 0-2-2z" />
      </svg>
    </div>

    <h1>Няма намерени продукти.</h1>

    <!-- FIXED LINK -->
    <a href="${base}/cakes" class="nav-btn" style="margin-top: 20px">
      Обратно в меню
    </a>
  </div>`;
    gallery.appendChild(div);
  }
});

//Render sub tags
function renderTags(category = "all") {
  document
    .querySelectorAll(".quick-search-tags")
    .forEach((element) => element.classList.add("hidden"));

  const tagsToRender = document.querySelector(
    `.quick-search-tags[data-category="${category}"]`,
  );

  tagsToRender.classList.remove("hidden");
}

function createCake(cake) {
  const card = document.createElement("div");
  card.className = "preview-card";
  card.id = "previewCard";

  const hasPrice =
    cake.prices && Array.isArray(cake.prices) && cake.prices.length > 0;

  const priceEUR = hasPrice ? cake.prices[0].price.toFixed(2) : "0.00";
  const priceBGN = hasPrice
    ? (cake.prices[0].price * 1.95583).toFixed(2)
    : "0.00";

  const count = hasPrice ? cake.prices[0].count : 0;

  card.innerHTML = `<a href="${base}/cakes/${cake._id}?${transferedFilter}">
    <div class="preview-img-container" id="previewImageContainer" data-cake-id="${cake._id}">
      <img src="${base}${cake.images.main}" alt="${cake.images.main}" />
    </div>
    <div class="preview-info">
      <div class="preview-title">${cake.name}</div>

      <div class="preview-price">
        <span>${priceEUR} € / ${priceBGN} лв.</span>
        <btn class="btn">Разгледай</btn>
      </div>

      <div class="preview-tags">
        <span class="tag">${count} парчета</span>
      </div>
    </div>
    ${
      isAdmin
        ? `<div class="admin-buttons">
      <a href="${base}/cakes/edit/${cake._id}?${transferedFilter}" class="btn edit">Промени</a>
      <a href="${base}/cakes/${cake._id}/toggle" class="btn activate">Скриване</a>
      <button id="${cake._id}" class="btn delete" data-name="${cake.name}">Изтрий</button>
    </div>`
        : ""
    }

  </a>`;
  return card;
}
