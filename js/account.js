(function () {
  'use strict';

  var authCard = document.getElementById('accountAuthCard');
  if (!authCard) return;

  var dashboard = document.getElementById('accountDashboard');
  var form = document.getElementById('accountForm');
  var message = document.getElementById('accountMessage');
  var toggle = document.getElementById('accountModeToggle');
  var data = window.AureliaData;
  var signingUp = false;

  function setMessage(text, isError) {
    message.textContent = text || '';
    message.classList.toggle('is-error', Boolean(isError));
    message.classList.toggle('is-success', Boolean(text) && !isError);
  }

  function setMode(createAccount) {
    signingUp = createAccount;
    document.getElementById('accountFormTitle').textContent = createAccount ? 'Create your account' : 'Sign in';
    document.getElementById('accountFormIntro').textContent = createAccount
      ? 'Create an account to keep track of enquiries you send while signed in.'
      : 'Use your email and password to view your enquiry history.';
    document.getElementById('accountSubmit').textContent = createAccount ? 'Create account' : 'Sign in';
    document.getElementById('accountSwitchText').textContent = createAccount ? 'Already have an account?' : 'New to Aurelia?';
    toggle.textContent = createAccount ? 'Sign in instead' : 'Create an account';
    form.elements.password.autocomplete = createAccount ? 'new-password' : 'current-password';
    setMessage('', false);
  }

  function renderEnquiries(items) {
    var list = document.getElementById('customerEnquiries');
    list.textContent = '';
    if (!items.length) {
      var empty = document.createElement('p');
      empty.className = 'admin-empty';
      empty.textContent = 'No enquiries linked to this account yet. Enquiries sent while signed in will appear here.';
      list.appendChild(empty);
      return;
    }

    items.forEach(function (item) {
      var card = document.createElement('article');
      card.className = 'account-enquiry';

      var heading = document.createElement('h3');
      heading.textContent = item.product_name;
      var meta = document.createElement('p');
      var date = new Date(item.created_at);
      meta.textContent = item.reference + ' · ' +
        (isNaN(date.getTime()) ? '' : date.toLocaleDateString()) +
        ' · ' + item.status.replace('_', ' ');

      card.appendChild(heading);
      card.appendChild(meta);
      list.appendChild(card);
    });
  }

  function showDashboard(session) {
    authCard.hidden = true;
    dashboard.hidden = false;
    document.getElementById('accountIdentity').textContent = session.user.email || 'Customer';
    setMessage('', false);
    var list = document.getElementById('customerEnquiries');
    list.textContent = 'Loading your enquiries…';
    AureliaData.loadMyEnquiries().then(renderEnquiries).catch(function (error) {
      list.textContent = 'Your enquiries could not be loaded: ' + error.message;
    });
  }

  toggle.addEventListener('click', function () {
    setMode(!signingUp);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var submit = document.getElementById('accountSubmit');
    var email = form.elements.email.value.trim();
    var password = form.elements.password.value;
    submit.disabled = true;
    setMessage(signingUp ? 'Creating your account…' : 'Signing in…', false);

    var request = signingUp
      ? AureliaData.signUp(email, password)
      : AureliaData.signIn(email, password);

    request.then(function (result) {
      if (result.error) throw result.error;
      if (signingUp && !result.data.session) {
        setMessage('Check your email for a confirmation link, then return here to sign in.', false);
        return;
      }
      return AureliaData.currentSession().then(function (session) {
        if (!session) {
          setMessage('Your account was created. Sign in after completing any email confirmation.', false);
          return;
        }
        showDashboard(session);
      });
    }).catch(function (error) {
      setMessage('Account access failed: ' + error.message, true);
    }).then(function () {
      submit.disabled = false;
    });
  });

  document.getElementById('accountSignOut').addEventListener('click', function () {
    AureliaData.signOut().then(function (result) {
      if (result.error) throw result.error;
      dashboard.hidden = true;
      authCard.hidden = false;
      form.reset();
      setMode(false);
    }).catch(function (error) {
      setMessage('Sign out failed: ' + error.message, true);
    });
  });

  if (!data || !data.isConfigured()) {
    form.querySelector('button[type="submit"]').disabled = true;
    setMessage(data ? data.configurationMessage() : 'Account access is unavailable.', true);
    return;
  }

  setMode(false);
  AureliaData.currentSession().then(function (session) {
    if (session) showDashboard(session);
  }).catch(function (error) {
    setMessage('Could not check your account session: ' + error.message, true);
  });
})();
