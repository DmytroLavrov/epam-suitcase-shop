const MOBILE_BREAKPOINT = 560;

// ======================================================
// Cart Utilities
// ======================================================

function getCart() {
  const saved = localStorage.getItem('cart');
  return saved ? JSON.parse(saved) : [];
}

function setCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateGlobalCartCounter() {
  const cartCounter = document.getElementById('cartCounter');
  if (!cartCounter) return;

  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  cartCounter.textContent = totalItems;
  cartCounter.style.display = totalItems > 0 ? 'inline-block' : 'none';
}

function animateCartCounter() {
  const counter = document.getElementById('cartCounter');
  if (!counter) return;

  counter.style.animation = 'none';
  setTimeout(() => {
    counter.style.animation = 'cartBounce 0.3s ease';
  }, 10);
}

function addProductToCart(product) {
  const cart = getCart();
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1,
      addedAt: new Date().toISOString(),
    });
  }

  setCart(cart);
  updateGlobalCartCounter();
  animateCartCounter();
}

// ======================================================
// Product Card Component
// ======================================================

function createProductCard(product, options = {}) {
  const {
    itemClass = '',
    action = 'add-to-cart',
    buttonLabel = 'Add To Cart',
    linkPrefix = '',
  } = options;

  const card = `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-card__image-wrapper">
        <img 
          class="product-card__image" 
          src="${product.imageUrl}" 
          alt="${product.name}" 
          loading="lazy" 
        />
        ${
  product.salesStatus
    ? '<span class="product-card__badge">SALE</span>'
    : ''
}
      </div>
      <div class="product-card__content">
        <h3 class="product-card__title">${product.name}</h3>
        <p class="product-card__price" data-value="$">${product.price}</p>
        <button class="product-card__button btn btn--card" data-action="${action}">
          ${buttonLabel}
        </button>
      </div>
      <a href="${linkPrefix}product-details.html?id=${
  product.id
}" class="product-card__link"></a>
    </article>
  `;

  return itemClass ? `<li class="${itemClass}">${card}</li>` : card;
}

// ======================================================
// Header Scroll Effect
// ======================================================

function setupHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;

  let ticking = false;

  function updateHeader() {
    const currentScrollY = window.scrollY;

    // Apply scroll effect only on screens wider than 560px
    if (window.innerWidth > MOBILE_BREAKPOINT) {
      if (currentScrollY > 50) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }
    } else {
      // Remove scrolled class on mobile
      header.classList.remove('header--scrolled');
    }

    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }

  // Initial check
  updateHeader();

  // Listen to scroll
  window.addEventListener('scroll', requestTick, { passive: true });

  // Listen to resize to handle breakpoint changes
  window.addEventListener('resize', () => {
    updateHeader();
  });
}

// ======================================================
// Navigation Utilities
// ======================================================

function setActiveNavLink() {
  const navLinks = document.querySelectorAll('.nav__list .nav__link');
  // Get the last segment of the URL (e.g. index.html or catalog.html)
  const currentPathname = window.location.pathname
    .split('/')
    .pop()
    .toLowerCase();

  navLinks.forEach((link) => {
    // Get the last href segment of the link
    const linkPathname = link
      .getAttribute('href')
      .split('/')
      .pop()
      .toLowerCase();

    // Check if the path matches
    // Handling an empty path
    const isRoot = currentPathname === '' || currentPathname === 'index.html';
    const isLinkRoot = linkPathname === 'index.html';

    if (isRoot && isLinkRoot) {
      link.classList.add('nav__link--active');
    } else if (
      !isRoot &&
      linkPathname.startsWith(currentPathname.split('?')[0])
    ) {
      link.classList.add('nav__link--active');
    } else {
      link.classList.remove('nav__link--active');
    }
  });
}

function toggleMenu(toggle, list) {
  const isActive = toggle.classList.toggle('active');
  list.classList.toggle('active');
  toggle.setAttribute('aria-expanded', isActive);
  document.body.classList.toggle('no-scroll', isActive);
}

