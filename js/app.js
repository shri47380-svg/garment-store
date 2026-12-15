/* =========================================================
   Aurelia Garments — shared layout & page renderers
   Depends on: js/products.js
   ========================================================= */
(function () {
  'use strict';

  var page = document.body.getAttribute('data-page') || 'home';
  var params = new URLSearchParams(window.location.search);

  /* ---------------- Helpers ---------------- */

  function badgeClass(badge) {
    if (badge === 'New') return 'badge--new';
    if (badge === 'Limited') return 'badge--limited';
    return 'badge--best';
  }

  function categoryContext() {
    if (page === 'products') return params.get('category');
    if (page === 'product') {
      var product = getProduct(params.get('id'));
      return product ? product.category : null;
    }
    return null;
  }

  /* ---------------- Header & footer ---------------- */

  function renderHeader() {
    var mount = document.getElementById('site-header');
    if (!mount) return;

    var activeKey = page === 'products' || page === 'product' ? categoryContext() : page;
    var items = [
      { key: 'home', label: 'Home', href: 'index.html' },
      { key: 'men', label: 'Men', href: 'products.html?category=men' },
      { key: 'women', label: 'Women', href: 'products.html?category=women' },
      { key: 'kids', label: 'Kids', href: 'products.html?category=kids' },
      { key: 'ethnic', label: 'Ethnic', href: 'products.html?category=ethnic' },
      { key: 'enquiry', label: 'Enquiry', href: 'enquiry.html' },
      { key: 'account', label: 'Account', href: 'account.html' }
    ];

    var links = items.map(function (item) {
      var isActive = item.key === activeKey;
      return '<a href="' + item.href + '"' + (isActive ? ' class="is-active" aria-current="page"' : '') + ' data-nav-link>' + item.label + '</a>';
    }).join('');

    mount.innerHTML =
      '<header class="site-header">' +
        '<div class="container header__inner">' +
          '<a class="brand" href="index.html" aria-label="Aurelia Garments home">' +
            '<span class="brand__name">Aurelia</span>' +
            '<span class="brand__sub">Garments</span>' +
          '</a>' +
          '<nav class="nav" id="primaryNav" aria-label="Primary">' + links + '</nav>' +
          '<div class="header__actions">' +
            '<a class="btn btn--sm btn--primary header__cta" href="enquiry.html">Enquire</a>' +
            '<button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="primaryNav" aria-label="Toggle menu">' +
              '<span></span><span></span><span></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>';

    var toggle = document.getElementById('navToggle');
    var nav = document.getElementById('primaryNav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.classList.toggle('is-active', open);
        toggle.setAttribute('aria-expanded', String(open));
      });
      nav.addEventListener('click', function (event) {
        if (event.target.closest('a')) {
          nav.classList.remove('is-open');
          toggle.classList.remove('is-active');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function renderFooter() {
    var mount = document.getElementById('site-footer');
    if (!mount) return;

    mount.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer__grid">' +
            '<div class="footer__brand">' +
              '<a class="brand brand--footer" href="index.html">' +
                '<span class="brand__name">Aurelia</span>' +
                '<span class="brand__sub">Garments</span>' +
              '</a>' +
              '<p>Thoughtful clothing for everyday moments and special occasions.</p>' +
            '</div>' +
            '<div>' +
              '<h4>Shop</h4>' +
              '<ul>' +
                '<li><a href="products.html">All garments</a></li>' +
                '<li><a href="products.html?category=men">Men</a></li>' +
                '<li><a href="products.html?category=women">Women</a></li>' +
                '<li><a href="products.html?category=kids">Kids</a></li>' +
                '<li><a href="products.html?category=ethnic">Ethnic</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<h4>Help</h4>' +
              '<ul>' +
                '<li><a href="enquiry.html">Make an enquiry</a></li>' +
                '<li><a href="enquiry.html">Shipping &amp; returns</a></li>' +
                '<li><a href="enquiry.html">Size guide</a></li>' +
                '<li><a href="enquiry.html">Contact us</a></li>' +
                '<li><a href="account.html">Customer account</a></li>' +
                '<li><a href="admin.html">Staff sign in</a></li>' +
              '</ul>' +
            '</div>' +
            '<div class="footer__visit">' +
              '<h4>Contact</h4>' +
              '<p>Need help with a garment?</p>' +
              '<p><a href="enquiry.html">Send us an enquiry</a></p>' +
            '</div>' +
          '</div>' +
          '<div class="footer__bottom">' +
            '<span>© 2026 Aurelia Garments. All rights reserved.</span>' +
            '<span>Made for everyday moments</span>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  /* ---------------- Shared card renderers ---------------- */

  function categoryCard(cat) {
    var count = PRODUCTS.filter(function (p) { return p.category === cat.id; }).length;
    return '<a class="category-card" href="products.html?category=' + cat.id + '">' +
      '<img src="' + esc(cat.image) + '" alt="' + esc(cat.name) + ' collection" loading="lazy">' +
      '<span class="category-card__overlay"></span>' +
      '<div class="category-card__text">' +
        '<span>' + esc(cat.tagline) + '</span>' +
        '<h3>' + esc(cat.name) + '</h3>' +
        '<small>' + count + ' pieces &rarr;</small>' +
      '</div>' +
    '</a>';
  }

  function productCard(product) {
    var cat = getCategory(product.category);
    var badge = product.badge ? '<span class="badge ' + badgeClass(product.badge) + '">' + esc(product.badge) + '</span>' : '';
    var mrp = product.mrp && product.mrp > product.price ? '<s>' + money(product.mrp) + '</s>' : '';
    var swatches = product.colors.slice(0, 3).map(function (c) {
      return '<span class="swatch" style="background:' + esc(c.hex) + '" title="' + esc(c.name) + '"></span>';
    }).join('');
    var url = 'product.html?id=' + encodeURIComponent(product.id);

    return '<article class="product-card">' +
      '<a class="product-card__media" href="' + url + '">' +
        '<img src="' + esc(product.images[0]) + '" alt="' + esc(product.imageUrls && product.imageUrls.length ? product.name : 'Representative stock photo for ' + product.name) + '" loading="lazy">' +
        badge +
        '<span class="product-card__quick">View details</span>' +
      '</a>' +
      '<div class="product-card__body">' +
        '<p class="product-card__cat">' + esc(cat ? cat.name : '') + '</p>' +
        '<h3><a href="' + url + '">' + esc(product.name) + '</a></h3>' +
        '<div class="product-card__price">' + money(product.price) + mrp + '</div>' +
        '<div class="swatches" aria-hidden="true">' + swatches + '</div>' +
      '</div>' +
    '</article>';
  }

  /* ---------------- Home page ---------------- */

  function renderHome() {
    var hero = getProduct('women-wrap-dress') || PRODUCTS[0];
    var heroImage = document.getElementById('heroImage');
    var heroThumb = document.getElementById('heroThumb');
    var heroName = document.getElementById('heroCardName');
    var heroPrice = document.getElementById('heroCardPrice');

    if (hero && heroImage) {
      heroImage.src = hero.images[0];
      heroImage.alt = hero.name;
      if (heroThumb) { heroThumb.src = hero.images[2]; heroThumb.alt = ''; }
      if (heroName) heroName.textContent = hero.name;
      if (heroPrice) heroPrice.textContent = money(hero.price);
    }

    var categoryGrid = document.getElementById('categoryGrid');
    if (categoryGrid) {
      categoryGrid.innerHTML = CATEGORIES.map(categoryCard).join('');
    }
    var productCount = document.getElementById('productCount');
    var collectionCount = document.getElementById('collectionCount');
    if (productCount) productCount.textContent = String(PRODUCTS.length);
    if (collectionCount) collectionCount.textContent = String(CATEGORIES.length);

    var featuredGrid = document.getElementById('featuredGrid');
    if (featuredGrid) {
      var featured = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 8);
      featuredGrid.innerHTML = featured.map(productCard).join('');
    }
  }

  /* ---------------- Products listing page ---------------- */

  function renderProductsPage() {
    var grid = document.getElementById('productGrid');
    if (!grid) return;

    var categoryWrap = document.getElementById('categoryFilters');
    var priceInputs = document.querySelectorAll('input[name="price"]');
    var sortSelect = document.getElementById('sortSelect');
    var searchInput = document.getElementById('searchInput');
    var clearButton = document.getElementById('clearFilters');
    var resultsCount = document.getElementById('resultsCount');
    var titleEl = document.getElementById('listingTitle');
    var descEl = document.getElementById('listingDesc');
    var crumbEl = document.getElementById('crumbCurrent');

    var initialCategory = params.get('category');
    var state = {
      categories: new Set(),
      price: 'all',
      sort: 'featured',
      q: ''
    };
    if (initialCategory && getCategory(initialCategory)) state.categories.add(initialCategory);

    if (categoryWrap) {
      categoryWrap.innerHTML = CATEGORIES.map(function (cat) {
        var count = PRODUCTS.filter(function (p) { return p.category === cat.id; }).length;
        return '<label>' +
          '<input type="checkbox" value="' + cat.id + '"' + (state.categories.has(cat.id) ? ' checked' : '') + '>' +
          '<span class="filter-label">' + cat.name + '</span>' +
          '<span class="filter-count">' + count + '</span>' +
        '</label>';
      }).join('');
    }

    function syncUrl() {
      var next = new URLSearchParams(window.location.search);
      if (state.categories.size === 1) {
        next.set('category', Array.from(state.categories)[0]);
      } else {
        next.delete('category');
      }
      var qs = next.toString();
      try {
        window.history.replaceState(null, '', 'products.html' + (qs ? '?' + qs : ''));
      } catch (error) {
        /* Some browsers block history updates on file:// URLs — filtering still works. */
      }
    }

    function getFiltered() {
      var list = PRODUCTS.slice();

      if (state.categories.size) {
        list = list.filter(function (p) { return state.categories.has(p.category); });
      }

      if (state.price === 'under1500') {
        list = list.filter(function (p) { return p.price < 1500; });
      } else if (state.price === '1500-3500') {
        list = list.filter(function (p) { return p.price >= 1500 && p.price <= 3500; });
      } else if (state.price === 'over3500') {
        list = list.filter(function (p) { return p.price > 3500; });
      }

      if (state.q) {
        var q = state.q.toLowerCase();
        list = list.filter(function (p) {
          var cat = getCategory(p.category);
          var haystack = (p.name + ' ' + p.description + ' ' + p.fabric + ' ' + (cat ? cat.name : '')).toLowerCase();
          return haystack.indexOf(q) !== -1;
        });
      }

      if (state.sort === 'price-asc') {
        list.sort(function (a, b) { return a.price - b.price; });
      } else if (state.sort === 'price-desc') {
        list.sort(function (a, b) { return b.price - a.price; });
      } else if (state.sort === 'name') {
        list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      } else {
        list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
      }

      return list;
    }

    function updateHeading() {
      var name = 'The collection';
      var desc = 'Browse every piece in the Aurelia wardrobe — filter by category, price or search for something specific.';
      var crumb = 'All garments';

      if (state.categories.size === 1) {
        var cat = getCategory(Array.from(state.categories)[0]);
        if (cat) {
          name = cat.name + '’s collection';
          desc = cat.description;
          crumb = cat.name;
        }
      } else if (state.categories.size > 1) {
        name = 'Selected collections';
        desc = 'Showing pieces from ' + Array.from(state.categories).map(function (id) {
          var c = getCategory(id);
          return c ? c.name : id;
        }).join(', ') + '.';
        crumb = 'Filtered';
      }

      if (titleEl) titleEl.textContent = name;
      if (descEl) descEl.textContent = desc;
      if (crumbEl) crumbEl.textContent = crumb;
      document.title = name + ' — Aurelia Garments';
    }

    function renderGrid() {
      var list = getFiltered();
      updateHeading();

      if (!list.length) {
        grid.innerHTML =
          '<div class="empty">' +
            '<h3>No pieces found</h3>' +
            '<p>Try a different category, price range or search term.</p>' +
            '<button class="btn btn--ghost btn--sm" type="button" id="emptyClear">Clear filters</button>' +
          '</div>';
        var emptyClear = document.getElementById('emptyClear');
        if (emptyClear) emptyClear.addEventListener('click', resetFilters);
      } else {
        grid.innerHTML = list.map(productCard).join('');
      }

      if (resultsCount) {
        resultsCount.innerHTML = 'Showing <strong>' + list.length + '</strong> of ' + PRODUCTS.length + ' garments';
      }
    }

    function resetFilters() {
      state.categories.clear();
      state.price = 'all';
      state.sort = 'featured';
      state.q = '';

      if (categoryWrap) {
        categoryWrap.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = false; });
      }
      priceInputs.forEach(function (radio) { radio.checked = radio.value === 'all'; });
      if (sortSelect) sortSelect.value = 'featured';
      if (searchInput) searchInput.value = '';

      syncUrl();
      renderGrid();
    }

    if (categoryWrap) {
      categoryWrap.addEventListener('change', function (event) {
        var checkbox = event.target.closest('input[type="checkbox"]');
        if (!checkbox) return;
        if (checkbox.checked) state.categories.add(checkbox.value);
        else state.categories.delete(checkbox.value);
        syncUrl();
        renderGrid();
      });
    }

    priceInputs.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (radio.checked) {
          state.price = radio.value;
          renderGrid();
        }
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        renderGrid();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.q = searchInput.value.trim();
        renderGrid();
      });
    }

    if (clearButton) clearButton.addEventListener('click', resetFilters);

    renderGrid();
  }

  /* ---------------- Product detail page ---------------- */

  function renderProductPage() {
    var mount = document.getElementById('productMain');
    if (!mount) return;

    var product = getProduct(params.get('id'));

    if (!product) {
      document.title = 'Product not found — Aurelia Garments';
      mount.innerHTML =
        '<div class="not-found">' +
          '<p class="eyebrow">404</p>' +
          '<h1>We couldn’t find that piece</h1>' +
          '<p>The garment you are looking for may have moved or sold out.</p>' +
          '<a class="btn btn--primary" href="products.html">Browse the collection</a>' +
        '</div>';
      return;
    }

    var cat = getCategory(product.category);
    var catName = cat ? cat.name : 'Collection';
    var selectedSize = product.sizes.indexOf(params.get('size')) !== -1 ? params.get('size') : product.sizes[0];
    var colourNames = product.colors.map(function (c) { return c.name; });
    var selectedColor = colourNames.indexOf(params.get('color')) !== -1 ? params.get('color') : colourNames[0];
    var initialQty = parseInt(params.get('qty'), 10);
    if (!initialQty || initialQty < 1) initialQty = 1;
    if (initialQty > 20) initialQty = 20;

    var discount = product.mrp && product.mrp > product.price
      ? Math.round((1 - product.price / product.mrp) * 100)
      : 0;

    var priceBlock = '<span class="now">' + money(product.price) + '</span>' +
      (product.mrp && product.mrp > product.price
        ? ' <s>' + money(product.mrp) + '</s><span class="off">Save ' + discount + '%</span>'
        : '');

    var thumbMarkup = product.images.map(function (src, index) {
      return '<button class="thumb' + (index === 0 ? ' is-active' : '') + '" type="button" data-src="' + esc(src) + '" aria-label="View image ' + (index + 1) + '">' +
        '<img src="' + esc(src) + '" alt="">' +
      '</button>';
    }).join('');

    var colourChips = product.colors.map(function (c) {
      return '<button class="chip color-chip' + (c.name === selectedColor ? ' is-active' : '') + '" type="button" data-color="' + esc(c.name) + '">' +
        '<span class="dot" style="background:' + esc(c.hex) + '"></span>' + esc(c.name) +
      '</button>';
    }).join('');

    var sizeChips = product.sizes.map(function (size) {
      return '<button class="chip' + (size === selectedSize ? ' is-active' : '') + '" type="button" data-size="' + esc(size) + '">' + esc(size) + '</button>';
    }).join('');

    var related = PRODUCTS.filter(function (p) {
      return p.category === product.category && p.id !== product.id;
    }).slice(0, 4);
    if (related.length < 4) {
      var extras = PRODUCTS.filter(function (p) {
        return p.id !== product.id && p.category !== product.category;
      });
      while (related.length < 4 && extras.length) {
        related.push(extras.shift());
      }
    }

    document.title = product.name + ' — Aurelia Garments';

    mount.innerHTML =
      '<nav class="breadcrumb" aria-label="Breadcrumb">' +
        '<a href="index.html">Home</a><span>/</span>' +
        '<a href="products.html?category=' + product.category + '">' + catName + '</a><span>/</span>' +
        '<span>' + esc(product.name) + '</span>' +
      '</nav>' +
      '<div class="product-detail">' +
        '<div class="gallery">' +
          '<div class="gallery__main"><img id="galleryMain" src="' + esc(product.images[0]) + '" alt="' + esc(product.imageUrls && product.imageUrls.length ? product.name : 'Representative stock photo for ' + product.name) + '"></div>' +
          '<div class="gallery__thumbs" role="group" aria-label="Product images">' + thumbMarkup + '</div>' +
        '</div>' +
        '<div class="info">' +
          '<p class="eyebrow">' + esc(catName) + ' · ' + esc(product.fabric) + '</p>' +
          '<h1>' + esc(product.name) + '</h1>' +
          '<div class="info__price">' + priceBlock + '</div>' +
          '<p class="info__desc">' + esc(product.description) + '</p>' +
          '<p class="photo-disclaimer">Representative stock photography; these images may not show the exact garment. Replace them with your own product photos before launch.</p>' +
          '<div class="option">' +
            '<div class="option__label"><span>Colour</span><span class="option__value" id="colorValue">' + esc(selectedColor) + '</span></div>' +
            '<div class="chips" id="colorChips">' + colourChips + '</div>' +
          '</div>' +
          '<div class="option">' +
            '<div class="option__label"><span>Size</span><span class="option__value" id="sizeValue">' + esc(selectedSize) + '</span></div>' +
            '<div class="chips" id="sizeChips">' + sizeChips + '</div>' +
          '</div>' +
          '<div class="qty-row">' +
            '<div class="qty" role="group" aria-label="Quantity">' +
              '<button type="button" data-qty="-1" aria-label="Decrease quantity">&minus;</button>' +
              '<input id="qtyInput" type="number" min="1" max="20" value="' + initialQty + '" aria-label="Quantity">' +
              '<button type="button" data-qty="1" aria-label="Increase quantity">+</button>' +
            '</div>' +
            '<span class="stock-note">Availability confirmed on enquiry</span>' +
          '</div>' +
          '<div class="info__actions">' +
            '<a class="btn btn--accent btn--lg" id="enquireBtn" href="enquiry.html?product=' + encodeURIComponent(product.id) + '">Enquire about this piece</a>' +
          '</div>' +
          '<div class="trust">' +
            '<div>' + iconTruck() + '<span>Shipping details on enquiry</span></div>' +
            '<div>' + iconReturn() + '<span>Returns information on enquiry</span></div>' +
            '<div>' + iconLeaf() + '<span>Fabric details shown above</span></div>' +
            '<div>' + iconChat() + '<span>Styling help on request</span></div>' +
          '</div>' +
          '<div class="details">' +
            '<details class="detail-item" open>' +
              '<summary>Fabric &amp; fit</summary>' +
              '<div class="detail-body">' + esc(product.fabric) + '. Contact us to confirm measurements and fit before ordering.</div>' +
            '</details>' +
            '<details class="detail-item">' +
              '<summary>Care</summary>' +
              '<div class="detail-body">Care instructions depend on the garment. Please contact us to confirm the recommended care.</div>' +
            '</details>' +
            '<details class="detail-item">' +
              '<summary>Shipping &amp; returns</summary>' +
              '<div class="detail-body">Please enquire to confirm availability, delivery estimates, shipping costs and return eligibility.</div>' +
            '</details>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (related.length
        ? '<section class="related">' +
            '<div class="section__head">' +
              '<div><p class="eyebrow">Keep browsing</p><h2>You may also like</h2></div>' +
              '<a class="link-arrow" href="products.html?category=' + product.category + '">View collection &rarr;</a>' +
            '</div>' +
            '<div class="product-grid">' + related.map(productCard).join('') + '</div>' +
          '</section>'
        : '');

    /* ---- gallery ---- */
    var mainImage = document.getElementById('galleryMain');
    var thumbs = mount.querySelectorAll('.thumb');
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        mainImage.src = thumb.getAttribute('data-src');
        thumbs.forEach(function (t) { t.classList.remove('is-active'); });
        thumb.classList.add('is-active');
      });
    });

    /* ---- options & enquiry link ---- */
    var selection = { size: selectedSize, colour: selectedColor };
    var colourChipsWrap = document.getElementById('colorChips');
    var sizeChipsWrap = document.getElementById('sizeChips');
    var qtyInput = document.getElementById('qtyInput');
    var enquireBtn = document.getElementById('enquireBtn');

    function updateEnquireHref() {
      var qty = parseInt(qtyInput.value, 10) || 1;
      enquireBtn.setAttribute('href',
        'enquiry.html?product=' + encodeURIComponent(product.id) +
        '&size=' + encodeURIComponent(selection.size) +
        '&color=' + encodeURIComponent(selection.colour) +
        '&qty=' + qty);
    }

    colourChipsWrap.addEventListener('click', function (event) {
      var button = event.target.closest('[data-color]');
      if (!button) return;
      selection.colour = button.getAttribute('data-color');
      colourChipsWrap.querySelectorAll('[data-color]').forEach(function (b) {
        b.classList.toggle('is-active', b === button);
      });
      document.getElementById('colorValue').textContent = selection.colour;
      updateEnquireHref();
    });

    sizeChipsWrap.addEventListener('click', function (event) {
      var button = event.target.closest('[data-size]');
      if (!button) return;
      selection.size = button.getAttribute('data-size');
      sizeChipsWrap.querySelectorAll('[data-size]').forEach(function (b) {
        b.classList.toggle('is-active', b === button);
      });
      document.getElementById('sizeValue').textContent = selection.size;
      updateEnquireHref();
    });

    qtyInput.addEventListener('input', function () {
      var value = parseInt(qtyInput.value, 10);
      if (!value || value < 1) value = 1;
      if (value > 20) value = 20;
      updateEnquireHref();
    });

    qtyInput.addEventListener('change', function () {
      var value = parseInt(qtyInput.value, 10) || 1;
      value = Math.max(1, Math.min(20, value));
      qtyInput.value = value;
      updateEnquireHref();
    });

    mount.querySelector('.qty').addEventListener('click', function (event) {
      var button = event.target.closest('[data-qty]');
      if (!button) return;
      var value = parseInt(qtyInput.value, 10) || 1;
      value += parseInt(button.getAttribute('data-qty'), 10);
      if (value < 1) value = 1;
      if (value > 20) value = 20;
      qtyInput.value = value;
      updateEnquireHref();
    });

    updateEnquireHref();
  }

  /* ---------------- Inline trust icons ---------------- */
  function iconTruck() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/></svg>';
  }
  function iconReturn() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5 4 9l4 4"/></svg>';
  }
  function iconLeaf() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-7 5-12 14-13 1 9-4 14-11 14H5z"/><path d="M5 19c2-4 5-7 9-9"/></svg>';
  }
  function iconChat() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>';
  }

  /* ---------------- Boot ---------------- */
  function renderCurrentPage() {
    if (page === 'home') renderHome();
    if (page === 'products') renderProductsPage();
    if (page === 'product') renderProductPage();
  }

  function addNotice(text, isError) {
    var notice = document.createElement('div');
    notice.className = 'container site-notice' + (isError ? ' site-notice--error' : '');
    notice.setAttribute('role', isError ? 'alert' : 'status');
    notice.textContent = text;
    var header = document.getElementById('site-header');
    if (header && header.parentNode) header.parentNode.insertBefore(notice, header.nextSibling);
    return notice;
  }

  renderHeader();
  renderFooter();

  if (page === 'admin' || page === 'account') {
    window.AureliaCatalogReady = Promise.resolve(true);
  } else if (window.AureliaData && AureliaData.hasSettings()) {
    if (!AureliaData.isConfigured()) {
      addNotice(AureliaData.configurationMessage(), true);
      window.AureliaCatalogReady = Promise.resolve(false);
    } else {
      var loadingNotice = addNotice('Loading the live catalogue…', false);
      window.AureliaCatalogReady = Promise.all([
        AureliaData.loadCategories(),
        AureliaData.loadProducts(false)
      ]).then(function (results) {
        CATEGORIES = results[0];
        PRODUCTS = results[1];
        loadingNotice.remove();
        if (PRODUCTS.some(function (product) { return product.isSample; })) {
          addNotice('Sample products are published. Replace their details and stock photography with verified catalogue content before launch.', false);
        }
        renderCurrentPage();
        return true;
      }).catch(function (error) {
        loadingNotice.classList.add('site-notice--error');
        loadingNotice.setAttribute('role', 'alert');
        loadingNotice.textContent = 'The catalogue could not be loaded: ' + error.message;
        return false;
      });
    }
  } else {
    addNotice('Preview mode: this is sample catalogue data. Configure Supabase to enable live products and enquiry submissions.', false);
    window.AureliaCatalogReady = Promise.resolve().then(function () {
      renderCurrentPage();
      return true;
    });
  }
})();
