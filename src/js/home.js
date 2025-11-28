// ======================================================
// Slider Configuration & State
// ======================================================

const SLIDER_CONFIG = {
  autoPlayDelay: 2500,
  mobileBreakpoint: 800,
  resizeDebounce: 250,
};

let sliderState = {
  isDragging: false,
  isAutoPlay: true,
  startX: 0,
  startScrollLeft: 0,
  timeoutId: null,
  firstCardWidth: 0,
};

let wrapper, sliderTrack, arrowBtns;

const cardData = [
  {
    image: 'assets/images/travel-suitcases/travel-suitcase-1.jpg',
    title: 'Premium Travel Collection',
    description:
      'Duis vestibulum vel neque pharetra vulputate. Quisque scelerisque nisi.',
  },
  {
    image: 'assets/images/travel-suitcases/travel-suitcase-2.jpg',
    title: 'Adventure Awaits You',
    description:
      'Phasellus risus turpis, pretium sit amet magna non, molestie ultricies.',
  },
  {
    image: 'assets/images/travel-suitcases/travel-suitcase-3.jpg',
    title: 'Journey in Style',
    description: 'Nullam pulvinar felis at metus consectetur adipiscing elit.',
  },
  {
    image: 'assets/images/travel-suitcases/travel-suitcase-4.jpg',
    title: 'Explore the World',
    description:
      'Curabitur vulputate arcu odio, ac facilisis diam accumsan ut.',
  },
  {
    image: 'assets/images/travel-suitcases/travel-suitcase-1.jpg',
    title: 'Luxury Travel Experience',
    description:
      'Perfect for your next adventure with premium quality materials.',
  },
  {
    image: 'assets/images/travel-suitcases/travel-suitcase-2.jpg',
    title: 'Modern Traveler Choice',
    description:
      'Designed for modern travelers who value both style and function.',
  },
];

const randomTitles = [
  'Duis vestibulum elit vel neque',
  'Neque vestibulum elit nequvel',
  'Elituis stibulum elit velneque',
  'Vel vestibulum elit tuvel euqen',
  'Premium Travel Collection',
  'Adventure Awaits You',
  'Journey in Style',
  'Explore the World',
  'Luxury Travel Experience',
  'Modern Traveler Choice',
  'Ultimate Comfort Design',
  'Travel Smart Collection',
];

const randomDescriptions = [
  'Duis vestibulum vel neque pharetra vulputate. Quisque scelerisque nisi.',
  'Phasellus risus turpis, pretium sit amet magna non, molestie ultricies.',
  'Nullam pulvinar felis at metus consectetur adipiscing elit.',
  'Curabitur vulputate arcu odio, ac facilisis diam accumsan ut.',
  'Perfect for your next adventure with premium quality materials.',
  'Designed for modern travelers who value both style and function.',
  'Morbi fermentum velit sodales eget donec quis volutpat orci.',
  'Sed ipsum felis, tristique egestas et convallis ac velit.',
];

// ======================================================
// Slider Functions
// ======================================================

function createCard(data, useRandom = false) {
  const title = useRandom ? getRandomItem(randomTitles) : data.title;
  const description = useRandom
    ? getRandomItem(randomDescriptions)
    : data.description;

  return `
    <article class="suitcase-card">
      <div class="suitcase-card__image-wrapper">
        <img
          src="${data.image}"
          alt="${title}"
          class="suitcase-card__image"
          draggable="false"
        />
      </div>
      <div class="suitcase-card__content">
        <h3 class="suitcase-card__title">${title}</h3>
        <p class="suitcase-card__description">${description}</p>
      </div>
    </article>
  `;
}

function initializeSlider() {
  sliderTrack.innerHTML = '';
  cardData.forEach((data) => {
    sliderTrack.insertAdjacentHTML('beforeend', createCard(data, true));
  });

  const firstCard = sliderTrack.querySelector('.suitcase-card');
  if (!firstCard) return;

  const firstCardWidth = firstCard.offsetWidth;
  const cardPerView = Math.round(sliderTrack.offsetWidth / firstCardWidth);
  const cards = [...sliderTrack.children];

  cards
    .slice(-cardPerView)
    .reverse()
    .forEach((card) => {
      sliderTrack.insertAdjacentHTML('afterbegin', card.outerHTML);
    });

  cards.slice(0, cardPerView).forEach((card) => {
    sliderTrack.insertAdjacentHTML('beforeend', card.outerHTML);
  });

  sliderTrack.classList.add('no-transition');
  sliderTrack.scrollLeft = sliderTrack.offsetWidth;
  sliderTrack.classList.remove('no-transition');

  return firstCardWidth;
}

function dragStart(e) {
  sliderState.isDragging = true;
  sliderTrack.classList.add('dragging');
  sliderState.startX = e.pageX || e.touches?.[0]?.pageX;
  sliderState.startScrollLeft = sliderTrack.scrollLeft;
}

function dragging(e) {
  if (!sliderState.isDragging) return;
  const x = e.pageX || e.touches?.[0]?.pageX;
  sliderTrack.scrollLeft =
    sliderState.startScrollLeft - (x - sliderState.startX);
}

function dragStop() {
  sliderState.isDragging = false;
  sliderTrack.classList.remove('dragging');
}