function closeMenu(toggle, list) {
  toggle.classList.remove('active');
  list.classList.remove('active');
  toggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('no-scroll');
}

function setupMobileMenu() {
  const navToggle = document.querySelector('.nav__toggle');
  const navList = document.querySelector('.nav__list');
  const navLinks = document.querySelectorAll('.nav__link');
  const filtersToggleBtn = document.getElementById('filtersToggleBtn');

  if (!navToggle) return;

  navToggle.addEventListener('click', () => {
    toggleMenu(navToggle, navList);
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => closeMenu(navToggle, navList));
  });

  filtersToggleBtn.addEventListener('click', () => {
    closeMenu(navToggle, navList);
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav')) {
      closeMenu(navToggle, navList);
    }
  });
}

function handleWindowResize() {
  const navToggle = document.querySelector('.nav__toggle');
  const navList = document.querySelector('.nav__list');

  if (navToggle && navList) {
    if (window.innerWidth > MOBILE_BREAKPOINT) {
      if (navList.classList.contains('active')) {
        navToggle.classList.remove('active');
        navList.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
      }
    }
  }
}

// ======================================================
// Log In Modal Functions
// ======================================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginTouched = {
  email: false,
  password: false,
};

function createLoginModal() {
  // Check if modal already exists
  if (document.getElementById('loginModal')) return;

  // Determine correct path based on current page location
  const isRootPage = !window.location.pathname.includes('/html/');
  const iconPath = isRootPage
    ? 'assets/icons/password/'
    : '../assets/icons/password/';

  const modalHTML = `
    <div class="login-modal modal--login" id="loginModal">
      <div class="login-modal__content">
        <form class="login-modal__form" id="loginForm" novalidate>
          <div class="login-modal__field-group">
            <label for="loginEmail" class="login-modal__label"
              >Email address <span>*</span></label
            >
            <input
              type="email"
              id="loginEmail"
              name="loginEmail"
              class="login-modal__input login-modal__input--email input input--login"
              required
            />
            <div class="login-modal__error" id="emailError"></div>
          </div>

          <div class="login-modal__field-group">
            <label for="loginPassword" class="login-modal__label"
              >Password <span>*</span></label
            >
            <div class="login-modal__password-wrapper">
              <input
                type="password"
                id="loginPassword"
                name="loginPassword"
                class="login-modal__input login-modal__input--password input input--login"
                required
              />
              <button
                type="button"
                class="login-modal__password-toggle"
                id="passwordToggleBtn"
                aria-label="Show password"
              >
                <img
                  src="${iconPath}eye-closed.svg"
                  alt="eye"
                  class="login-modal__password-toggle-icon"
                  id="toggleIcon"
                />
              </button>
            </div>
            <div class="login-modal__error" id="passwordError"></div>
          </div>

          <div class="login-modal__options">
            <div class="login-modal__remember-me">
              <input
                type="checkbox"
                id="remember"
                class="login-modal__checkbox"
              />
              <label for="remember" class="login-modal__checkbox-label"
                >Remember me</label
              >
            </div>

            <a href="#" class="login-modal__link">Forgot Your Password?</a>
          </div>

          <button type="submit" class="login-modal__button btn btn--action">
            Log In
          </button>
        </form>
      </div>
    </div>
  `;

  // Insert modal at the end of body
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function openLoginModal() {
  createLoginModal();

  const modal = document.getElementById('loginModal');
  if (modal) {
    modal.classList.add('login-modal--active');
    document.body.classList.add('no-scroll');

    setupLoginValidationListeners();
  }
}

function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) {
    modal.classList.remove('login-modal--active');
    document.body.classList.remove('no-scroll');

    // Reset form
    const form = document.getElementById('loginForm');
    if (form) {
      form.reset();
      clearLoginErrors();

      loginTouched.email = false;
      loginTouched.password = false;
    }
  }
}

