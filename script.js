/**
 * 99Clothes — Resale Done Right
 * Cart, forms, shop, product, account, home
 */

(function () {
  'use strict';

  const CART_KEY = '99clothes_cart';

  // ----- Cart API -----
  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartCount();
  }

  function addToCart(productId, qty = 1) {
    const products = window.PRODUCTS || [];
    const product = products.find(function (p) { return p.id === productId; });
    if (!product) return false;
    const cart = getCart();
    const existing = cart.find(function (item) { return item.id === productId; });
    if (existing) {
      existing.qty = (existing.qty || 1) + qty;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        qty: qty,
      });
    }
    setCart(cart);
    return true;
  }

  function removeFromCart(productId) {
    const cart = getCart().filter(function (item) { return item.id !== productId; });
    setCart(cart);
  }

  function updateCartCount() {
    const el = document.getElementById('nav-cart-count');
    if (!el) return;
    const cart = getCart();
    const count = cart.reduce(function (sum, item) { return sum + (item.qty || 1); }, 0);
    el.textContent = count > 0 ? count : '';
  }

  // Expose for index.html
  window.updateCartCount = updateCartCount;
  window.addToCart = addToCart;
  window.getCart = getCart;
  window.removeFromCart = removeFromCart;

  // ----- Home page (index) -----
  function initHome() {
    const header = document.querySelector('.header');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section[id]');

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    function setActiveNav() {
      const scrollY = window.scrollY;
      const headerHeight = header ? header.offsetHeight : 0;
      let current = null;
      sections.forEach(function (section) {
        const top = section.offsetTop - headerHeight;
        const height = section.offsetHeight;
        if (scrollY >= top && scrollY < top + height) current = section.getAttribute('id');
      });
      navLinks.forEach(function (link) {
        const href = link.getAttribute('href');
        const id = href && href.startsWith('#') ? href.slice(1) : null;
        if (id === current) {
          link.style.color = 'var(--color-accent)';
          link.setAttribute('aria-current', 'section');
        } else {
          link.style.color = '';
          link.removeAttribute('aria-current');
        }
      });
    }
    if (sections.length && navLinks.length) {
      window.addEventListener('scroll', setActiveNav, { passive: true });
      setActiveNav();
    }
  }

  // ----- Sell page -----
  function initSell() {
    updateCartCount();
    const tabBtns = document.querySelectorAll('.sell-tabs .tab-btn');
    const forms = document.querySelectorAll('.sell-form');

    function switchTab(tab) {
      tabBtns.forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tab') === tab);
        b.setAttribute('aria-selected', b.getAttribute('data-tab') === tab);
      });
      forms.forEach(function (f) {
        f.classList.toggle('active', f.getAttribute('data-tab') === tab);
      });
    }
    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(this.getAttribute('data-tab'));
      });
    });
    if (window.location.hash === '#contribution') switchTab('contribution');

    function validateForm(form) {
      let valid = true;
      form.querySelectorAll('[required]').forEach(function (input) {
        const field = input.closest('.field');
        const errEl = field && field.querySelector('[data-error]');
        const empty = !input.value.trim();
        if (field) field.classList.toggle('error', empty);
        if (errEl) errEl.textContent = empty ? 'Required' : '';
        if (empty) valid = false;
      });
      return valid;
    }

    document.getElementById('form-p2p')?.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(this)) return;
      const fd = new FormData(this);
      const data = Object.fromEntries(fd);
      console.log('P2P listing:', data);
      alert('Listing submitted for AI verification. You\'ll get a notification when it\'s live.');
      this.reset();
    });

    document.getElementById('form-contribution')?.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(this)) return;
      const fd = new FormData(this);
      const data = Object.fromEntries(fd);
      console.log('Contribution:', data);
      alert('Pickup requested. We\'ll contact you to schedule. After inspection you\'ll receive Contribution Points.');
      this.reset();
    });
  }

  // ----- Shop page -----
  function renderProductCard(p) {
    const labels = window.VERIFICATION_LABELS || {};
    const badgeClass = 'badge-' + (p.verification || 'ai');
    const badgeText = labels[p.verification] || 'AI verified';
    return (
      '<article class="product-card">' +
        '<a href="product.html?id=' + encodeURIComponent(p.id) + '">' +
          '<div class="product-card-image">' +
            '<img src="' + (p.image || '') + '" alt="" loading="lazy">' +
          '</div>' +
          '<div class="product-card-body">' +
            '<div class="product-card-badges">' +
              '<span class="badge ' + badgeClass + '">' + badgeText + '</span>' +
            '</div>' +
            '<h3 class="product-card-title">' + (p.title || '') + '</h3>' +
            '<p class="product-card-meta">' + (p.condition || '') + ' · ' + (p.size || '') + '</p>' +
            '<p class="product-card-seller">' +
              (p.sellerVerified ? '✓ ' : '') + (p.sellerName || '') + ' · ' + (p.sellerRep || '') + '★' +
            '</p>' +
            '<p class="product-card-price">₹' + (p.price || 0).toLocaleString('en-IN') + '</p>' +
          '</div>' +
        '</a>' +
      '</article>'
    );
  }

  function initShop() {
    updateCartCount();
    const products = window.PRODUCTS || [];
    const grid = document.getElementById('product-grid');
    const countEl = document.getElementById('shop-count');
    const filterCat = document.getElementById('filter-category');
    const filterVer = document.getElementById('filter-verification');
    const filterCond = document.getElementById('filter-condition');
    const filterClear = document.getElementById('filter-clear');

    function filterProducts() {
      const cat = (filterCat && filterCat.value) || '';
      const ver = (filterVer && filterVer.value) || '';
      const cond = (filterCond && filterCond.value) || '';
      const filtered = products.filter(function (p) {
        if (cat && p.category !== cat) return false;
        if (ver && p.verification !== ver) return false;
        if (cond && p.condition !== cond) return false;
        return true;
      });
      return filtered;
    }

    function render() {
      const list = filterProducts();
      if (countEl) countEl.textContent = list.length + ' item' + (list.length !== 1 ? 's' : '');
      if (grid) grid.innerHTML = list.map(renderProductCard).join('');
    }

    if (filterCat) filterCat.addEventListener('change', render);
    if (filterVer) filterVer.addEventListener('change', render);
    if (filterCond) filterCond.addEventListener('change', render);
    if (filterClear) filterClear.addEventListener('click', function () {
      if (filterCat) filterCat.value = '';
      if (filterVer) filterVer.value = '';
      if (filterCond) filterCond.value = '';
      render();
    });
    render();
  }

  // ----- Product page -----
  function initProduct() {
    updateCartCount();
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const products = window.PRODUCTS || [];
    const product = id ? products.find(function (p) { return p.id === id; }) : null;
    const container = document.getElementById('product-detail');
    const notFound = document.getElementById('product-not-found');

    if (!product) {
      if (container) container.innerHTML = '';
      if (notFound) notFound.style.display = 'block';
      return;
    }

    const labels = window.VERIFICATION_LABELS || {};
    const badgeClass = 'badge-' + (product.verification || 'ai');
    const badgeText = labels[product.verification] || 'AI verified';

    const html =
      '<div class="product-detail-content">' +
        '<div class="product-gallery">' +
          '<img src="' + (product.image || '') + '" alt="">' +
        '</div>' +
        '<div class="product-info">' +
          '<h1>' + (product.title || '') + '</h1>' +
          '<div class="product-badges">' +
            '<span class="badge ' + badgeClass + '">' + badgeText + '</span>' +
          '</div>' +
          '<p class="product-price">₹' + (product.price || 0).toLocaleString('en-IN') + '</p>' +
          '<p class="product-desc">' + (product.description || '') + '</p>' +
          '<ul class="product-specs">' +
            '<li>Size: ' + (product.size || '') + '</li>' +
            '<li>Brand: ' + (product.brand || '') + '</li>' +
            '<li>Condition: ' + (product.condition || '') + '</li>' +
            '<li>Points value: ' + (product.pointsValue || 0) + ' (max 10% of price)</li>' +
          '</ul>' +
          '<div class="seller-block">' +
            '<span class="seller-name">' + (product.sellerVerified ? '✓ ' : '') + (product.sellerName || '') + '</span>' +
            '<span class="seller-rep">Reputation: ' + (product.sellerRep || '') + ' ★</span>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-large" id="add-to-cart-btn">Add to cart</button>' +
        '</div>' +
      '</div>';
    if (container) {
      container.innerHTML = html;
      container.querySelector('#add-to-cart-btn')?.addEventListener('click', function () {
        addToCart(product.id);
        this.textContent = 'Added to cart';
        setTimeout(function () { this.textContent = 'Add to cart'; }.bind(this), 1500);
      });
    }
    if (notFound) notFound.style.display = 'none';
  }

  // ----- Cart page -----
  function initCart() {
    updateCartCount();
    const products = window.PRODUCTS || [];
    const cart = getCart();
    const emptyEl = document.getElementById('cart-empty');
    const contentEl = document.getElementById('cart-content');
    const itemsEl = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    const pointsInput = document.getElementById('points-use');
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutSection = document.getElementById('checkout-section');
    const cartSection = document.querySelector('.cart-section');
    const orderDone = document.getElementById('order-done');
    const orderIdEl = document.getElementById('order-id');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutTotalEl = document.getElementById('checkout-total');
    const checkoutBack = document.getElementById('checkout-back');

    function getProduct(id) {
      return products.find(function (p) { return p.id === id; }) || {};
    }

    function renderCart() {
      if (cart.length === 0) {
        if (emptyEl) emptyEl.style.display = 'block';
        if (contentEl) contentEl.style.display = 'none';
        return;
      }
      if (emptyEl) emptyEl.style.display = 'none';
      if (contentEl) contentEl.style.display = 'block';

      const subtotal = cart.reduce(function (sum, item) {
        return sum + (item.price || 0) * (item.qty || 1);
      }, 0);

      const maxPoints = Math.floor(subtotal * 0.1);
      if (pointsInput) {
        pointsInput.max = maxPoints;
        pointsInput.placeholder = 'Max ' + maxPoints;
      }

      if (itemsEl) {
        itemsEl.innerHTML = cart.map(function (item) {
          const p = getProduct(item.id);
          return (
            '<div class="cart-item" data-id="' + item.id + '">' +
              '<img class="cart-item-image" src="' + (item.image || p.image || '') + '" alt="">' +
              '<div class="cart-item-details">' +
                '<p class="cart-item-title">' + (item.title || p.title || '') + '</p>' +
                '<p class="cart-item-price">₹' + (item.price || 0).toLocaleString('en-IN') + ' × ' + (item.qty || 1) + '</p>' +
                '<button type="button" class="cart-item-remove" data-id="' + item.id + '">Remove</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }

      itemsEl?.querySelectorAll('.cart-item-remove').forEach(function (btn) {
        btn.addEventListener('click', function () {
          removeFromCart(this.getAttribute('data-id'));
          renderCart();
        });
      });

      function updateTotals() {
        const points = parseInt(pointsInput?.value || 0, 10) || 0;
        const pointsDiscount = Math.min(points, maxPoints);
        const total = Math.max(0, subtotal - pointsDiscount);
        if (subtotalEl) subtotalEl.textContent = '₹' + subtotal.toLocaleString('en-IN');
        if (totalEl) totalEl.textContent = '₹' + total.toLocaleString('en-IN');
        if (checkoutTotalEl) checkoutTotalEl.textContent = '₹' + total.toLocaleString('en-IN');
      }
      if (pointsInput) pointsInput.addEventListener('input', updateTotals);
      updateTotals();
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function () {
        if (cart.length === 0) return;
        if (cartSection) cartSection.style.display = 'none';
        if (checkoutSection) checkoutSection.style.display = 'block';
      });
    }
    if (checkoutBack) {
      checkoutBack.addEventListener('click', function () {
        if (checkoutSection) checkoutSection.style.display = 'none';
        if (cartSection) cartSection.style.display = 'block';
      });
    }
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const totalEl = document.getElementById('cart-total');
        const orderId = 'ORD' + Date.now();
        if (orderIdEl) orderIdEl.textContent = orderId;
        setCart([]);
        updateCartCount();
        if (checkoutSection) checkoutSection.style.display = 'none';
        if (cartSection) cartSection.style.display = 'none';
        if (orderDone) orderDone.style.display = 'block';
      });
    }
    renderCart();
  }

  // ----- Account page -----
  function initAccount() {
    updateCartCount();

    // Check if user is logged in
    const storedUser = localStorage.getItem('99clothes_user');
    if (!storedUser) {
      window.location.href = 'signin.html';
      return;
    }

    const localUser = JSON.parse(storedUser);
    // Merge with demo data to show populated fields for the demo experience
    const user = { ...window.DEMO_USER, ...localUser };

    // Update profile info
    const profileInfo = document.getElementById('profile-info');
    if (profileInfo) {
      profileInfo.innerHTML =
        '<p><strong>' + (user.name || 'User') + '</strong></p>' +
        '<p>' + (user.email || '') + '</p>' +
        '<p>Level: ' + (user.level || 'Member') + ' · Reputation: ' + (user.reputation || '5.0') + ' ★</p>' +
        (user.verified ? '<p><span class="badge badge-warehouse">Verified profile</span></p>' : '');
    }

    const pointsVal = document.getElementById('points-value');
    if (pointsVal) {
      pointsVal.textContent = (user.points || 0).toLocaleString('en-IN');
    }

    // Render lists (using demo data if available, else empty)
    const orders = user.orders || [];
    const ordersTable = document.getElementById('orders-tbody');
    if (ordersTable) {
      ordersTable.innerHTML =
        orders.map(function (o) {
          return (
            '<tr><td>' + o.id + '</td><td>' + o.date + '</td><td>' +
            (o.items || []).join(', ') + '</td>' +
            '<td>₹' + (o.total || 0).toLocaleString('en-IN') +
            '</td><td>' + (o.status || '') + '</td></tr>'
          );
        }).join('') || '<tr><td colspan="5">No orders yet.</td></tr>';
    }

    const contributions = user.contributions || [];
    const contribTable = document.getElementById('contributions-tbody');
    if (contribTable) {
      contribTable.innerHTML =
        contributions.map(function (c) {
          return (
            '<tr><td>' + c.id + '</td><td>' + c.date + '</td><td>' +
            (c.items || 0) + '</td>' +
            '<td>' + (c.points || 0) + '</td><td>' +
            (c.status || '') + '</td></tr>'
          );
        }).join('') || '<tr><td colspan="5">No contributions yet.</td></tr>';
    }

    const listings = user.listings || [];
    const listingsTable = document.getElementById('listings-tbody');
    if (listingsTable) {
      listingsTable.innerHTML =
        listings.map(function (l) {
          return (
            '<tr><td>' + (l.title || '') + '</td><td>₹' +
            (l.price || 0).toLocaleString('en-IN') +
            '</td><td>' + (l.status || '') +
            '</td><td>' + (l.date || '') + '</td></tr>'
          );
        }).join('') || '<tr><td colspan="4">No P2P listings yet.</td></tr>';
    }

    // ✅ NEW
    renderWalletFromUser(user);
    renderImpactFromUser(user);

    // Logout button handler
    document.getElementById('logout-btn')?.addEventListener('click', function() {
      localStorage.removeItem('99clothes_user');
      window.location.href = 'signin.html';
    });
  }

  // Global Auth Check to update Nav
  function updateGlobalAuth() {
    const userStr = localStorage.getItem('99clothes_user');
    const navActions = document.querySelector('.nav-actions');
    
    if (userStr && navActions) {
      // User is logged in, show Account button instead of Sign In/Up
      // We'll replace the first two buttons (Sign In, Sign Up) with Account and Sign Out
      // Or just simplify to Account + Sell
      navActions.innerHTML = 
        '<a href="account.html" class="btn btn-ghost">Account</a>' +
        '<a href="sell.html" class="btn btn-primary">Sell</a>';
    }
  }


  // ----- Page init -----
  if (document.body.classList.contains('page-sell')) initSell();
  else if (document.body.classList.contains('page-shop')) initShop();
  else if (document.body.classList.contains('page-product')) initProduct();
  else if (document.body.classList.contains('page-cart')) initCart();
  else if (document.body.classList.contains('page-account')) initAccount();
  else {
    initHome();
    updateCartCount();
  }
  
  // Run global updates
  updateGlobalAuth();

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) document.documentElement.style.scrollBehavior = 'auto';

  window.initSell = initSell;
  window.initShop = initShop;
  window.initProduct = initProduct;
  window.initCart = initCart;
  window.initAccount = initAccount;
})();

