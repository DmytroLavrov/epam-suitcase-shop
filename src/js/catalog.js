// ======================================================
// Configuration
// ======================================================

const ITEMS_PER_PAGE = 12;

let products = [];
let filteredProducts = [];
let currentPage = 1;
let currentSort = 'default';

// Filter state
let filters = {
  size: 'all',
  color: 'all',
  category: 'all',
  sale: false,
};

let productsGrid, catalogContent, resultsText, prevBtn, nextBtn, pageNumbers;
let searchInput, searchBtn, modal, modalCloseBtn, bestSets;
let filtersPanel, filtersToggleBtn, hideFiltersBtn, clearFiltersBtn;

// ======================================================
// DOM Elements Cache
// ======================================================

function cacheElements() {
  productsGrid = document.getElementById('productsGrid');
  catalogContent = document.getElementById('catalogContent');
  resultsText = document.getElementById('resultsText');
  prevBtn = document.getElementById('prevBtn');
  nextBtn = document.getElementById('nextBtn');
  pageNumbers = document.getElementById('pageNumbers');
  searchInput = document.getElementById('searchInput');
  searchBtn = document.getElementById('searchBtn');
  modal = document.getElementById('no-product-modal');
  modalCloseBtn = document.getElementById('modalCloseBtn');
  bestSets = document.getElementById('bestSets');

  // Filter elements
  filtersPanel = document.getElementById('filtersPanel');
  filtersToggleBtn = document.getElementById('filtersToggleBtn');
  hideFiltersBtn = document.getElementById('hideFiltersBtn');
  clearFiltersBtn = document.getElementById('clearFiltersBtn');
}

// ======================================================
// Data Loading
// ======================================================

async function loadProducts() {
  const data = await loadJSON('../assets/data.json');
  if (!data) {
    renderCatalogError();
    return false;
  }

  products = data.data || data;

  if (!Array.isArray(products) || products.length === 0) {
    renderCatalogNotFound();
    return false;
  }

  filteredProducts = [...products];
}

// ======================================================
// Custom Dropdown Handlers
// ======================================================

function handleDropdownOptionClick(
  e,
  dropdown,
  options,
  selectedDisplay,
  isSort,
  filterType
) {
  e.stopPropagation();
  const option = e.currentTarget; // Use currentTarget to refer to the element the listener was attached to

  // Update active state
  options.forEach((opt) =>
    opt.classList.remove('custom-dropdown__option--active')
  );
  option.classList.add('custom-dropdown__option--active');

  // Update display
  selectedDisplay.textContent = option.textContent;

  // Close dropdown
  dropdown.classList.remove('custom-dropdown--open');

  // Handle sort or filter
  if (isSort) {
    handleSort(option.dataset.value);
  } else {
    filters[filterType] = option.dataset.value;
    applyFilters();
  }
}

function initCustomDropdowns() {
  const customDropdowns = document.querySelectorAll('.custom-dropdown');

  customDropdowns.forEach((dropdown) => {
    const options = dropdown.querySelectorAll('.custom-dropdown__option');
    const selectedDisplay = dropdown.querySelector(
      '.custom-dropdown__selected'
    );
    const isSort = dropdown.dataset.sort === 'true';
    const filterType = dropdown.dataset.filter;

    // Handle option clicks
    options.forEach((option) => {
      option.addEventListener('click', (e) =>
        handleDropdownOptionClick(
          e,
          dropdown,
          options,
          selectedDisplay,
          isSort,
          filterType
        )
      );
    });

    // Setup hover events
    dropdown.addEventListener('mouseenter', () => {
      dropdown.classList.add('custom-dropdown--open');
    });

    dropdown.addEventListener('mouseleave', () => {
      dropdown.classList.remove('custom-dropdown--open');
    });
  });
}

// ======================================================
// Filters
// ======================================================

function showFilters() {
  filtersPanel.classList.toggle('filters-panel--active');
  filtersToggleBtn.setAttribute('aria-expanded', 'true');
}

function hideFilters() {
  filtersPanel.classList.remove('filters-panel--active');
  filtersToggleBtn.setAttribute('aria-expanded', 'false');
}