function clearLoginErrors() {
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');

  if (emailError) emailError.textContent = '';
  if (passwordError) passwordError.textContent = '';

  if (emailInput) emailInput.classList.remove('login-modal__input--error');
  if (passwordInput)
    passwordInput.classList.remove('login-modal__input--error');
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateLoginField(fieldName, value) {
  switch (fieldName) {
  case 'email':
    if (!value.trim()) return 'Email is required';
    if (!validateEmail(value.trim()))
      return 'Please enter a valid email address';
    return '';
  case 'password':
    if (!value) return 'Password is required';
    return '';
  default:
    return '';
  }
}

function showLoginError(fieldName, message) {
  const errorElement = document.getElementById(`${fieldName}Error`);
  const inputElement = document.getElementById(
    fieldName === 'email' ? 'loginEmail' : 'loginPassword'
  );

  if (errorElement) {
    errorElement.textContent = message;
  }

  if (inputElement) {
    if (message) {
      inputElement.classList.add('login-modal__input--error');
    } else {
      inputElement.classList.remove('login-modal__input--error');
    }
  }
}

function handleLoginInputChange(e) {
  const fieldName = e.target.id === 'loginEmail' ? 'email' : 'password';

  // Validate only if the field was touched
  if (loginTouched[fieldName]) {
    const error = validateLoginField(fieldName, e.target.value);
    showLoginError(fieldName, error);
  }
}

function handleLoginInputBlur(e) {
  const fieldName = e.target.id === 'loginEmail' ? 'email' : 'password';
  loginTouched[fieldName] = true;

  const error = validateLoginField(fieldName, e.target.value);
  showLoginError(fieldName, error);
}

function setupLoginValidationListeners() {
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');

  if (emailInput) {
    emailInput.addEventListener('input', handleLoginInputChange);
    emailInput.addEventListener('blur', handleLoginInputBlur);
  }

  if (passwordInput) {
    passwordInput.addEventListener('input', handleLoginInputChange);
    passwordInput.addEventListener('blur', handleLoginInputBlur);
  }
}

function handleLoginSubmit(e) {
  e.preventDefault();

  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');

  // Mark all fields as touched
  loginTouched.email = true;
  loginTouched.password = true;

  const emailError = validateLoginField('email', emailInput.value);
  const passwordError = validateLoginField('password', passwordInput.value);

  showLoginError('email', emailError);
  showLoginError('password', passwordError);

  const isValid = !emailError && !passwordError;

  // If valid, close modal
  if (isValid) {
    console.log('Login successful');
    closeLoginModal();
  }
}

function togglePasswordVisibility() {
  const passwordInput = document.getElementById('loginPassword');
  const toggleIcon = document.getElementById('toggleIcon');
  const toggleBtn = document.getElementById('passwordToggleBtn');

  if (!passwordInput || !toggleIcon) return;

  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';

  // Determine correct path based on current page location
  const isRootPage = !window.location.pathname.includes('/html/');
  const iconPath = isRootPage
    ? 'assets/icons/password/'
    : '../assets/icons/password/';

  // Update icon
  const iconFile = isPassword ? 'eye-open.svg' : 'eye-closed.svg';
  toggleIcon.src = iconPath + iconFile;

  // Update aria-label
  if (toggleBtn) {
    toggleBtn.setAttribute(
      'aria-label',
      isPassword ? 'Hide password' : 'Show password'
    );
  }
}

function setupLoginModal() {
  document.addEventListener('click', (e) => {
    // Open modal
    if (e.target.closest('.user-controls__icon--profile')) {
      openLoginModal();
      return;
    }

    // Close modal on outside click
    const modal = document.getElementById('loginModal');
    if (modal && e.target === modal) {
      closeLoginModal();
      return;
    }

    // Password toggle
    if (e.target.closest('#passwordToggleBtn')) {
      togglePasswordVisibility();
    }
  });

  // Form submission with event delegation
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'loginForm') {
      handleLoginSubmit(e);
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLoginModal();
    }
  });
}