function renderWalletFromUser(user){

  const list = document.getElementById("wallet-list");
  if(!list) return;

  const history = [];

  // from contributions
  (user.contributions || []).forEach(c => {
    history.push({
      text: "Warehouse contribution (" + c.id + ")",
      points: c.points || 0
    });
  });

  // from orders (points redeemed)
  (user.orders || []).forEach(o => {
    if(o.pointsUsed){
      history.push({
        text: "Purchase redemption (" + o.id + ")",
        points: -Math.abs(o.pointsUsed)
      });
    }
  });

  // optional demo bonuses
  if(user.bonuses){
    user.bonuses.forEach(b=>{
      history.push(b);
    });
  }

  if(history.length === 0){
    list.innerHTML = "<li>No activity yet</li>";
    return;
  }

  list.innerHTML = history.map(h => {

    const cls = h.points >= 0 ? "wallet-plus" : "wallet-minus";

    return `
      <li>
        <span>${h.text}</span>
        <span class="${cls}">
          ${h.points > 0 ? "+" : ""}${h.points}
        </span>
      </li>
    `;
  }).join("");
}


function renderImpactFromUser(user){

  const itemsEl = document.getElementById("impact-items");
  const wasteEl = document.getElementById("impact-waste");

  if(!itemsEl || !wasteEl) return;

  // total items contributed to warehouse
  let totalItems = 0;

  (user.contributions || []).forEach(c=>{
    totalItems += Number(c.items || 0);
  });

  // very simple demo formula
  const wasteSavedKg = (totalItems * 0.8).toFixed(1);

  itemsEl.textContent = totalItems;
  wasteEl.textContent = wasteSavedKg;
}