function clearFilters() {
  filters = {
    size: 'all',
    color: 'all',
    category: 'all',
    sale: false,
  };

  // Reset filter dropdowns (not sort)
  const filterDropdowns = document.querySelectorAll(
    '.custom-dropdown[data-filter]'
  );
  filterDropdowns.forEach((dropdown) => {
    const options = dropdown.querySelectorAll('.custom-dropdown__option');
    const selectedDisplay = dropdown.querySelector(
      '.custom-dropdown__selected'
    );
    const firstOption = options[0];

    options.forEach((opt) =>
      opt.classList.remove('custom-dropdown__option--active')
    );
    firstOption.classList.add('custom-dropdown__option--active');
    selectedDisplay.textContent = firstOption.textContent;
  });

  // Reset checkbox
  const saleCheckbox = document.getElementById('salesFilter');
  if (saleCheckbox) {
    saleCheckbox.checked = false;
  }

  applyFilters();
}

function handleSaleCheckbox(e) {
  filters.sale = e.target.checked;
  applyFilters();
}

function applyFilters() {
  filteredProducts = products.filter((product) => {
    // Size filter
    if (filters.size !== 'all' && product.size !== filters.size) {
      return false;
    }

    // Color filter
    if (filters.color !== 'all' && product.color !== filters.color) {
      return false;
    }

    // Category filter
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }

    // Sale filter
    return !filters.sale || product.salesStatus;
  });

  // Reapply current sort
  sortProducts();

  // Reset to first page
  currentPage = 1;

  renderProducts();
  renderPagination();
}

// ======================================================
// Sorting
// ======================================================

function handleSort(sortValue) {
  currentSort = sortValue;
  sortProducts();
  currentPage = 1;
  renderProducts();
  renderPagination();
}

function sortProducts() {
  switch (currentSort) {
  case 'price-asc':
    filteredProducts.sort((a, b) => a.price - b.price);
    break;
  case 'price-desc':
    filteredProducts.sort((a, b) => b.price - a.price);
    break;
  case 'popularity':
    filteredProducts.sort((a, b) => b.popularity - a.popularity);
    break;
  case 'rating':
    filteredProducts.sort((a, b) => b.rating - a.rating);
    break;
  default:
    break;
  }
}

// ======================================================
// Search
// ======================================================

function handleSearch() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  if (!searchTerm) return;

  const foundProduct = products.find((product) =>
    product.name.toLowerCase().includes(searchTerm)
  );

  if (foundProduct) {
    window.location.href = `./product-details.html?id=${foundProduct.id}`;
    searchInput.value = '';
  } else {
    showModal();
  }
}

function showModal() {
  modal.classList.add('no-product-modal--active');
  document.body.classList.add('no-scroll');
}

function closeModal() {
  modal.classList.remove('no-product-modal--active');
  document.body.classList.remove('no-scroll');
}

// ======================================================
// Products Rendering
// ======================================================

function createCatalogProductCard(product) {
  const productWithCorrectedPath = {
    ...product,
    imageUrl: `../${product.imageUrl}`,
  };

  return createProductCard(productWithCorrectedPath, {
    linkPrefix: './',
  });
}

function renderProducts() {
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const pageProducts = filteredProducts.slice(start, end);

  productsGrid.innerHTML = pageProducts
    .map((product) => createCatalogProductCard(product))
    .join('');

  updateResultsText();
}

function updateResultsText() {
  if (filteredProducts.length === 0) {
    resultsText.textContent = 'No Results Found';
    return;
  }

  const start = (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const end = Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length);
  const total = filteredProducts.length;

  resultsText.textContent = `Showing ${start}-${end} Of ${total} Results`;
}

// ======================================================
// Pagination
// ======================================================

function renderPagination() {
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages || totalPages === 0;

  pageNumbers.innerHTML = '';

  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      const btn = document.createElement('button');
      btn.className = `pagination__button ${
        i === currentPage ? 'pagination__button--active' : ''
      }`;
      btn.textContent = i;
      btn.addEventListener('click', () => changePage(i));
      pageNumbers.appendChild(btn);
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      const span = document.createElement('span');
      span.textContent = '...';
      span.style.padding = '0 5px';
      pageNumbers.appendChild(span);
    }
  }
}

