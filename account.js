import './store.js';

var accountData = null;

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function formatPeso(amount) {
  return '₱' + Math.round(Number(amount) || 0).toLocaleString('en-PH');
}

function showAcctStatus(msg, isError) {
  var box = document.getElementById('acctStatus');
  box.hidden = false;
  box.textContent = msg;
  box.className = isError ? 'status-box err' : 'status-box ok';
}

function splitOrderItemNames(itemsText) {
  if (!itemsText) return [];
  var parts = itemsText.split(';');
  var names = [];
  for (var i = 0; i < parts.length; i++) {
    var clean = parts[i].trim().replace(/\s+x\s*\d+$/i, '').trim();
    if (clean) names.push(clean);
  }
  return names;
}

function findMyReviewForProduct(productName) {
  if (!accountData || !accountData.reviews) return null;
  var target = productName.toLowerCase();
  for (var i = accountData.reviews.length - 1; i >= 0; i--) {
    var r = accountData.reviews[i];
    if (r.productName.toLowerCase() === target) return r;
  }
  return null;
}

function buildInlineReviewWidget(productName) {
  var wrap = makeEl('div', 'acct-review-widget');
  var existing = findMyReviewForProduct(productName);

  var topRow = makeEl('div', 'acct-review-top');
  topRow.appendChild(makeEl('strong', '', productName));

  var btn = makeEl('button', 'btn', existing ? '★ ' + existing.rating + '/5 · Edit Review' : '★ Rate & Comment');
  btn.type = 'button';
  topRow.appendChild(btn);
  wrap.appendChild(topRow);

  if (existing && existing.comment) {
    wrap.appendChild(makeEl('p', 'muted acct-review-quote', '"' + existing.comment + '"'));
  }

  var form = makeEl('form', 'acct-review-form');
  form.hidden = true;

  var selectedRating = existing ? existing.rating : 5;
  var starRow = makeEl('div', 'star-picker');
  starRow.setAttribute('aria-label', 'Star rating for ' + productName);

  var starButtons = [];
  function paintStars(val) {
    selectedRating = val;
    for (var s = 0; s < starButtons.length; s++) {
      if (s + 1 <= val) starButtons[s].classList.add('on');
      else starButtons[s].classList.remove('on');
    }
  }

  for (var n = 1; n <= 5; n++) {
    (function (val) {
      var sb = makeEl('button', 'star-btn', '★');
      sb.type = 'button';
      sb.setAttribute('aria-label', val + ' stars');
      sb.onclick = function () { paintStars(val); };
      starButtons.push(sb);
      starRow.appendChild(sb);
    })(n);
  }
  paintStars(selectedRating);
  form.appendChild(starRow);

  var commentInput = document.createElement('input');
  commentInput.type = 'text';
  commentInput.placeholder = 'Write your comment about ' + productName + '...';
  commentInput.value = existing ? existing.comment : '';
  commentInput.required = true;
  form.appendChild(commentInput);

  var submitBtn = makeEl('button', 'btn green', existing ? 'Update Review' : 'Post Review');
  submitBtn.type = 'submit';
  form.appendChild(submitBtn);

  btn.onclick = function () {
    form.hidden = !form.hidden;
  };

  form.onsubmit = async function (e) {
    e.preventDefault();
    var text = commentInput.value.trim();
    if (!text) return;

    var data = await window.WAISStore.upsertReview({
      productName: productName,
      rating: selectedRating,
      comment: text
    });
    if (!data.ok) {
      showAcctStatus(data.error || 'Could not save review.', true);
      return;
    }
    showAcctStatus('Saved your ' + selectedRating + '-star review for ' + productName + '!', false);
    await loadAccountPage();
  };

  wrap.appendChild(form);
  return wrap;
}

