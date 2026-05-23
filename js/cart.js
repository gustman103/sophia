/* ════════════════════════════════════════════════════════════
   cart.js — Book Haven Bookstore
   Runs on: gallery.html ONLY

   Storage: sessionStorage key → 'bookhaven_cart'
     - Written on every Add to Cart
     - Read on page load (restores cart within the same tab)
     - Removed on Clear Cart AND Process Order
     - Disappears automatically when the tab/browser is closed

   Required alerts:
     "Item added to the cart."
     "Cart cleared."
     "Thank you for your order."
   ════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── UTILITIES (from general.js via window.BH) ───────────
     Fallback definitions in case load order varies.
  ─────────────────────────────────────────────────────────── */
  var sanitize = (window.BH && window.BH.sanitize) || function (str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str || '')));
    return div.innerHTML;
  };


  /* ── SESSION STORAGE KEY ─────────────────────────────────
     All cart data lives under this single key so it is easy
     to find in DevTools: Application → Session Storage.
  ─────────────────────────────────────────────────────────── */
  var CART_KEY = 'bookhaven_cart';


  /* ── CART STATE ──────────────────────────────────────────
     In-memory array kept in sync with sessionStorage.
     Each entry: { id, name, price, qty }
  ─────────────────────────────────────────────────────────── */
  var cart = [];


  /* ── SESSION STORAGE: READ ───────────────────────────────
     Load any existing cart from sessionStorage on page load.
     This restores the cart if the user navigates away and
     returns within the same browser tab/session.
  ─────────────────────────────────────────────────────────── */
  function loadCartFromSession() {
    try {
      var stored = sessionStorage.getItem(CART_KEY);
      if (stored) {
        var parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          cart = parsed;
        }
      }
    } catch (err) {
      /* If sessionStorage is unavailable or data is corrupt,
         start with an empty cart — fail silently.           */
      cart = [];
    }
  }


  /* ── SESSION STORAGE: WRITE ──────────────────────────────
     Persist the current cart array to sessionStorage.
     Called after every Add to Cart action.
     Key visible in DevTools:
       Application → Storage → Session Storage → bookhaven_cart
  ─────────────────────────────────────────────────────────── */
  function saveCartToSession() {
    try {
      sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (err) {
      /* Quota exceeded or private browsing — ignore.        */
    }
  }


  /* ── SESSION STORAGE: CLEAR ──────────────────────────────
     Removes the cart key from sessionStorage entirely.
     Called on Clear Cart and Process Order.
     After this the key will no longer appear in DevTools.
  ─────────────────────────────────────────────────────────── */
  function clearCartFromSession() {
    try {
      sessionStorage.removeItem(CART_KEY);
    } catch (err) {
      /* Ignore.                                             */
    }
  }


  /* ── HELPER: UPDATE CART COUNT BADGE ────────────────────
     Reads the current cart array and updates the visible
     item-count badge next to the "View Cart" button.
  ─────────────────────────────────────────────────────────── */
  function updateCartCount() {
    var countEl = document.getElementById('cart-count');
    if (!countEl) { return; }

    var total = cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);

    countEl.textContent = total;
  }


  /* ── HELPER: CALCULATE CART TOTAL ────────────────────────
     Returns a formatted dollar string for all items in cart.
  ─────────────────────────────────────────────────────────── */
  function calcTotal() {
    var total = cart.reduce(function (sum, item) {
      return sum + (item.price * item.qty);
    }, 0);
    return '$' + total.toFixed(2);
  }


  /* ── HELPER: RENDER CART MODAL CONTENTS ─────────────────
     Rebuilds the item list and total inside the modal
     every time it is opened or the cart changes.
  ─────────────────────────────────────────────────────────── */
  function renderCartModal() {
    var listEl  = document.getElementById('cart-items-list');
    var totalEl = document.getElementById('cart-total-amount');

    if (!listEl || !totalEl) { return; }

    /* Clear previous render */
    listEl.innerHTML = '';

    if (cart.length === 0) {
      var emptyP       = document.createElement('p');
      emptyP.id        = 'cart-empty-msg';
      emptyP.textContent = 'Your cart is empty.';
      listEl.appendChild(emptyP);
      totalEl.textContent = '$0.00';
      return;
    }

    /* Build item list */
    var ul = document.createElement('ul');
    ul.setAttribute('aria-label', 'Items currently in your cart');

    cart.forEach(function (item) {
      var li        = document.createElement('li');
      var lineTotal = (item.price * item.qty).toFixed(2);
      li.textContent =
        sanitize(item.name) +
        ' \u00d7 ' + item.qty +
        '  \u2014  $' + lineTotal;
      ul.appendChild(li);
    });

    listEl.appendChild(ul);
    totalEl.textContent = calcTotal();
  }


  /* ── HELPER: OPEN CART MODAL ─────────────────────────────  */
  function openCartModal() {
    var modal    = document.getElementById('cart-modal');
    var backdrop = document.getElementById('cart-modal-backdrop');
    var closeBtn = document.getElementById('cart-modal-close');

    if (!modal || !backdrop) { return; }

    renderCartModal();
    modal.hidden    = false;
    backdrop.hidden = false;

    if (closeBtn) { closeBtn.focus(); }
  }


  /* ── HELPER: CLOSE CART MODAL ────────────────────────────  */
  function closeCartModal() {
    var modal    = document.getElementById('cart-modal');
    var backdrop = document.getElementById('cart-modal-backdrop');
    var viewBtn  = document.getElementById('view-cart-btn');

    if (modal)    { modal.hidden    = true; }
    if (backdrop) { backdrop.hidden = true; }
    if (viewBtn)  { viewBtn.focus(); }
  }


  /* ── ADD TO CART BUTTONS ─────────────────────────────────
     Required alert: "Item added to the cart."
     Writes updated cart to sessionStorage after each add.
  ─────────────────────────────────────────────────────────── */
  var addButtons = document.querySelectorAll('.btn-add-to-cart');

  addButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {

      /* Read & sanitize data attributes */
      var id    = sanitize(this.dataset.itemId   || '');
      var name  = sanitize(this.dataset.itemName || 'Unknown item');
      var price = parseFloat(this.dataset.itemPrice);

      /* Validation */
      if (!id || isNaN(price) || price <= 0) {
        alert('Sorry, this item could not be added. Please try again.');
        return;
      }

      /* Add to cart array or increment quantity */
      var existing = cart.find(function (item) {
        return item.id === id;
      });

      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id: id, name: name, price: price, qty: 1 });
      }

      /* ── Persist to sessionStorage ── */
      saveCartToSession();
      updateCartCount();

      /* Required alert */
      alert('Item added to the cart.');
    });
  });


  /* ── VIEW CART BUTTON ─────────────────────────────────────  */
  var viewCartBtn = document.getElementById('view-cart-btn');
  if (viewCartBtn) {
    viewCartBtn.addEventListener('click', openCartModal);
  }


  /* ── CLOSE MODAL — X BUTTON ──────────────────────────────  */
  var closeBtn = document.getElementById('cart-modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeCartModal);
  }


  /* ── CLOSE MODAL — BACKDROP CLICK ────────────────────────  */
  var backdrop = document.getElementById('cart-modal-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', closeCartModal);
  }


  /* ── CLOSE MODAL — ESCAPE KEY ────────────────────────────  */
  document.addEventListener('keydown', function (e) {
    var modal = document.getElementById('cart-modal');
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeCartModal();
    }
  });


  /* ── CLEAR CART BUTTON ───────────────────────────────────
     Empties the cart array, removes key from sessionStorage,
     refreshes modal and badge.
     Required alert: "Cart cleared."
  ─────────────────────────────────────────────────────────── */
  var clearCartBtn = document.getElementById('clear-cart-btn');
  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', function () {

      /* Guard — nothing to clear if cart is already empty */
      if (cart.length === 0) {
        alert('Your cart is already empty.');
        return;
      }

      cart = [];

      /* ── Remove from sessionStorage ── */
      clearCartFromSession();

      updateCartCount();
      renderCartModal();

      /* Required alert */
      alert('Cart cleared.');
    });
  }


  /* ── PROCESS ORDER BUTTON ────────────────────────────────
     Fires the required alert, clears cart, removes from
     sessionStorage, closes modal.
     Required alert: "Thank you for your order."
  ─────────────────────────────────────────────────────────── */
  var processOrderBtn = document.getElementById('process-order-btn');
  if (processOrderBtn) {
    processOrderBtn.addEventListener('click', function () {

      /* Guard — cannot process an empty cart */
      if (cart.length === 0) {
        alert('You have nothing in the cart to be processed.');
        return;
      }

      /* Required alert */
      alert('Thank you for your order.');

      cart = [];

      /* ── Remove from sessionStorage ── */
      clearCartFromSession();

      updateCartCount();
      closeCartModal();
    });
  }


  /* ── INITIALISE ──────────────────────────────────────────
     1. Load any existing cart from sessionStorage
        (restores state if user navigated away mid-session)
     2. Update the badge count
  ─────────────────────────────────────────────────────────── */
  loadCartFromSession();
  updateCartCount();


})();