// ======================================================
// Rating Stars Component
// ======================================================

function renderStars(rating, iconPath = '../assets/icons/rating/') {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    const icon = i <= rating ? 'star.svg' : 'star-empty.svg';
    const altText = i <= rating ? 'star' : 'star-empty';
    const emptyClass = i <= rating ? '' : ' rating-star--empty';

    stars += `<img src="${iconPath}${icon}" alt="${altText}" class="rating-star${emptyClass}" />`;
  }
  return stars;
}

// ======================================================
// Data Loading Utilities
// ======================================================

async function loadJSON(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to load ${url}`);
    return await response.json();
  } catch (error) {
    console.error('Error loading JSON:', error);
    return null;
  }
}

// ======================================================
// Event Delegation Helper
// ======================================================

function handleProductCardClick(e, products, actionHandlers) {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  e.stopPropagation();

  const card = btn.closest('.product-card');
  const productId = card?.dataset.productId;
  if (!productId) return;

  const action = btn.dataset.action;
  const handler = actionHandlers[action];

  if (handler) {
    const product = products.find((p) => p.id === productId);
    if (product) handler(product, productId);
  }
}

// ======================================================
// Dynamic Components HTML
// ======================================================

const HEADER_HTML = `
  <div class="container header__container">
    <div class="header__top">
      <div class="header__socials socials">
        <a
          href="#"
          class="socials__link socials__link--facebook"
          aria-label="Facebook"
          ><img
            src="assets/icons/social/facebook.svg"
            alt="facebook-icon"
          />
        </a>
        <a
          href="#"
          class="socials__link socials__link--twitter"
          aria-label="Twitter"
          ><img src="assets/icons/social/twitter.svg" alt="twitter-icon"
        /></a>
        <a
          href="#"
          class="socials__link socials__link--instagram"
          aria-label="Instagram"
          ><img
            src="assets/icons/social/instagram.svg"
            alt="instagram-icon"
        /></a>
      </div>

      <div class="header__logo logo">
        <a href="index.html" class="logo__link">
          <img
            src="assets/icons/logo/logo.svg"
            alt="logo"
            class="logo__icon"
          />
          <span class="logo__text">BEST SHOP</span>
        </a>
      </div>

      <div class="header__user-controls user-controls">
        <button class="user-controls__icon user-controls__icon--profile">
          <img
            src="assets/icons/user-controls/user.svg"
            alt="user-icon"
          />
        </button>
        <a
          href="html/cart.html"
          class="user-controls__icon user-controls__icon--cart"
        >
          <img
            src="assets/icons/user-controls/shopping-cart.svg"
            alt="shopping-cart-icon"
          />
          <span
            class="user-controls__cart-counter"
            id="cartCounter"
          ></span>
        </a>
      </div>
    </div>
    <nav class="header__bottom nav">
      <button
        class="nav__toggle"
        aria-label="Toggle navigation"
        aria-expanded="false"
      >
        <span class="nav__toggle-line"></span>
        <span class="nav__toggle-line"></span>
        <span class="nav__toggle-line"></span>
      </button>

      <ul class="nav__list">
        <li class="nav__item">
          <a href="index.html" class="nav__link">Home</a>
        </li>
        <li class="nav__item nav__item--dropdown">
          <a href="html/catalog.html" class="nav__link">Catalog</a>
          <button class="nav__dropdown" id="filtersToggleBtn">
            <img
              src="assets/icons/arrows/arrow-down.svg"
              alt="arrow-down"
            />
          </button>
        </li>
        <li class="nav__item">
          <a href="html/about.html" class="nav__link">About Us</a>
        </li>
        <li class="nav__item">
          <a href="html/contact.html" class="nav__link">Contact Us</a>
        </li>
      </ul>
    </nav>
  </div>
`;

const FOOTER_HTML = `
  <div class="footer__benefits">
    <div class="footer__benefits-container container">
      <h3>Our Benefits</h3>
      <div class="footer__benefits-list">
        <div class="benefit-item">
          <img
            src="assets/icons/footer-benefits/footer-benefit-1.svg"
            alt="footer-benefit-1"
            class="benefit-item__icon"
          />
          <p class="benefit-item__text">
            Velit nisl sodales eget donec quis. volutpat orci.
          </p>
        </div>
        <div class="benefit-item">
          <img
            src="assets/icons/footer-benefits/footer-benefit-2.svg"
            alt="footer-benefit-2"
            class="benefit-item__icon"
          />
          <p class="benefit-item__text">
            Dolor eu varius. Morbi fermentum velit nisl.
          </p>
        </div>
        <div class="benefit-item">
          <img
            src="assets/icons/footer-benefits/footer-benefit-3.svg"
            alt="footer-benefit-3"
            class="benefit-item__icon"
          />
          <p class="benefit-item__text">
            Malesuada fames ac ante ipsum primis in faucibus.
          </p>
        </div>
        <div class="benefit-item">
          <img
            src="assets/icons/footer-benefits/footer-benefit-4.svg"
            alt="footer-benefit-4"
            class="benefit-item__icon"
          />
          <p class="benefit-item__text">
            Nisl sodales eget donec quis. volutpat orci.
          </p>
        </div>
      </div>
    </div>
  </div>

  <div class="footer__main">
    <div class="footer__main-container container">
      <div class="footer__content">
        <div class="footer__columns">
          <div class="footer__col">
            <a href="html/about.html" class="footer__heading-link">
              <h4 class="footer__heading">About Us</h4>
            </a>
            <ul class="footer__list">
              <li class="footer__item">
                <a href="#" class="footer__link">Organisation</a>
              </li>
              <li class="footer__item">
                <a href="#" class="footer__link">Partners</a>
              </li>
              <li class="footer__item">
                <a href="#" class="footer__link">Clients</a>
              </li>
            </ul>
          </div>

          <div class="footer__col">
            <h4 class="footer__heading">Interesting Links</h4>
            <ul class="footer__list">
              <li class="footer__item">
                <a href="#" class="footer__link">Photo Gallery</a>
              </li>
              <li class="footer__item">
                <a href="#" class="footer__link">Our Team</a>
              </li>
              <li class="footer__item">
                <a href="#" class="footer__link">Socials</a>
              </li>
            </ul>
          </div>

          <div class="footer__col">
            <h4 class="footer__heading">Achievements</h4>
            <ul class="footer__list">
              <li class="footer__item">
                <a href="#" class="footer__link">Winning Awards</a>
              </li>
              <li class="footer__item">
                <a href="#" class="footer__link">Press</a>
              </li>
              <li class="footer__item">
                <a href="#" class="footer__link">Our Amazing Clients</a>
              </li>
            </ul>
          </div>
        </div>
        <div class="footer__shipping">
          <h4 class="footer__heading">Shipping Information</h4>
          <p class="footer__text">
            Nulla eleifend pulvinar purus, molestie euismod odio imperdiet
            ac. Ut sit amet erat nec nibh rhoncus varius in non lorem.
            Donec interdum, lectus in convallis pulvinar, enim elit porta
            sapien, vel finibus erat felis sed neque. Etiam aliquet neque
            sagittis erat tincidunt aliquam.
          </p>
        </div>
      </div>

      <div class="footer__contact contact">
        <div>
          <a href="html/contact.html" class="footer__heading-link">
            <h4 class="footer__heading">Contact Us</h4>
          </a>
          <p class="footer__text">
            Bendum dolor eu varius. Morbi fermentum velitsodales egetonec.
            volutpat orci. Sed ipsum felis, tristique egestas et,
            convallis ac velitn consequat nec luctus.
          </p>
        </div>

        <div class="contact__details contact-details">
          <div class="contact-details__item">
            <img
              src="assets/icons/footer-contact/footer-contact-1.svg"
              alt="footer-contact-icon-1"
              class="contact-details__icon"
            />
            <span class="footer__text">Phone: (+63) 236 6322</span>
          </div>
          <div class="contact-details__item">
            <img
              src="assets/icons/footer-contact/footer-contact-2.svg"
              alt="footer-contact-icon-2"
              class="contact-details__icon"
            />
            <span class="footer__text">public@news.com</span>
          </div>
          <div class="contact-details__item">
            <img
              src="assets/icons/footer-contact/footer-contact-3.svg"
              alt="footer-contact-icon-3"
              class="contact-details__icon"
            />
            <span class="footer__text"
              >Mon - Fri: 10am - 6pm<br />Sat - Sun: 10am - 6pm</span
            >
          </div>
          <div class="contact-details__item">
            <img
              src="assets/icons/footer-contact/footer-contact-4.svg"
              alt="footer-contact-icon-4"
              class="contact-details__icon"
            />
            <span class="footer__text"
              >639 Jade Valley,<br />Washington Dc</span
            >
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="footer__copyright">
    <div class="container">
      <p>&copy; Copyright 2025</p>
    </div>
  </div>
`;

// ======================================================
// Component Loading Utility
// ======================================================

function loadDynamicComponents() {
  const header = document.querySelector('header');
  const footer = document.querySelector('footer');

  if (header) {
    header.innerHTML = HEADER_HTML;
    updateComponentPaths(header);
  }

  if (footer) {
    footer.innerHTML = FOOTER_HTML;
    updateComponentPaths(footer);
  }
}

// ======================================================
// Path Correction Utility (CRITICAL for subdirectories)
// ======================================================

function updateComponentPaths(componentElement) {
  // Nesting detection: if URL contains "/html/"
  const isNestedPage = window.location.pathname.includes('/html/');

  // If the page is nested (in the html/ folder), the prefix "../" is required
  const prefix = isNestedPage ? '../' : '';

  // Get all elements that have src or href attributes
  const elements = componentElement.querySelectorAll('[src], [href]');

  elements.forEach((el) => {
    const originalHref = el.getAttribute('href');
    const originalSrc = el.getAttribute('src');

    // 1. Correcting paths for IMAGES (src)
    if (originalSrc?.startsWith('assets/')) {
      el.setAttribute('src', prefix + originalSrc);
    }

    // 2. Correction of paths for LINKS (href)
    if (
      originalHref &&
      !originalHref.startsWith('#') &&
      !originalHref.includes('://')
    ) {
      // A. Adjusting links to the root page
      if (originalHref === 'index.html' && isNestedPage) {
        el.setAttribute('href', '../index.html');
      }

      // B. Adjusting links between neighboring pages in html/
      // For example, 'html/cart.html' should become 'cart.html'
      else if (originalHref.startsWith('html/') && isNestedPage) {
        el.setAttribute('href', originalHref.substring(5)); // Remove "html/"
      }
    }
  });
}

// ======================================================
// Utility Functions
// ======================================================

function formatPrice(price) {
  return `${price.toFixed(2)}`;
}

function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function scrollToTopOnLoad() {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
}

// ======================================================
// Initialize
// ======================================================

// ---------- Initialize on DOM Load ----------
document.addEventListener('DOMContentLoaded', () => {
  scrollToTopOnLoad();

  loadDynamicComponents();

  setupHeaderScroll();

  setupLoginModal();
  setActiveNavLink();
  setupMobileMenu();
  updateGlobalCartCounter();
});

// ---------- Handle Window Resize ----------
window.addEventListener('resize', handleWindowResize);

// ---------- Listen for LocalStorage Updates ----------
window.addEventListener('storage', (e) => {
  if (e.key === 'cart') {
    updateGlobalCartCounter();
  }
});
