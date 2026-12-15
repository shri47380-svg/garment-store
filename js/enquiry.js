/* =========================================================
   Aurelia Garments — enquiry form
   Depends on: js/products.js
   ========================================================= */
(function () {
  'use strict';

  var rootForm = document.getElementById('enquiryForm');
  if (!rootForm) return;
  var readyStatus = document.getElementById('enquiryFormStatus');
  var catalogReady = window.AureliaCatalogReady || Promise.resolve(true);

  catalogReady.then(function (loaded) {
    if (!loaded) {
      if (readyStatus) readyStatus.textContent = 'The catalogue is unavailable. Refresh the page and try again later.';
      var submitButton = rootForm.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      return;
    }
    initialize();
  }).catch(function (error) {
    if (readyStatus) readyStatus.textContent = 'The catalogue could not be loaded: ' + error.message;
    var submitButton = rootForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
  });

  function initialize() {
  var form = rootForm;

  var productSelect = document.getElementById('productSelect');
  var sizeSelect = document.getElementById('sizeSelect');
  var colorSelect = document.getElementById('colorSelect');
  var quantityInput = document.getElementById('quantity');
  var formCard = document.querySelector('.form-card');
  var success = document.getElementById('enquirySuccess');
  var successRef = document.getElementById('successRef');
  var successMeta = document.getElementById('successMeta');
  var newEnquiryBtn = document.getElementById('newEnquiry');
  var params = new URLSearchParams(window.location.search);

  var emptyImage = 'images/product-photos/men-shirt.jpg';

  /* ---------- Populate product dropdown ---------- */
  var groupedOptions = CATEGORIES.map(function (cat) {
    var options = PRODUCTS.filter(function (p) { return p.category === cat.id; }).map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + ' — ' + money(p.price) + '</option>';
    }).join('');
    return '<optgroup label="' + esc(cat.name) + '">' + options + '</optgroup>';
  }).join('');

  productSelect.innerHTML = '<option value="">Select a garment…</option>' + groupedOptions;

  /* ---------- Summary card ---------- */
  function updateSummary(product) {
    var sumImage = document.getElementById('sumImage');
    var sumName = document.getElementById('sumName');
    var sumCategory = document.getElementById('sumCategory');
    var sumPrice = document.getElementById('sumPrice');
    var sumFabric = document.getElementById('sumFabric');

    if (!product) {
      sumImage.src = emptyImage;
      sumImage.alt = 'No garment selected';
      sumName.textContent = 'No garment selected';
      sumCategory.textContent = 'Choose a piece to see it here';
      sumPrice.textContent = '—';
      sumFabric.textContent = '—';
      return;
    }

    var cat = getCategory(product.category);
    sumImage.src = product.images[0];
    sumImage.alt = product.name;
    sumName.textContent = product.name;
    sumCategory.textContent = (cat ? cat.name : '') + ' collection';
    sumPrice.textContent = money(product.price);
    sumFabric.textContent = product.fabric;
  }

  /* ---------- Fill size / colour for a product ---------- */
  function fillProduct(productId, preferredSize, preferredColor) {
    var product = getProduct(productId);

    if (!product) {
      sizeSelect.innerHTML = '<option value="">Select a product first</option>';
      colorSelect.innerHTML = '<option value="">Select a product first</option>';
      updateSummary(null);
      return;
    }

    sizeSelect.innerHTML = product.sizes.map(function (size) {
      return '<option value="' + esc(size) + '"' + (size === preferredSize ? ' selected' : '') + '>' + esc(size) + '</option>';
    }).join('');

    colorSelect.innerHTML = product.colors.map(function (c) {
      return '<option value="' + esc(c.name) + '"' + (c.name === preferredColor ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');

    if (preferredSize && product.sizes.indexOf(preferredSize) === -1) sizeSelect.selectedIndex = 0;
    if (preferredColor && !product.colors.some(function (c) { return c.name === preferredColor; })) colorSelect.selectedIndex = 0;

    updateSummary(product);
  }

  /* ---------- Validation ---------- */
  function wrapperFor(name) {
    var input = form.querySelector('[name="' + name + '"]');
    return input ? input.closest('.field') : null;
  }

  function setError(name, message) {
    var wrapper = wrapperFor(name);
    if (!wrapper) return;
    wrapper.classList.add('has-error');
    var error = wrapper.querySelector('.field__error');
    if (error) error.textContent = message;
  }

  function clearError(name) {
    var wrapper = wrapperFor(name);
    if (!wrapper) return;
    wrapper.classList.remove('has-error');
    var error = wrapper.querySelector('.field__error');
    if (error) error.textContent = '';
  }

  function clearAllErrors() {
    form.querySelectorAll('.field').forEach(function (field) {
      field.classList.remove('has-error');
      var error = field.querySelector('.field__error');
      if (error) error.textContent = '';
    });
  }

  function collectErrors() {
    var errors = {};
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var phone = form.elements.phone.value.trim();
    var productId = productSelect.value;
    var size = sizeSelect.value;
    var quantity = parseInt(quantityInput.value, 10);
    var message = form.elements.message.value.trim();

    if (name.length < 2) errors.name = 'Please enter your full name.';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address.';
    }

    if (phone) {
      var digits = phone.replace(/\D/g, '');
      if (!/^[0-9+\-\s()]{7,16}$/.test(phone) || digits.length < 7) {
        errors.phone = 'Enter a valid phone number (or leave it blank).';
      }
    }

    if (!productId || !getProduct(productId)) errors.product = 'Choose the garment you are enquiring about.';
    if (!size) errors.size = 'Choose a size.';

    if (isNaN(quantity) || quantity < 1 || quantity > 20) {
      errors.quantity = 'Quantity must be between 1 and 20.';
    }

    if (message.length < 10) errors.message = 'Tell us a little more (at least 10 characters).';

    return errors;
  }

  /* ---------- Success state ---------- */
  function showSuccess(record) {
    if (successRef) successRef.textContent = record.ref;
    if (successMeta) {
      successMeta.innerHTML = 'Saved for <strong>' + esc(record.productName) + '</strong> · Size ' + esc(record.size) +
        ' · ' + esc(record.colour || 'Default') + ' · Qty ' + record.quantity + '.';
    }

    form.hidden = true;
    success.hidden = false;
    if (formCard) formCard.classList.add('is-success');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ---------- Events ---------- */
  productSelect.addEventListener('change', function () {
    fillProduct(productSelect.value, '', '');
  });

  form.addEventListener('input', function (event) {
    if (event.target.name) clearError(event.target.name);
  });

  form.addEventListener('change', function (event) {
    if (event.target.name) clearError(event.target.name);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearAllErrors();

    var errors = collectErrors();
    var names = Object.keys(errors);

    if (names.length) {
      names.forEach(function (name) { setError(name, errors[name]); });
      var firstField = form.querySelector('.field.has-error input, .field.has-error select, .field.has-error textarea');
      if (firstField) firstField.focus();
      return;
    }

    if (!window.AureliaData || !AureliaData.isConfigured()) {
      if (readyStatus) readyStatus.textContent = 'Enquiry submission is not connected yet. Configure Supabase before accepting enquiries.';
      return;
    }

    var product = getProduct(productSelect.value);
    var quantity = parseInt(quantityInput.value, 10);

    var record = {
      ref: 'AUR-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      createdAt: new Date().toISOString(),
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      contactMethod: form.elements.contactMethod.value,
      productId: product.id,
      productName: product.name,
      category: product.category,
      size: sizeSelect.value,
      colour: colorSelect.value,
      quantity: quantity,
      message: form.elements.message.value.trim()
    };

    var submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    if (readyStatus) readyStatus.textContent = 'Sending your enquiry…';
    AureliaData.submitEnquiry(record).then(function () {
      if (readyStatus) readyStatus.textContent = '';
      showSuccess(record);
    }).catch(function (error) {
      if (readyStatus) readyStatus.textContent = 'Your enquiry could not be submitted: ' + error.message;
    }).then(function () {
      if (submitButton) submitButton.disabled = false;
    });
  });

  if (newEnquiryBtn) {
    newEnquiryBtn.addEventListener('click', function () {
      form.reset();
      clearAllErrors();
      if (readyStatus) readyStatus.textContent = '';
      productSelect.value = '';
      quantityInput.value = 1;
      fillProduct('', '', '');
      form.hidden = false;
      success.hidden = true;
      if (formCard) formCard.classList.remove('is-success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Initialise from URL ---------- */
  var initialProduct = getProduct(params.get('product'));
  if (initialProduct) {
    productSelect.value = initialProduct.id;
    fillProduct(initialProduct.id, params.get('size'), params.get('color'));
    var initialQty = parseInt(params.get('qty'), 10);
    if (!isNaN(initialQty) && initialQty >= 1 && initialQty <= 20) quantityInput.value = initialQty;
  } else {
    fillProduct('', '', '');
  }
  }
})();
