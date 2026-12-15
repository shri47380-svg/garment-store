/* Supabase access for the public storefront and staff dashboard. */
(function () {
  'use strict';

  var config = window.AURELIA_CONFIG || {};
  var settingsPresent = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.supabaseUrl || '') &&
    typeof config.supabaseAnonKey === 'string' &&
    config.supabaseAnonKey.length > 20 &&
    config.supabaseAnonKey.indexOf('YOUR_') !== 0;
  var client = settingsPresent && window.supabase
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey)
    : null;

  function requireClient() {
    if (!client) {
      throw new Error(settingsPresent
        ? 'The Supabase client did not load. Check your internet connection and reload.'
        : 'Supabase is not configured. Add your project URL and anon key in js/config.js.');
    }
    return client;
  }

  function normalizeCategory(row) {
    var sample = getCategory(row.id);
    var imageUrl = /^https:\/\//i.test(row.image_url || '') ? row.image_url : '';
    return {
      id: row.id,
      name: row.name,
      tagline: row.tagline || '',
      description: row.description || '',
      image: imageUrl || (sample && sample.image) || PRODUCT_PHOTOS.men[0]
    };
  }

  function normalizeProduct(row) {
    var sample = getProduct(row.id);
    var category = getCategory(row.category_id);
    var imageUrls = Array.isArray(row.image_urls)
      ? row.image_urls.filter(function (image) { return typeof image === 'string' && /^https:\/\//i.test(image); })
      : [];
    var colors = Array.isArray(row.colors) ? row.colors.filter(function (color) {
      return color && typeof color.name === 'string' && /^#[0-9a-f]{6}$/i.test(color.hex || '');
    }) : [];
    var inventory = Array.isArray(row.inventory) ? row.inventory.filter(function (variant) {
      return variant && typeof variant.size === 'string' && typeof variant.color === 'string' &&
        Number.isInteger(Number(variant.quantity)) && Number(variant.quantity) >= 0;
    }).map(function (variant) {
      return { size: variant.size, color: variant.color, quantity: Number(variant.quantity) };
    }) : [];

    var images = imageUrls.slice();
    if (!images.length && sample) images = sample.images.slice();
    if (!images.length) {
      images = [category && category.image ? category.image : PRODUCT_PHOTOS.men[0]];
    }

    return {
      id: row.id,
      name: row.name,
      category: row.category_id,
      price: Number(row.price),
      mrp: Number(row.compare_at_price) || 0,
      tone: sample ? sample.tone : 0,
      badge: row.badge || '',
      featured: Boolean(row.featured),
      sort_order: Number(row.sort_order) || 0,
      sizes: Array.isArray(row.sizes) ? row.sizes : [],
      colors: colors,
      inventory: inventory,
      rating: null,
      reviews: 0,
      fabric: row.fabric || '',
      description: row.description || '',
      images: images,
      imageUrls: imageUrls,
      published: Boolean(row.published),
      isSample: Boolean(row.is_sample)
    };
  }

  function loadCategories() {
    return requireClient().from('categories')
      .select('id,name,tagline,description,image_url,sort_order')
      .order('sort_order')
      .then(function (result) {
        if (result.error) throw result.error;
        return result.data.map(normalizeCategory);
      });
  }

  function loadProducts(includeUnpublished) {
    var query = requireClient().from('products').select('*').order('sort_order').order('name');
    if (!includeUnpublished) query = query.eq('published', true);
    return query.then(function (result) {
      if (result.error) throw result.error;
      if (!includeUnpublished || !result.data.length) return result.data.map(normalizeProduct);
      var productIds = result.data.map(function (row) { return row.id; });
      return requireClient().from('product_inventory')
        .select('product_id,size,color,quantity')
        .in('product_id', productIds)
        .then(function (inventoryResult) {
          if (inventoryResult.error) throw inventoryResult.error;
          var inventoryByProduct = {};
          inventoryResult.data.forEach(function (variant) {
            if (!inventoryByProduct[variant.product_id]) inventoryByProduct[variant.product_id] = [];
            inventoryByProduct[variant.product_id].push({
              size: variant.size,
              color: variant.color,
              quantity: variant.quantity
            });
          });
          return result.data.map(function (row) {
            row.inventory = inventoryByProduct[row.id] || [];
            return normalizeProduct(row);
          });
        });
    });
  }

  function submitEnquiry(record) {
    var client = requireClient();
    var enquiry = {
      reference: record.ref,
      name: record.name,
      email: record.email,
      phone: record.phone || null,
      contact_method: record.contactMethod,
      product_id: record.productId,
      product_name: record.productName,
      category_id: record.category,
      size: record.size,
      colour: record.colour || null,
      quantity: record.quantity,
      message: record.message
    };

    return currentSession().then(function (session) {
      if (session) enquiry.customer_id = session.user.id;
      return client.from('enquiries').insert(enquiry);
    }).then(function (result) {
      if (result.error) throw result.error;
    });
  }

  function signUp(email, password) {
    return requireClient().auth.signUp({
      email: email,
      password: password,
      options: { emailRedirectTo: new URL('account.html', window.location.href).toString() }
    });
  }

  function signIn(email, password) {
    return requireClient().auth.signInWithPassword({ email: email, password: password });
  }

  function signOut() {
    return requireClient().auth.signOut();
  }

  function invokeFunction(name, body) {
    return requireClient().functions.invoke(name, { body: body })
      .then(function (result) {
        if (result.error) {
          if (result.error.context && typeof result.error.context.json === 'function') {
            return result.error.context.json().then(function (body) {
              throw new Error(body.error || result.error.message);
            }, function () {
              throw result.error;
            });
          }
          throw result.error;
        }
        if (!result.data || result.data.error) {
          throw new Error(result.data && result.data.error ? result.data.error : 'Could not send staff invitation.');
        }
        return result.data;
      });
  }

  function bootstrapAdmin(email, setupCode) {
    return invokeFunction('bootstrap-admin', { email: email, setupCode: setupCode });
  }

  function inviteStaff(email) {
    return invokeFunction('invite-staff', { email: email });
  }

  function updatePassword(password) {
    return requireClient().auth.updateUser({ password: password });
  }

  function currentSession() {
    return requireClient().auth.getSession().then(function (result) {
      if (result.error) throw result.error;
      return result.data.session;
    });
  }

  function isAdmin() {
    return currentSession().then(function (session) {
      if (!session) return false;
      return requireClient().from('user_roles')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle()
        .then(function (result) {
          if (result.error) throw result.error;
          return Boolean(result.data);
        });
    });
  }

  function loadEnquiries() {
    return requireClient().from('enquiries').select('*').order('created_at', { ascending: false })
      .then(function (result) {
        if (result.error) throw result.error;
        return result.data;
      });
  }

  function loadCustomers() {
    return requireClient().rpc('admin_customer_directory').then(function (result) {
      if (result.error) throw result.error;
      return result.data;
    });
  }

  function loadMyEnquiries() {
    return currentSession().then(function (session) {
      if (!session) throw new Error('Sign in to view your enquiries.');
      return requireClient().from('enquiries')
        .select('reference,product_name,status,created_at')
        .eq('customer_id', session.user.id)
        .order('created_at', { ascending: false })
        .then(function (result) {
          if (result.error) throw result.error;
          return result.data;
        });
    });
  }

  function updateEnquiryStatus(id, status) {
    return requireClient().from('enquiries').update({ status: status }).eq('id', id)
      .then(function (result) {
        if (result.error) throw result.error;
      });
  }

  function saveProduct(product) {
    var client = requireClient();
    return client.from('products').upsert({
      id: product.id,
      category_id: product.category,
      name: product.name,
      description: product.description,
      fabric: product.fabric,
      price: product.price,
      compare_at_price: product.mrp > product.price ? product.mrp : null,
      badge: product.badge || null,
      featured: product.featured,
      sizes: product.sizes,
      colors: product.colors,
      image_urls: product.imageUrls || product.images,
      published: product.published,
      is_sample: Boolean(product.isSample),
      sort_order: product.sort_order || 0
    }).then(function (result) {
      if (result.error) throw result.error;
      return client.rpc('admin_save_product_inventory', {
        p_product_id: product.id,
        p_variants: product.inventory
      });
    }).then(function (result) {
      if (result.error) throw result.error;
    });
  }

  function importSampleProducts() {
    var rows = PRODUCTS.map(function (product, index) {
      return {
        id: product.id,
        category_id: product.category,
        name: product.name,
        description: product.description,
        fabric: product.fabric,
        price: product.price,
        compare_at_price: product.mrp || null,
        badge: product.badge || null,
        featured: product.featured,
        sizes: product.sizes,
        colors: product.colors,
        image_urls: [],
        published: true,
        is_sample: true,
        sort_order: index
      };
    });
    return requireClient().from('products').upsert(rows).then(function (result) {
      if (result.error) throw result.error;
    });
  }

  window.AureliaData = {
    isConfigured: function () { return Boolean(client); },
    hasSettings: function () { return settingsPresent; },
    configurationMessage: function () {
      if (!settingsPresent) return 'Configure Supabase in js/config.js before using the admin dashboard.';
      if (!client) return 'The Supabase client did not load. Check your internet connection and reload.';
      return '';
    },
    clientAvailable: function () { return Boolean(client); },
    loadCategories: loadCategories,
    loadProducts: loadProducts,
    submitEnquiry: submitEnquiry,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    bootstrapAdmin: bootstrapAdmin,
    inviteStaff: inviteStaff,
    updatePassword: updatePassword,
    currentSession: currentSession,
    isAdmin: isAdmin,
    loadEnquiries: loadEnquiries,
    loadCustomers: loadCustomers,
    loadMyEnquiries: loadMyEnquiries,
    updateEnquiryStatus: updateEnquiryStatus,
    saveProduct: saveProduct,
    importSampleProducts: importSampleProducts
  };
})();