function handleInfiniteScroll() {
  if (sliderTrack.scrollLeft <= 1) {
    sliderTrack.classList.add('no-transition');
    sliderTrack.scrollLeft =
      sliderTrack.scrollWidth - 2 * sliderTrack.offsetWidth;
    sliderTrack.classList.remove('no-transition');
  } else if (
    sliderTrack.scrollLeft >=
    sliderTrack.scrollWidth - sliderTrack.offsetWidth - 1
  ) {
    sliderTrack.classList.add('no-transition');
    sliderTrack.scrollLeft = sliderTrack.offsetWidth;
    sliderTrack.classList.remove('no-transition');
  }

  clearTimeout(sliderState.timeoutId);
  if (!wrapper.matches(':hover')) {
    autoPlay();
  }
}

function autoPlay() {
  if (
    window.innerWidth < SLIDER_CONFIG.mobileBreakpoint ||
    !sliderState.isAutoPlay
  )
    return;

  sliderState.timeoutId = setTimeout(() => {
    sliderTrack.scrollLeft += sliderState.firstCardWidth;
  }, SLIDER_CONFIG.autoPlayDelay);
}

function setupSliderListeners() {
  arrowBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const direction = btn.id === 'left' ? -1 : 1;
      sliderTrack.scrollLeft += direction * sliderState.firstCardWidth;
    });
  });

  sliderTrack.addEventListener('mousedown', dragStart);
  sliderTrack.addEventListener('mousemove', dragging);
  document.addEventListener('mouseup', dragStop);

  sliderTrack.addEventListener('touchstart', dragStart, { passive: true });
  sliderTrack.addEventListener('touchmove', dragging, { passive: true });
  sliderTrack.addEventListener('touchend', dragStop);

  sliderTrack.addEventListener('scroll', handleInfiniteScroll);

  wrapper.addEventListener('mouseenter', () =>
    clearTimeout(sliderState.timeoutId)
  );
  wrapper.addEventListener('mouseleave', autoPlay);

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      sliderState.firstCardWidth = initializeSlider();
      autoPlay();
    }, SLIDER_CONFIG.resizeDebounce);
  });
}

function initSlider() {
  wrapper = document.querySelector('.travel-suitcases__slider-wrapper');
  sliderTrack = document.querySelector('.travel-suitcases__slides-track');
  arrowBtns = document.querySelectorAll('.slider__btn');

  if (!sliderTrack) return;

  sliderState.firstCardWidth = initializeSlider();
  setupSliderListeners();
  autoPlay();
}

// ======================================================
// Products Functions
// ======================================================

let products = [];

function filterProductsByBlock(blockName) {
  return products.filter((product) => product.blocks.includes(blockName));
}

function createHomeProductCard(product, itemClass, action, buttonLabel) {
  return createProductCard(product, {
    itemClass,
    action,
    buttonLabel,
    linkPrefix: 'html/',
  });
}

function renderProductSection(listId, blockName, action, buttonLabel) {
  const list = document.getElementById(listId);
  if (!list) return;

  const filtered = filterProductsByBlock(blockName);
  if (filtered.length === 0) return;

  const itemClass =
    listId === 'productsListNew'
      ? 'products-new__item'
      : 'products-selected__item';

  list.innerHTML = filtered
    .map((product) =>
      createHomeProductCard(product, itemClass, action, buttonLabel)
    )
    .join('');
}

function renderProducts() {
  renderProductSection(
    'productsListSelected',
    'Selected Products',
    'add-to-cart',
    'Add To Cart'
  );
  renderProductSection(
    'productsListNew',
    'New Products Arrival',
    'view-product',
    'View Product'
  );
}

function renderProductsError() {
  const productsListSelected = document.getElementById('productsListSelected');
  const productsListNew = document.getElementById('productsListNew');

  const errorHTML = `
    <li class="products-empty-state">
      <p class="products-empty-state__message">Something Went Wrong. Please try again later.</p>
    </li>
  `;

  if (productsListSelected) productsListSelected.innerHTML = errorHTML;
  if (productsListNew) productsListNew.innerHTML = errorHTML;
}

function renderProductsNotFound() {
  const productsListSelected = document.getElementById('productsListSelected');
  const productsListNew = document.getElementById('productsListNew');

  const notFoundHTML = `
    <li class="products-empty-state">
      <p class="products-empty-state__message">No products available in this section</p>
    </li>
  `;

  if (productsListSelected) productsListSelected.innerHTML = notFoundHTML;
  if (productsListNew) productsListNew.innerHTML = notFoundHTML;
}

function handleAddToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (product) addProductToCart(product);
}

function handleProductClick(productId) {
  window.location.href = `html/product-details.html?id=${productId}`;
}

function setupProductListeners() {
  const productsListSelected = document.getElementById('productsListSelected');
  const productsListNew = document.getElementById('productsListNew');

  if (productsListSelected) {
    productsListSelected.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="add-to-cart"]');
      if (btn) {
        e.stopPropagation();
        const card = e.target.closest('.product-card');
        const productId = card?.dataset.productId;
        if (productId) handleAddToCart(productId);
      }
    });
  }

  if (productsListNew) {
    productsListNew.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="view-product"]');
      if (btn) {
        e.stopPropagation();
        const card = e.target.closest('.product-card');
        const productId = card?.dataset.productId;
        if (productId) handleProductClick(productId);
      }
    });
  }
}

// ======================================================
// Fetches data.json
// ======================================================

async function loadProducts() {
  const data = await loadJSON('assets/data.json');
  if (!data) {
    renderProductsError();
    return;
  }

  products = data.data;

  if (!Array.isArray(products) || products.length === 0) {
    renderProductsNotFound();
    return;
  }

  renderProducts();
  setupProductListeners();
}

// ======================================================
// Initialize
// ======================================================

document.addEventListener('DOMContentLoaded', () => {
  initSlider();
  updateGlobalCartCounter();
  loadProducts();
});