function renderPurchaseHistory(orders) {
  var listEl = document.getElementById('purchaseHistoryList');
  var emptyEl = document.getElementById('purchaseHistoryEmpty');
  listEl.textContent = '';

  if (!orders || orders.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  for (var i = 0; i < orders.length; i++) {
    var ord = orders[i];
    var card = makeEl('article', 'acct-order-card');

    var head = makeEl('div', 'acct-order-head');
    head.appendChild(makeEl('strong', '', ord.orderId + ' · ' + (ord.date || 'Recent')));
    head.appendChild(makeEl('span', 'badge', ord.status));
    card.appendChild(head);

    var meta = makeEl('p', 'muted acct-order-meta',
      'Payment: ' + ord.method + (ord.refNo ? ' (Ref: ' + ord.refNo + ')' : '') + ' · Total: ' + formatPeso(ord.total));
    card.appendChild(meta);

    var itemsWrap = makeEl('div', 'acct-order-items');
    var productNames = splitOrderItemNames(ord.items);
    if (productNames.length === 0) {
      itemsWrap.appendChild(makeEl('p', '', ord.items));
    } else {
      for (var p = 0; p < productNames.length; p++) {
        itemsWrap.appendChild(buildInlineReviewWidget(productNames[p]));
      }
    }
    card.appendChild(itemsWrap);
    listEl.appendChild(card);
  }
}

function renderSellHistory(sells) {
  var listEl = document.getElementById('sellHistoryList');
  var emptyEl = document.getElementById('sellHistoryEmpty');
  listEl.textContent = '';

  if (!sells || sells.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  for (var i = 0; i < sells.length; i++) {
    (function (item) {
      var li = document.createElement('li');
      var left = makeEl('div', 'seller-item-info');
      left.appendChild(makeEl('strong', '', item.name));
      left.appendChild(makeEl('span', 'muted', item.category + (item.date ? ' · ' + item.date : '')));

      var right = makeEl('span', 'list-right');
      right.appendChild(makeEl('b', '', formatPeso(item.price)));

      var remBtn = makeEl('button', 'btn', 'Remove');
      remBtn.type = 'button';
      remBtn.onclick = async function () {
        var data = await window.WAISStore.removeSellerItem(item.category, item.name, item.price);
        if (data.ok) {
          showAcctStatus('Removed "' + item.name + '" from store listings.', false);
          await loadAccountPage();
        } else {
          showAcctStatus(data.error || 'Could not remove listing.', true);
        }
      };
      right.appendChild(remBtn);

      li.appendChild(left);
      li.appendChild(right);
      listEl.appendChild(li);
    })(sells[i]);
  }
}

async function loadAccountPage() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  var locked = document.getElementById('acctLocked');
  var panel = document.getElementById('acctPanel');
  var signOutBtn = document.getElementById('acctSignOutBtn');
  var adminBtn = document.getElementById('acctAdminBtn');
  var headerTag = document.getElementById('acctHeaderTag');

  accountData = window.WAISStore ? window.WAISStore.getAccountData() : null;
  if (!accountData) {
    locked.hidden = false;
    panel.hidden = true;
    signOutBtn.hidden = true;
    adminBtn.hidden = true;
    headerTag.textContent = '';
    return;
  }

  var user = accountData.user;
  var isAdmin = user.role === 'admin';
  locked.hidden = true;
  panel.hidden = false;
  signOutBtn.hidden = false;
  adminBtn.hidden = !isAdmin;
  headerTag.textContent = isAdmin && user.id ? user.name + ' · ' + user.id : user.name;

  var idBadge = document.getElementById('acctIdBadge');
  var idWrap = document.getElementById('acctIdFieldWrap');
  idBadge.hidden = !isAdmin;
  if (idWrap) idWrap.hidden = !isAdmin;
  idBadge.textContent = isAdmin ? (user.id || 'USR') : '';
  document.getElementById('acctRoleBadge').textContent = user.role;
  document.getElementById('acctWelcome').textContent = user.name + "'s Account";
  document.getElementById('acctSubtitle').textContent = 'Signed in with Google as ' + user.email + ' · Manage your profile, purchases, and items for sale.';

  document.getElementById('acctIdInput').value = isAdmin ? (user.id || '') : '';
  document.getElementById('acctNameInput').value = user.name || '';
  document.getElementById('acctEmailInput').value = user.email || '';

  document.getElementById('statOrdersCount').textContent = String((accountData.orders || []).length);
  document.getElementById('statSellsCount').textContent = String((accountData.sells || []).length);
  document.getElementById('statReviewsCount').textContent = String((accountData.reviews || []).length);

  renderPurchaseHistory(accountData.orders || []);
  renderSellHistory(accountData.sells || []);
}

document.getElementById('acctEditForm').onsubmit = async function (e) {
  e.preventDefault();
  var name = document.getElementById('acctNameInput').value.trim();

  var data = await window.WAISStore.updateAccount({
    name: name
  });
  if (!data.ok) {
    showAcctStatus(data.error || 'Could not update account.', true);
    return;
  }
  showAcctStatus('Display name updated and saved to Firestore!', false);
  await loadAccountPage();
};

document.getElementById('acctSignOutBtn').onclick = async function () {
  await window.WAISStore.logout();
  window.location.href = 'index.html';
};

loadAccountPage();
