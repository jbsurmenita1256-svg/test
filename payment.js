import './store.js';

var qrGridBase = [
  [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1,0,0,1,0,1,0,0,1,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,0,1,0,1,1,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,1,0,1,1,0,0,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,1,0,0,0,1,0,1,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
  [0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,0,0],
  [1,0,1,1,0,1,1,1,0,1,1,0,1,1,0,1,0,1,1,0,1],
  [0,1,0,1,1,0,0,1,1,0,0,1,0,1,1,0,1,0,0,1,0],
  [1,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1,1,0,1],
  [0,1,0,1,0,0,0,1,0,1,0,0,1,1,0,0,1,0,1,1,0],
  [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,0,1,0,0,1],
  [0,0,0,0,0,0,0,0,1,0,1,1,0,1,0,0,1,0,1,1,0],
  [1,1,1,1,1,1,1,0,0,1,0,0,1,0,1,1,0,1,0,0,1],
  [1,0,0,0,0,0,1,0,1,0,1,1,0,1,0,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,1,1,0,0,1,0,1,1,0,0,1,1,0],
  [1,0,1,1,1,0,1,0,0,1,1,1,0,1,0,0,1,1,0,0,1],
  [1,0,1,1,1,0,1,0,1,0,0,1,1,0,1,1,0,0,1,1,0],
  [1,0,0,0,0,0,1,0,0,1,1,0,0,1,0,0,1,0,1,0,1],
  [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,0,1,1,0,1,1]
];

var selectedMethod = 'GCash QR';
var checkoutData = null;
var checkoutReviewDrafts = [];

function formatPeso(amount) {
  return '₱' + Math.round(amount).toLocaleString('en-PH');
}

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function drawQrCode(methodName) {
  var canvas = document.getElementById('qrCanvas');
  var ctx = canvas.getContext('2d');
  var size = 9;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (methodName === 'GCash QR') ctx.fillStyle = '#0284c7';
  else if (methodName === 'Maya QR') ctx.fillStyle = '#059669';
  else ctx.fillStyle = '#071529';

  for (var row = 0; row < qrGridBase.length; row++) {
    for (var col = 0; col < qrGridBase[row].length; col++) {
      if (qrGridBase[row][col] === 1) {
        ctx.fillRect(col * size, row * size, size, size);
      }
    }
  }
}

function renderCheckoutReviewPickers(items) {
  var container = document.getElementById('payReviewsList');
  if (!container) return;
  container.textContent = '';
  checkoutReviewDrafts = [];

  for (var i = 0; i < items.length; i++) {
    (function (item) {
      var draft = { name: item.name, rating: 5, comment: '' };
      checkoutReviewDrafts.push(draft);

      var card = makeEl('div', 'pay-review-card');
      var top = makeEl('div', 'pay-review-top');
      top.appendChild(makeEl('strong', '', item.name));

      var starRow = makeEl('div', 'star-picker');
      starRow.setAttribute('aria-label', 'Rate ' + item.name);
      var starBtns = [];

      function paintStars(val) {
        draft.rating = val;
        for (var s = 0; s < starBtns.length; s++) {
          if (s + 1 <= val) starBtns[s].classList.add('on');
          else starBtns[s].classList.remove('on');
        }
      }

      for (var n = 1; n <= 5; n++) {
        (function (val) {
          var sb = makeEl('button', 'star-btn', '★');
          sb.type = 'button';
          sb.setAttribute('aria-label', val + ' stars');
          sb.onclick = function () { paintStars(val); };
          starBtns.push(sb);
          starRow.appendChild(sb);
        })(n);
      }
      paintStars(5);

      top.appendChild(starRow);
      card.appendChild(top);

      var input = document.createElement('input');
      input.type = 'text';
      input.className = 'pay-review-input';
      input.placeholder = 'Optional comment on ' + item.name + '...';
      input.oninput = function () {
        draft.comment = this.value;
      };
      card.appendChild(input);

      container.appendChild(card);
    })(items[i]);
  }
}

async function loadPaymentPage() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  var locked = document.getElementById('payLocked');
  var empty = document.getElementById('payEmpty');
  var panel = document.getElementById('payPanel');
  var accountEl = document.getElementById('payAccount');
  var user = window.WAISStore ? window.WAISStore.getSession() : null;

  if (!user) {
    locked.hidden = false;
    empty.hidden = true;
    panel.hidden = true;
    return;
  }

  var idPart = user.role === 'admin' && user.id ? ' · ' + user.id : '';
  accountEl.textContent = 'Paying as: ' + user.name + idPart;

  var rawCheckout = sessionStorage.getItem('wais_checkout');
  if (!rawCheckout) {
    locked.hidden = true;
    empty.hidden = false;
    panel.hidden = true;
    return;
  }

  checkoutData = JSON.parse(rawCheckout);
  if (!checkoutData.items || checkoutData.items.length === 0) {
    locked.hidden = true;
    empty.hidden = false;
    panel.hidden = true;
    return;
  }

  locked.hidden = true;
  empty.hidden = true;
  panel.hidden = false;

  var list = document.getElementById('payItemList');
  list.textContent = '';
  for (var i = 0; i < checkoutData.items.length; i++) {
    var item = checkoutData.items[i];
    var qty = item.qty || 1;
    var li = document.createElement('li');
    li.appendChild(makeEl('span', '', qty > 1 ? item.name + ' × ' + qty : item.name));
    li.appendChild(makeEl('b', '', formatPeso(item.price * qty)));
    list.appendChild(li);
  }

  document.getElementById('paySubtotal').textContent = formatPeso(checkoutData.subtotal);
  document.getElementById('payDiscount').textContent = Math.round((checkoutData.discountRate || 0) * 100) + '% off';
  var promoRow = document.getElementById('payPromoRow');
  if (promoRow && checkoutData.promoDiscount > 0) {
    promoRow.hidden = false;
    document.getElementById('payPromoAmount').textContent = '-' + formatPeso(checkoutData.promoDiscount) + (checkoutData.promoCode ? ' (' + checkoutData.promoCode + ')' : '');
  } else if (promoRow) {
    promoRow.hidden = true;
  }
  document.getElementById('payTotal').textContent = formatPeso(checkoutData.total);
  document.getElementById('qrAmountText').textContent = 'Amount: ' + formatPeso(checkoutData.total);

  renderCheckoutReviewPickers(checkoutData.items);
  drawQrCode(selectedMethod);
}