function changePage(page) {
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  if (page < 1 || page > totalPages) return;

  currentPage = page;
  renderProducts();
  renderPagination();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ======================================================
// Best Sets
// ======================================================

function createBestSetCard(set) {
  return `
    <div class="best-set">
      <div class="best-set__image">
        <img src="../${set.imageUrl}" alt="suitcase-best-set" loading="lazy" />
      </div>
      <div class="best-set__content">
        <h4 class="best-set__title">${set.name}</h4>
        <div class="best-set__rating">${renderStars(set.rating)}</div>
        <div class="best-set__price">$${set.price}</div>
      </div>
      <a href="./product-details.html?id=${set.id}" class="best-set__link"></a>
    </div>
  `;
}

function renderBestSets() {
  const sets = products.filter(
    (p) => p.category === 'luggage sets' || p.rating === 5
  );
  const shuffled = [...sets].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 5);

  bestSets.innerHTML = selected.map((set) => createBestSetCard(set)).join('');
}

// ======================================================
// Error & Not Found Pages
// ======================================================

function renderCatalogError() {
  catalogContent.innerHTML = `
    <div class="error-state">
      <div class="error-state__container container">
        <div class="error-state__content header-block">
          <h1 class="header-block__title">Something Went Wrong</h1>
          <p class="header-block__subtitle">
            We couldn't load the catalog. Please try again later.
          </p>
          <a href="../index.html" class="btn btn--primary">Back to Home</a>
        </div>
      </div>
    </div>
  `;

  // Hide pagination & best sets if shown
  if (pageNumbers) pageNumbers.innerHTML = '';
  if (resultsText) resultsText.textContent = '';
  if (bestSets) bestSets.innerHTML = '';
}

function renderCatalogNotFound() {
  catalogContent.innerHTML = `
    <div class="error-state">
      <div class="error-state__container container">
        <div class="error-state__content header-block">
          <h1 class="header-block__title">No Products Found</h1>
          <p class="header-block__subtitle">
            The catalog is empty or unavailable right now.
          </p>
          <a href="../index.html" class="btn btn--primary">Back to Home</a>
        </div>
      </div>
    </div>
  `;

  if (pageNumbers) pageNumbers.innerHTML = '';
  if (resultsText) resultsText.textContent = '';
  if (bestSets) bestSets.innerHTML = '';
}

// ======================================================
// Event Listeners
// ======================================================

function setupEventListeners() {
  // Search
  searchBtn.addEventListener('click', handleSearch);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
  });

  // Pagination
  prevBtn.addEventListener('click', () => changePage(currentPage - 1));
  nextBtn.addEventListener('click', () => changePage(currentPage + 1));

  // Modal
  modalCloseBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Filters panel toggle
  filtersToggleBtn.addEventListener('click', showFilters);
  hideFiltersBtn.addEventListener('click', hideFilters);
  clearFiltersBtn.addEventListener('click', clearFilters);

  // Sale checkbox
  const saleCheckbox = document.getElementById('salesFilter');
  if (saleCheckbox) {
    saleCheckbox.addEventListener('change', handleSaleCheckbox);
  }

  // Add to cart
  productsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add-to-cart"]');
    if (btn) {
      e.stopPropagation();
      const card = btn.closest('.product-card');
      const productId = card?.dataset.productId;
      if (productId) {
        const product = products.find((p) => p.id == productId);
        if (product) addProductToCart(product);
      }
    }
  });

  // Close dropdowns when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.custom-dropdown')) {
      const customDropdowns = document.querySelectorAll('.custom-dropdown');
      customDropdowns.forEach((dropdown) => {
        dropdown.classList.remove('custom-dropdown--open');
      });
    }
  });
}

// ======================================================
// Initialize
// ======================================================

async function init() {
  cacheElements();
  await loadProducts();
  initCustomDropdowns();
  updateGlobalCartCounter();
  renderProducts();
  renderPagination();
  renderBestSets();
  setupEventListeners();
}

document.addEventListener('DOMContentLoaded', init);
