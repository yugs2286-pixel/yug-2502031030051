/**
 * BookHaven - Ecommerce Bookstore
 * JavaScript functionality
 */

(function () {
  'use strict';

  // Cart state (persisted in localStorage)
  let cart = JSON.parse(localStorage.getItem('bookhaven-cart')) || [];

  // DOM elements
  const cartLink = document.querySelector('.cart-link');
  const booksGrid = document.querySelector('.books-grid');
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#main-nav');
  const toastContainer = document.getElementById('toast-container');

  /**
   * Update cart count badge in header
   */
  function updateCartCount() {
    if (!cartLink) return;
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    let badge = cartLink.querySelector('.cart-badge');

    if (total > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-badge';
        badge.setAttribute('aria-label', `${total} items in cart`);
        cartLink.appendChild(badge);
      }
      badge.textContent = total;
      badge.style.display = 'flex';
    } else if (badge) {
      badge.style.display = 'none';
    }
  }

  /**
   * Show toast notification
   */
  function showToast(message) {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('toast--visible'));

    setTimeout(() => {
      toast.classList.remove('toast--visible');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  /**
   * Add book to cart
   */
  function addToCart(bookCard) {
    const titleEl = bookCard.querySelector('.book-title');
    const priceEl = bookCard.querySelector('.book-price');
    const title = titleEl ? titleEl.textContent.trim() : 'Book';
    const price = priceEl ? priceEl.textContent.trim() : '$0';
    const existing = cart.find(item => item.title === title);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ title, price, quantity: 1 });
    }

    localStorage.setItem('bookhaven-cart', JSON.stringify(cart));
    updateCartCount();
    showToast(`"${title}" added to cart`);
  }

  /**
   * Handle Add to Cart button click
   */
  function handleAddToCart(e) {
    const btn = e.target.closest('.btn-primary');
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    const bookCard = btn.closest('.book-card');
    if (bookCard) {
      addToCart(bookCard);
    }
  }

  /**
   * Toggle mobile navigation
   */
  function toggleNav() {
    const isOpen = nav.classList.contains('is-open');
    nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', !isOpen);
    navToggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
    document.body.style.overflow = isOpen ? '' : 'hidden';
  }

  /**
   * Close mobile nav
   */
  function closeNav() {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  }

  /**
   * Handle nav toggle click
   */
  function handleNavToggle(e) {
    e.preventDefault();
    toggleNav();
  }

  /**
   * Handle clicks outside nav to close
   */
  function handleClickOutside(e) {
    if (nav.classList.contains('is-open') && 
        !nav.contains(e.target) && 
        !navToggle.contains(e.target)) {
      closeNav();
    }
  }

  /**
   * Handle escape key to close nav
   */
  function handleKeydown(e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeNav();
    }
  }

  /**
   * Handle window resize - close nav and reset body overflow on desktop
   */
  function handleResize() {
    if (window.matchMedia('(min-width: 768px)').matches) {
      closeNav();
    }
  }

  /**
   * Initialize app
   */
  function init() {
    updateCartCount();

    // Add to cart
    if (booksGrid) {
      booksGrid.addEventListener('click', handleAddToCart);
    }

    // Mobile nav
    if (navToggle && nav) {
      navToggle.addEventListener('click', handleNavToggle);
      document.addEventListener('click', handleClickOutside);
      document.addEventListener('keydown', handleKeydown);
      window.addEventListener('resize', handleResize);

      // Close nav when clicking a nav link (for mobile)
      nav.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          if (window.innerWidth < 768) {
            closeNav();
          }
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