var methodRadios = document.querySelectorAll('input[name="qrMethod"]');
for (var i = 0; i < methodRadios.length; i++) {
  methodRadios[i].onchange = function () {
    selectedMethod = this.value;
    document.getElementById('qrMethodLabel').textContent = selectedMethod + ' · WAIS Computer & Gadgets';
    drawQrCode(selectedMethod);
  };
}

document.getElementById('payForm').onsubmit = async function (e) {
  e.preventDefault();
  if (!checkoutData || checkoutData.items.length === 0) return;

  var confirmBtn = document.getElementById('confirmPayBtn');
  confirmBtn.disabled = true;

  var refNo = document.getElementById('payRefInput').value.trim();
  var payloadItems = [];
  for (var i = 0; i < checkoutData.items.length; i++) {
    var item = checkoutData.items[i];
    var draft = checkoutReviewDrafts[i];
    payloadItems.push({
      name: item.name,
      price: item.price,
      qty: item.qty || 1,
      rating: draft ? draft.rating : 0,
      comment: draft ? draft.comment.trim() : ''
    });
  }

  var statusBox = document.getElementById('payStatus');
  var data = await window.WAISStore.createOrder({
    method: selectedMethod,
    refNo: refNo,
    total: checkoutData.total,
    items: payloadItems
  });
  if (!data.ok) {
    confirmBtn.disabled = false;
    statusBox.hidden = false;
    statusBox.className = 'status-box err';
    statusBox.textContent = data.error || 'Could not confirm order.';
    return;
  }

  sessionStorage.removeItem('wais_checkout');
  sessionStorage.removeItem('wais_cart');

  var orderLabel = data.order ? data.order.orderId : 'Confirmed';
  var revText = data.reviewsAdded > 0
    ? ' Saved ' + data.reviewsAdded + ' product review' + (data.reviewsAdded > 1 ? 's' : '') + '!'
    : '';
  statusBox.hidden = false;
  statusBox.className = 'status-box ok';
  statusBox.textContent = 'Payment confirmed for ' + orderLabel + ' via ' + selectedMethod + '!' + revText;

  document.getElementById('payForm').hidden = true;
  var reviewsWrap = document.getElementById('payReviewsWrap');
  if (reviewsWrap) reviewsWrap.hidden = true;
  document.getElementById('payDoneActions').hidden = false;
};

loadPaymentPage();
