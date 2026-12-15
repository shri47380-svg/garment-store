(function () {
  'use strict';

  var loginCard = document.getElementById('adminLoginCard');
  if (!loginCard) return;

  var dashboard = document.getElementById('adminDashboard');
  var message = document.getElementById('adminMessage');
  var loginForm = document.getElementById('adminLoginForm');
  var adminBootstrapCard = document.getElementById('adminBootstrapCard');
  var adminBootstrapForm = document.getElementById('adminBootstrapForm');
  var staffInviteCard = document.getElementById('staffInviteCard');
  var staffInviteForm = document.getElementById('staffInviteForm');
  var staffInviteSendForm = document.getElementById('staffInviteSendForm');
  var productForm = document.getElementById('productForm');
  var editorCard = document.getElementById('productEditorCard');
  var productList = document.getElementById('adminProducts');
  var enquiryList = document.getElementById('adminEnquiries');
  var customerList = document.getElementById('adminCustomers');
  var inventoryFields = document.getElementById('variantInventory');
  var categories = [];
  var products = [];
  var editingInventory = [];
  var completingStaffInvite = new URLSearchParams(window.location.search).get('staff_invite') === '1';

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function setMessage(text, isError) {
    message.textContent = text || '';
    message.classList.toggle('is-error', Boolean(isError));
    message.classList.toggle('is-success', Boolean(text) && !isError);
  }

  function formatDate(value) {
    if (!value) return '';
    var date = new Date(value);
    return isNaN(date.getTime()) ? '' : date.toLocaleString();
  }

  function variantKey(size, color) {
    return JSON.stringify([size, color]);
  }

  function inventoryValues() {
    var values = {};
    inventoryFields.querySelectorAll('[data-stock-size]').forEach(function (input) {
      values[variantKey(input.getAttribute('data-stock-size'), input.getAttribute('data-stock-color'))] = input.value;
    });
    return values;
  }

  function renderInventoryFields() {
    var currentValues = inventoryValues();
    var sizes = productForm.elements.sizes.value.split(',').map(function (size) {
      return size.trim();
    }).filter(Boolean);
    var colors;
    try {
      colors = parseColors(productForm.elements.colors.value);
    } catch (error) {
      return;
    }

    if (!sizes.length || !colors.length) {
      inventoryFields.innerHTML = '<p class="admin-empty">Add sizes and colours to enter stock.</p>';
      return;
    }

    inventoryFields.innerHTML = sizes.map(function (size) {
      return colors.map(function (color) {
        var key = variantKey(size, color.name);
        var savedVariant = editingInventory.find(function (variant) {
          return variant.size === size && variant.color === color.name;
        });
        var quantity = Object.prototype.hasOwnProperty.call(currentValues, key)
          ? currentValues[key]
          : savedVariant ? savedVariant.quantity : 0;
        return '<label class="admin-variant-row">' +
          '<span>' + escapeHtml(size) + ' · ' + escapeHtml(color.name) + '</span>' +
          '<input type="number" min="0" max="2147483647" step="1" required value="' + escapeHtml(quantity) + '"' +
          ' data-stock-size="' + escapeHtml(size) + '" data-stock-color="' + escapeHtml(color.name) + '"' +
          ' aria-label="Stock for size ' + escapeHtml(size) + ', colour ' + escapeHtml(color.name) + '">' +
          '</label>';
      }).join('');
    }).join('');
  }

  function readInventory(sizes, colors) {
    var values = inventoryValues();
    var variants = [];
    sizes.forEach(function (size) {
      colors.forEach(function (color) {
        var value = Object.prototype.hasOwnProperty.call(values, variantKey(size, color.name))
          ? values[variantKey(size, color.name)]
          : '0';
        var quantity = Number(value);
        if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(quantity) ||
            quantity < 0 || quantity > 2147483647) {
          throw new Error('Stock quantities must be whole numbers greater than or equal to zero.');
        }
        variants.push({ size: size, color: color.name, quantity: quantity });
      });
    });
    return variants;
  }

  function openEditor(product) {
    inventoryFields.innerHTML = '';
    productForm.reset();
    editingInventory = product ? product.inventory || [] : [];
    productForm.elements.id.readOnly = Boolean(product);
    document.getElementById('productEditorTitle').textContent = product ? 'Edit product' : 'Add product';
    productForm.elements.category.innerHTML = categories.map(function (category) {
      return '<option value="' + escapeHtml(category.id) + '">' + escapeHtml(category.name) + '</option>';
    }).join('');

    if (product) {
      productForm.elements.id.value = product.id;
      productForm.elements.name.value = product.name;
      productForm.elements.category.value = product.category;
      productForm.elements.price.value = product.price;
      productForm.elements.mrp.value = product.mrp || '';
      productForm.elements.fabric.value = product.fabric;
      productForm.elements.description.value = product.description;
      productForm.elements.sizes.value = product.sizes.join(', ');
      productForm.elements.badge.value = product.badge;
      productForm.elements.colors.value = product.colors.map(function (color) {
        return color.name + ', ' + color.hex;
      }).join('\n');
      productForm.elements.images.value = (product.imageUrls || []).join('\n');
      productForm.elements.featured.checked = product.featured;
      productForm.elements.published.checked = product.published;
      productForm.elements.isSample.checked = product.isSample;
      productForm.elements.sort_order.value = product.sort_order || 0;
    } else {
      productForm.elements.category.selectedIndex = 0;
    }

    renderInventoryFields();
    editorCard.hidden = false;
    editorCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderProducts() {
    if (!products.length) {
      productList.innerHTML = '<p class="admin-empty">No products yet. Import the sample catalogue or add a product.</p>';
      return;
    }
    productList.innerHTML = products.map(function (product) {
      var category = categories.find(function (item) { return item.id === product.category; });
      var stockTotal = (product.inventory || []).reduce(function (total, variant) {
        return total + Number(variant.quantity);
      }, 0);
      return '<article class="admin-product-row">' +
        '<div><strong>' + escapeHtml(product.name) + '</strong>' +
        '<span>' + escapeHtml(category ? category.name : product.category) + ' · ₹' + Number(product.price).toLocaleString('en-IN') +
        ' · Stock: ' + stockTotal + ' · ' + (product.published ? 'Published' : 'Draft') +
        (product.isSample ? ' · Sample' : '') + '</span></div>' +
        '<div class="admin-actions">' +
        '<button class="btn btn--ghost btn--sm" type="button" data-edit-product="' + escapeHtml(product.id) + '">Edit</button>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-toggle-product="' + escapeHtml(product.id) + '">' +
        (product.published ? 'Unpublish' : 'Publish') + '</button>' +
        '</div></article>';
    }).join('');
  }

  function renderEnquiries(enquiries) {
    if (!enquiries.length) {
      enquiryList.innerHTML = '<p class="admin-empty">No enquiries received yet.</p>';
      return;
    }
    enquiryList.innerHTML = enquiries.map(function (item) {
      return '<article class="admin-enquiry">' +
        '<div class="admin-enquiry__head"><div><strong>' + escapeHtml(item.product_name) + '</strong>' +
        '<span>' + escapeHtml(item.reference) + ' · ' + escapeHtml(formatDate(item.created_at)) + '</span></div>' +
        '<label class="admin-status"><span class="sr-only">Enquiry status</span><select data-enquiry-status="' + escapeHtml(item.id) + '">' +
        ['new', 'in_progress', 'responded', 'closed'].map(function (status) {
          return '<option value="' + status + '"' + (item.status === status ? ' selected' : '') + '>' +
            status.replace('_', ' ') + '</option>';
        }).join('') + '</select></label></div>' +
        '<p><strong>' + escapeHtml(item.name) + '</strong> · <a href="mailto:' + encodeURIComponent(item.email) + '">' +
        escapeHtml(item.email) + '</a>' + (item.phone ? ' · ' + escapeHtml(item.phone) : '') + '</p>' +
        '<p>' + escapeHtml(item.size) + (item.colour ? ' · ' + escapeHtml(item.colour) : '') +
        ' · Qty ' + escapeHtml(item.quantity) + ' · Preferred: ' + escapeHtml(item.contact_method) + '</p>' +
        '<p class="admin-enquiry__message">' + escapeHtml(item.message) + '</p></article>';
    }).join('');
  }

  function renderCustomers(customers) {
    if (!customers.length) {
      customerList.innerHTML = '<p class="admin-empty">No registered accounts found.</p>';
      return;
    }
    customerList.innerHTML = customers.map(function (customer) {
      var email = customer.email || 'No email address';
      return '<article class="admin-customer-row">' +
        '<div><strong>' + escapeHtml(email) + '</strong>' +
        '<span>Joined ' + escapeHtml(formatDate(customer.created_at) || 'Unknown') +
        ' · Last sign-in ' + escapeHtml(formatDate(customer.last_sign_in_at) || 'Never') + '</span></div>' +
        (customer.email ? '<a href="mailto:' + encodeURIComponent(customer.email) + '">Email</a>' : '') +
        '</article>';
    }).join('');
  }

  function refreshProducts() {
    return AureliaData.loadProducts(true).then(function (items) {
      products = items;
      renderProducts();
    });
  }

  function refreshEnquiries() {
    return AureliaData.loadEnquiries().then(renderEnquiries);
  }

  function refreshCustomers() {
    return AureliaData.loadCustomers().then(renderCustomers);
  }

  function parseColors(value) {
    return value.split(/\r?\n/).map(function (line) {
      var parts = line.split(',');
      if (parts.length < 2) throw new Error('Enter each colour as Name, #hex.');
      var name = parts[0].trim();
      var hex = parts[1].trim();
      if (!name || !/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Each colour needs a name and a valid six-digit hex colour.');
      return { name: name, hex: hex };
    }).filter(function (color) { return color.name; });
  }

  function readProduct() {
    var form = productForm.elements;
    var price = Number(form.price.value);
    var mrp = form.mrp.value ? Number(form.mrp.value) : 0;
    var sizes = form.sizes.value.split(',').map(function (size) { return size.trim(); }).filter(Boolean);
    var images = form.images.value.split(/\r?\n/).map(function (image) { return image.trim(); }).filter(Boolean);
    var colors = parseColors(form.colors.value);
    var inventory = readInventory(sizes, colors);

    if (!Number.isInteger(price) || price < 0 || (mrp && (!Number.isInteger(mrp) || mrp < price))) {
      throw new Error('Enter a whole-number price; compare-at price must be greater than or equal to price.');
    }
    if (!sizes.length || !colors.length) throw new Error('Add at least one size and one colour.');
    images.forEach(function (image) {
      if (!/^https:\/\//i.test(image)) throw new Error('Product image URLs must use HTTPS.');
    });
    if (form.published.checked && !form.isSample.checked && !images.length) {
      throw new Error('Add at least one product image before publishing non-sample content.');
    }

    return {
      id: form.id.value.trim(),
      name: form.name.value.trim(),
      category: form.category.value,
      price: price,
      mrp: mrp,
      fabric: form.fabric.value.trim(),
      description: form.description.value.trim(),
      sizes: sizes,
      colors: colors,
      inventory: inventory,
      images: images,
      badge: form.badge.value,
      featured: form.featured.checked,
      published: form.published.checked,
      isSample: form.isSample.checked,
      sort_order: Number(form.sort_order.value) || 0
    };
  }

  function showDashboard(session) {
    return AureliaData.isAdmin().then(function (allowed) {
      if (!allowed) {
        return AureliaData.signOut().then(function () {
          throw new Error('This account is not authorized to use the admin dashboard.');
        });
      }

      loginCard.hidden = true;
      dashboard.hidden = false;
      document.getElementById('adminIdentity').textContent = session.user.email || 'Administrator';
      return Promise.all([AureliaData.loadCategories(), refreshProducts(), refreshEnquiries(), refreshCustomers()])
        .then(function (results) {
          categories = results[0];
          productForm.elements.category.innerHTML = categories.map(function (category) {
            return '<option value="' + escapeHtml(category.id) + '">' + escapeHtml(category.name) + '</option>';
          }).join('');
          renderProducts();
        });
    });
  }

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    setMessage('');
    var submit = loginForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    AureliaData.signIn(loginForm.elements.email.value.trim(), loginForm.elements.password.value)
      .then(function (result) {
        if (result.error) throw result.error;
        return showDashboard(result.data.session);
      })
      .then(function () { setMessage('Signed in successfully.'); })
      .catch(function (error) { setMessage(error.message || 'Sign-in failed.', true); })
      .then(function () { submit.disabled = false; });
  });

  document.getElementById('showAdminBootstrap').addEventListener('click', function () {
    loginCard.hidden = true;
    adminBootstrapCard.hidden = false;
    setMessage('');
  });

  document.getElementById('cancelAdminBootstrap').addEventListener('click', function () {
    adminBootstrapCard.hidden = true;
    loginCard.hidden = false;
    setMessage('');
  });

  adminBootstrapForm.addEventListener('submit', function (event) {
    event.preventDefault();
    setMessage('');
    var submit = adminBootstrapForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    AureliaData.bootstrapAdmin(
      adminBootstrapForm.elements.email.value.trim(),
      adminBootstrapForm.elements.setupCode.value
    ).then(function () {
      adminBootstrapForm.reset();
      setMessage('Setup invitation sent. Check your email to set a password.');
    }).catch(function (error) {
      setMessage(error.message || 'Could not set up the first administrator.', true);
    }).then(function () { submit.disabled = false; });
  });

  staffInviteSendForm.addEventListener('submit', function (event) {
    event.preventDefault();
    setMessage('');
    var submit = staffInviteSendForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    AureliaData.inviteStaff(staffInviteSendForm.elements.email.value.trim())
      .then(function () {
        staffInviteSendForm.reset();
        setMessage('Staff invitation sent.');
      })
      .catch(function (error) { setMessage(error.message || 'Could not send staff invitation.', true); })
      .then(function () { submit.disabled = false; });
  });

  staffInviteForm.addEventListener('submit', function (event) {
    event.preventDefault();
    setMessage('');
    var submit = staffInviteForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    AureliaData.updatePassword(staffInviteForm.elements.password.value)
      .then(function (result) {
        if (result.error) throw result.error;
        window.history.replaceState(null, '', window.location.pathname);
        staffInviteCard.hidden = true;
        completingStaffInvite = false;
        return AureliaData.currentSession().then(showDashboard);
      })
      .catch(function (error) { setMessage(error.message || 'Could not set your password.', true); })
      .then(function () { submit.disabled = false; });
  });

  document.getElementById('adminSignOut').addEventListener('click', function () {
    AureliaData.signOut().then(function (result) {
      if (result.error) throw result.error;
      dashboard.hidden = true;
      loginCard.hidden = false;
      setMessage('Signed out.');
    }).catch(function (error) { setMessage(error.message || 'Could not sign out.', true); });
  });

  document.getElementById('newProduct').addEventListener('click', function () {
    openEditor(null);
  });

  document.getElementById('cancelProduct').addEventListener('click', function () {
    editorCard.hidden = true;
  });
  document.getElementById('cancelProductBottom').addEventListener('click', function () {
    editorCard.hidden = true;
  });

  productForm.elements.sizes.addEventListener('input', renderInventoryFields);
  productForm.elements.colors.addEventListener('input', renderInventoryFields);

  productList.addEventListener('click', function (event) {
    var editButton = event.target.closest('[data-edit-product]');
    var toggleButton = event.target.closest('[data-toggle-product]');
    if (editButton) {
      var selected = products.find(function (product) { return product.id === editButton.getAttribute('data-edit-product'); });
      if (selected) openEditor(selected);
    }
    if (toggleButton) {
      var target = products.find(function (product) { return product.id === toggleButton.getAttribute('data-toggle-product'); });
      if (!target) return;
      target.published = !target.published;
      AureliaData.saveProduct(target).then(refreshProducts)
        .then(function () { setMessage('Product visibility updated.'); })
        .catch(function (error) {
          target.published = !target.published;
          renderProducts();
          setMessage(error.message || 'Could not update product.', true);
        });
    }
  });

  productForm.addEventListener('submit', function (event) {
    event.preventDefault();
    setMessage('');
    var saveButton = productForm.querySelector('button[type="submit"]');
    saveButton.disabled = true;
    var product;
    try {
      product = readProduct();
    } catch (error) {
      setMessage(error.message, true);
      saveButton.disabled = false;
      return;
    }

    AureliaData.saveProduct(product).then(refreshProducts)
      .then(function () {
        editorCard.hidden = true;
        setMessage('Product saved.');
      })
      .catch(function (error) { setMessage(error.message || 'Could not save product.', true); })
      .then(function () { saveButton.disabled = false; });
  });

  document.getElementById('importSamples').addEventListener('click', function () {
    if (!window.confirm('Import or refresh the 17 sample products? Existing products with matching IDs will be overwritten.')) return;
    setMessage('');
    AureliaData.importSampleProducts().then(refreshProducts)
      .then(function () { setMessage('Sample catalogue imported. Replace sample details and stock photos before launch.'); })
      .catch(function (error) { setMessage(error.message || 'Could not import sample products.', true); });
  });

  enquiryList.addEventListener('change', function (event) {
    var select = event.target.closest('[data-enquiry-status]');
    if (!select) return;
    select.disabled = true;
    AureliaData.updateEnquiryStatus(select.getAttribute('data-enquiry-status'), select.value)
      .then(function () { setMessage('Enquiry status updated.'); })
      .catch(function (error) { setMessage(error.message || 'Could not update enquiry.', true); })
      .then(function () { select.disabled = false; });
  });

  document.getElementById('refreshEnquiries').addEventListener('click', function () {
    refreshEnquiries().then(function () { setMessage('Enquiries refreshed.'); })
      .catch(function (error) { setMessage(error.message || 'Could not load enquiries.', true); });
  });

  document.getElementById('refreshCustomers').addEventListener('click', function () {
    refreshCustomers().then(function () { setMessage('Customer accounts refreshed.'); })
      .catch(function (error) { setMessage(error.message || 'Could not load customer accounts.', true); });
  });

  if (!AureliaData.isConfigured()) {
    loginForm.querySelector('button[type="submit"]').disabled = true;
    setMessage(AureliaData.configurationMessage() + ' Run database/schema.sql before signing in.', true);
    return;
  }

  if (completingStaffInvite) {
    loginCard.hidden = true;
    setMessage('Verifying your staff invitation…');
  }

  AureliaData.currentSession().then(function (session) {
    if (completingStaffInvite) {
      if (!session) throw new Error('This staff invitation is invalid or has expired. Ask an administrator to send another.');
      staffInviteCard.hidden = false;
      return;
    }
    if (session) return showDashboard(session);
  }).catch(function (error) {
    setMessage(error.message || 'Could not check the current session.', true);
  });
})();
