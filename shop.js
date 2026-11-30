import './store.js';

var categoryFiles = [
  { category: 'Laptop' },
  { category: 'Components' },
  { category: 'Accessories' },
  { category: 'Gaming Consoles' }
];

var discountNames = [
  'pink slim 14', 'macbook air 13" m2', 'asus tuf gaming a15',
  'wireless earbuds', 'smart watch s2', '1 tb nvme ssd', 'geforce rtx 4060 8 gb gpu',
  '65w usb-c charger', '75% wireless mechanical keyboard', '27" ips 165hz gaming monitor',
  'over-ear headphones', 'bluetooth speaker', 'wireless mouse',
  'playstation 5 digital', 'xbox series s', 'nintendo switch oled',
  'steam deck oled', 'asus rog ally z1 extreme'
];
var discountPercents = [15, 8, 10, 20, 10, 25, 10, 30, 15, 12, 15, 20, 10, 10, 15, 12, 8, 10];

var PROMO_CODES = {
  WAIS10: { type: 'percent', value: 0.10, label: '10% extra voucher applied' },
  CUTE5: { type: 'percent', value: 0.05, label: '5% extra voucher applied' },
  SAVE100: { type: 'flat', value: 100, label: '₱100 voucher applied' },
  FREESHIP: { type: 'flat', value: 100, label: '₱100 shipping discount applied' }
};

var products = [];
var reviewsList = [];
var favorites = [];
var cart = loadCartFromStorage();
var picked = [];

var currentCategory = 'all';
var searchText = '';
var sortBy = 'featured';
var saleOnly = false;
var cardDisplayMode = 'compact';
var discountRate = 0;
var activePromoCode = '';
var detailProductId = '';
var detailDraftRating = 5;
var detailActiveTab = 'specs';
var detailStickyQty = 1;
var activeShopQuickId = '';
var toastTimer = null;

var shopCompareState = {
  count: 3,
  focus: 'all',
  slotIds: []
};

var SHOP_SPECS_MAP = {
  'wireless earbuds': { battery: '24 hrs (with case)', connectivity: 'Bluetooth 5.3 · USB-C', weight: '45 g (with case)', warranty: '1-year WAIS replacement warranty' },
  'smart watch s2': { battery: 'Up to 7 days', connectivity: 'Bluetooth 5.2 · iOS/Android', weight: '38 g', warranty: '1-year hardware & strap check' },
  '65w usb-c charger': { battery: 'AC Wall Fast Charge (65W)', connectivity: 'USB-C Power Delivery 3.0', weight: '118 g', warranty: '1-year surge & port warranty' },
  '20000mah 65w pd power bank': { battery: '20,000mAh (65W PD Out)', connectivity: '2x USB-C PD · 1x USB-A', weight: '420 g', warranty: '1-year battery health guarantee' },
  'wireless mouse': { battery: 'Up to 12 months (AA)', connectivity: '2.4 GHz USB Receiver', weight: '78 g', warranty: '6-month click & sensor warranty' },
  'over-ear headphones': { battery: 'Up to 35 hrs wireless', connectivity: 'Bluetooth 5.2 · 3.5mm Aux', weight: '245 g', warranty: '1-year audio & hinge warranty' },
  'bluetooth speaker': { battery: 'Up to 12 hrs playback', connectivity: 'Bluetooth 5.1 · USB-C · Aux', weight: '520 g', warranty: '1-year driver & battery warranty' },
  '75% wireless mechanical keyboard': { battery: 'Up to 140 hrs (RGB off)', connectivity: '2.4 GHz · Bluetooth · USB-C', weight: '810 g', warranty: '1-year PCB & switch support' },
  'laptop sleeve 14"': { battery: 'N/A (Protective sleeve)', connectivity: 'Fits up to 14" laptops', weight: '210 g', warranty: '30-day zipper & seam check' },
  '27" ips 165hz gaming monitor': { battery: 'AC Powered (External)', connectivity: '2x HDMI 2.0 · DisplayPort 1.4', weight: '4.80 kg', warranty: '2-year panel & pixel warranty' },
  '1080p full hd streaming webcam': { battery: 'USB Bus Powered', connectivity: 'USB-A 2.0 Plug & Play', weight: '135 g', warranty: '1-year optical sensor warranty' },
  'aluminum foldable laptop stand': { battery: 'N/A (Passive stand)', connectivity: 'Supports 10"–17" devices', weight: '260 g', warranty: '1-year hinge durability warranty' },
  'pink slim 14': { battery: 'Up to 9 hrs', connectivity: 'Wi-Fi 6 · USB-C · HDMI', weight: '1.38 kg', warranty: '1-year WAIS laptop service' },
  'studio pro 16': { battery: 'Up to 11 hrs', connectivity: 'Wi-Fi 6E · Thunderbolt · HDMI', weight: '1.95 kg', warranty: '1-year pro creator coverage' },
  'macbook air 13" m2': { battery: 'Up to 18 hrs', connectivity: 'Wi-Fi 6 · 2x Thunderbolt USB-C', weight: '1.24 kg', warranty: '1-year official Apple warranty' },
  'asus tuf gaming a15': { battery: 'Up to 6.5 hrs (Office)', connectivity: 'Wi-Fi 6 · USB-C · RJ45 · HDMI 2.1', weight: '2.20 kg', warranty: '2-year local ASUS warranty' },
  'lenovo ideapad slim 3 15': { battery: 'Up to 8.5 hrs', connectivity: 'Wi-Fi 6 · USB-C · SD · HDMI', weight: '1.62 kg', warranty: '1-year student care warranty' },
  'asus vivobook 16 oled': { battery: 'Up to 9.5 hrs', connectivity: 'Wi-Fi 6E · USB-C · HDMI', weight: '1.88 kg', warranty: '1-year OLED & parts coverage' },
  'hp pavilion aero 13': { battery: 'Up to 10.5 hrs', connectivity: 'Wi-Fi 6 · USB-C PD · HDMI 2.1', weight: '0.97 kg', warranty: '1-year HP onsite warranty' },
  'nintendo switch oled': { battery: '4.5–9 hrs handheld', connectivity: 'Wi-Fi · Bluetooth · Dock LAN', weight: '420 g', warranty: '1-year console & dock warranty' },
  'nintendo switch lite': { battery: '3–7 hrs handheld', connectivity: 'Wi-Fi · Bluetooth · USB-C', weight: '275 g', warranty: '1-year handheld warranty' },
  'steam deck oled': { battery: '3–12 hrs handheld', connectivity: 'Wi-Fi 6E · Bluetooth 5.3 · USB-C', weight: '640 g', warranty: '1-year store service warranty' },
  'asus rog ally z1 extreme': { battery: '1.5–4 hrs handheld', connectivity: 'Wi-Fi 6E · BT 5.2 · USB-C', weight: '608 g', warranty: '1-year ROG care warranty' },
  'playstation 5 slim': { battery: 'AC Powered (Pad 12h)', connectivity: 'Wi-Fi 6 · HDMI 2.1 · USB-C', weight: '3.20 kg', warranty: '1-year Sony PH warranty' },
  'playstation 5 digital': { battery: 'AC Powered (Pad 12h)', connectivity: 'Wi-Fi 6 · HDMI 2.1 · USB-C', weight: '2.60 kg', warranty: '1-year Sony PH warranty' },
  'xbox series x': { battery: 'AC Powered', connectivity: 'Wi-Fi · HDMI 2.1 · Ethernet', weight: '4.45 kg', warranty: '1-year console service warranty' },
  'xbox series s': { battery: 'AC Powered', connectivity: 'Wi-Fi · HDMI 2.1 · USB 3.1', weight: '1.93 kg', warranty: '1-year console service warranty' },
  'dualsense wireless controller': { battery: '6–10 hrs rechargeable', connectivity: 'Bluetooth 5.1 · USB-C · 3.5mm', weight: '280 g', warranty: '6-month stick & trigger check' },
  'meta quest 3s 128gb vr': { battery: '2–2.5 hrs standalone', connectivity: 'Wi-Fi 6E · Bluetooth · USB-C', weight: '514 g', warranty: '1-year headset & lens warranty' },
  'retro handheld console': { battery: 'Up to 5 hrs', connectivity: 'USB-C · 3.5mm Audio', weight: '185 g', warranty: '3-month store replacement' },
  '1 tb nvme ssd': { battery: 'M.2 Slot Powered', connectivity: 'PCIe Gen3/4 M.2 NVMe', weight: '9 g', warranty: '3-year NAND warranty' },
  '16 gb ddr4 ram': { battery: 'System Powered', connectivity: '288-pin DDR4 3200MHz', weight: '42 g', warranty: 'Limited lifetime RAM warranty' },
  'geforce rtx 4060 8 gb gpu': { battery: '115W TDP (8-pin PCIe)', connectivity: 'PCIe 4.0 · 3x DP · HDMI', weight: '640 g', warranty: '2-year GPU fan & board warranty' },
  'amd ryzen 5 5600x cpu': { battery: '65W TDP', connectivity: 'AM4 Socket · PCIe 4.0', weight: '45 g', warranty: '3-year processor warranty' },
  'b550m pro wifi motherboard': { battery: 'ATX Powered', connectivity: 'Wi-Fi 6 · BT 5.2 · 2.5G LAN', weight: '880 g', warranty: '2-year board warranty' },
  '650w 80+ bronze power supply': { battery: '650W Continuous Out', connectivity: '24-pin ATX · 8-pin PCIe', weight: '1.55 kg', warranty: '3-year PSU protection warranty' },
  '240mm argb liquid cooler': { battery: 'PWM + ARGB Powered', connectivity: '4-pin PWM · 3-pin ARGB', weight: '1.15 kg', warranty: '2-year leak-free warranty' }
};

function getShopProductSpecs(item) {
  if (!item) return { battery: 'Standard', connectivity: 'Standard', weight: 'Standard', warranty: '1-year WAIS store warranty' };
  var key = (item.name || '').trim().toLowerCase();
  if (SHOP_SPECS_MAP[key]) return SHOP_SPECS_MAP[key];
  if (key.indexOf('acer aspire') !== -1) {
    return { battery: 'Up to 8 hrs', connectivity: 'Wi-Fi 5 · USB-C · USB 3.2 · HDMI', weight: '1.70 kg', warranty: '1-year Acer PH warranty' };
  }
  if (item.category === 'Laptop') {
    return { battery: 'Up to 9 hrs', connectivity: 'Wi-Fi 6 · USB-C · HDMI', weight: '1.55 kg', warranty: '1-year WAIS laptop warranty' };
  }
  if (item.category === 'Gaming Consoles') {
    return { battery: 'Rechargeable / AC', connectivity: 'Wi-Fi · Bluetooth · HDMI/USB-C', weight: '550 g', warranty: '1-year console service warranty' };
  }
  if (item.category === 'Components') {
    return { battery: 'System / Wall Powered', connectivity: 'Standard PC / USB-C', weight: '180 g', warranty: '1-year component warranty' };
  }
  return { battery: 'Up to 18 hrs', connectivity: 'Bluetooth / USB-C', weight: '190 g', warranty: '1-year accessory warranty' };
}

var builderState = {
  cpu: '',
  mobo: '',
  ram: '',
  gpu: '',
  storage: '',
  psu: '',
  cooler: ''
};

var SHOP_SPIN_SLICES = [
  { code: 'WAIS10', label: '10% OFF', title: '10% Extra Voucher', color: '#bae6fd' },
  { code: 'CUTE5', label: '5% OFF', title: '5% Pastel Perk', color: '#fbcfe8' },
  { code: 'SAVE100', label: '₱100 OFF', title: '₱100 Instant Discount', color: '#c7d2fe' },
  { code: 'FREESHIP', label: '₱100 SHIP', title: '₱100 Shipping Off', color: '#bbf7d0' },
  { code: 'WAIS10', label: 'LUCKY 10%', title: '10% Lucky Voucher', color: '#fde68a' },
  { code: 'CUTE5', label: 'BONUS 5%', title: '5% Bonus Discount', color: '#ddd6fe' }
];
var shopSpinAngle = 0;
var shopSpinBusy = false;
var shopLastWon = null;

function loadCartFromStorage() {
  try {
    var raw = sessionStorage.getItem('wais_cart');
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    var clean = [];
    for (var i = 0; i < parsed.length; i++) {
      var entry = parsed[i];
      if (typeof entry === 'string') {
        clean.push({ id: entry, qty: 1 });
      } else if (entry && entry.id) {
        clean.push({ id: entry.id, qty: Math.max(1, Number(entry.qty) || 1) });
      }
    }
    return clean;
  } catch (err) {
    return [];
  }
}

function saveCartToStorage() {
  sessionStorage.setItem('wais_cart', JSON.stringify(cart));
}

function makeElement(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function showToast(message) {
  var toast = document.getElementById('shopToast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove('show');
    toast.hidden = true;
  }, 2400);
}

function hasItem(list, value) {
  for (var i = 0; i < list.length; i++) {
    if (list[i] === value) return true;
  }
  return false;
}

function toggleInArray(list, value) {
  var nextList = [];
  var found = false;
  for (var i = 0; i < list.length; i++) {
    if (list[i] === value) {
      found = true;
    } else {
      nextList.push(list[i]);
    }
  }
  if (!found) nextList.push(value);
  return nextList;
}

function getCartQty(id) {
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === id) return cart[i].qty;
  }
  return 0;
}

function getTotalCartCount() {
  var total = 0;
  for (var i = 0; i < cart.length; i++) {
    total += cart[i].qty;
  }
  return total;
}

function updateCartTopButton() {
  var total = getTotalCartCount();
  var topCart = document.getElementById('cartBtn');
  topCart.textContent = total > 0 ? '🛒 Cart (' + total + ')' : '🛒 Cart';
}

function findProductById(id) {
  for (var i = 0; i < products.length; i++) {
    if (products[i].id === id) return products[i];
  }
  return null;
}

function getEffectivePrice(item) {
  if (item.discount > 0) {
    return Math.round(item.price * (1 - item.discount / 100));
  }
  return item.price;
}

function formatPeso(amount) {
  return '₱' + Math.round(amount).toLocaleString('en-PH');
}

function getDiscount(name) {
  var lower = name.toLowerCase();
  for (var i = 0; i < discountNames.length; i++) {
    if (discountNames[i] === lower) return discountPercents[i];
  }
  return 0;
}

function isSafeImageSrc(src) {
  if (!src) return false;
  var lower = src.trim().toLowerCase();
  if (lower.indexOf('javascript:') === 0 || lower.indexOf('data:') === 0) return false;
  return true;
}

function parseTxtFile(text, defaultCategory) {
  var lines = text.split('\r').join('').split('\n');
  var list = [];
  var activeCategory = defaultCategory;
  var current = null;
  var mode = '';

  function saveCurrent() {
    if (current === null) return;
    if (current.alt === '') current.alt = 'Image not yet added';
    if (current.description === '') current.description = current.category + ' item.';
    if (current.pros.length === 0) current.pros.push('Available in ' + current.category);
    if (current.cons.length === 0) current.cons.push('Check details before ordering');
    list.push(current);
    current = null;
    mode = '';
  }

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (line === '' || line[0] === '#') continue;

    var lower = line.toLowerCase();

    if (lower.indexOf('categories:') === 0 || lower.indexOf('category:') === 0) {
      saveCurrent();
      activeCategory = line.split(':')[1].trim();
      if (activeCategory === '') activeCategory = defaultCategory;
      continue;
    }

    if (current !== null) {
      if (lower.indexOf('image:') === 0) {
        current.image = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('alt:') === 0) {
        current.alt = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('date:') === 0) {
        current.date = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('description:') === 0) {
        current.description = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('pros:') === 0) {
        mode = 'pros';
        continue;
      }
      if (lower.indexOf('cons:') === 0) {
        mode = 'cons';
        continue;
      }
      if ((mode === 'pros' || mode === 'cons') && line.indexOf('- ') === 0) {
        if (mode === 'pros') current.pros.push(line.slice(2).trim());
        if (mode === 'cons') current.cons.push(line.slice(2).trim());
        continue;
      }
    }

    var name = '';
    var priceText = '';

    if (line.indexOf('|') !== -1) {
      var parts = line.split('|');
      name = parts[0].trim();
      priceText = parts[1].trim();
    } else if (line.indexOf(' - ') !== -1) {
      var dashPos = line.lastIndexOf(' - ');
      name = line.slice(0, dashPos).trim();
      priceText = line.slice(dashPos + 3).trim();
    }

    if (name !== '' && priceText !== '') {
      var cleanPrice = priceText.split('₱').join('').split(',').join('').trim();
      var price = Number(cleanPrice);
      if (!isNaN(price)) {
        saveCurrent();
        current = {
          id: activeCategory + '-' + i,
          name: name,
          price: price,
          category: activeCategory,
          image: '',
          alt: '',
          date: '',
          description: '',
          pros: [],
          cons: [],
          discount: getDiscount(name)
        };
      }
    }
  }

  saveCurrent();
  return list;
}

function makeProductHoverPreview(specs) {
  var bar = makeElement('div', 'hover-preview-bar');
  bar.appendChild(makeElement('span', '', 'Battery: ' + specs.battery));
  bar.appendChild(makeElement('span', '', 'Link: ' + specs.connectivity));
  bar.appendChild(makeElement('span', '', 'Weight: ' + specs.weight));
  return bar;
}

function makeProductThumb(item) {
  var thumb = makeElement('div', 'thumb');
  var altText = item.alt || 'Image not yet added';
  var specs = getShopProductSpecs(item);

  if (isSafeImageSrc(item.image)) {
    var img = document.createElement('img');
    img.className = 'product-img';
    img.src = item.image;
    img.alt = altText;
    img.referrerPolicy = 'no-referrer';
    img.onerror = function () {
      this.remove();
      thumb.appendChild(makeElement('span', 'thumb-alt', altText));
    };
    thumb.appendChild(img);
  } else {
    thumb.appendChild(makeElement('span', 'thumb-alt', altText));
  }

  if (item.discount > 0) {
    thumb.appendChild(makeElement('span', 'sale-tag', '-' + item.discount + '%'));
  }
  thumb.appendChild(makeProductHoverPreview(specs));

  return thumb;
}

function getReviewsForProduct(productName) {
  var target = (productName || '').toLowerCase();
  var out = [];
  for (var i = 0; i < reviewsList.length; i++) {
    if (reviewsList[i].productName.toLowerCase() === target) {
      out.push(reviewsList[i]);
    }
  }
  return out;
}

function getAverageRating(list) {
  if (!list || list.length === 0) return 0;
  var sum = 0;
  for (var i = 0; i < list.length; i++) sum += Number(list[i].rating) || 0;
  return Math.round((sum / list.length) * 10) / 10;
}

async function loadReviews() {
  reviewsList = window.WAISStore ? window.WAISStore.getReviews() : [];
}

async function loadProducts() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  products = [];
  await loadReviews();
  for (var i = 0; i < categoryFiles.length; i++) {
    var entry = categoryFiles[i];
    var text = window.WAISStore ? window.WAISStore.getCategoryText(entry.category) : '';
    if (text) {
      var items = parseTxtFile(text, entry.category);
      for (var j = 0; j < items.length; j++) {
        products.push(items[j]);
      }
    }
  }
  initCompareDefaults();
  updateCartTopButton();
  syncCategoryUI();
  showDeals();
  showProducts();
  applySavedSpinPromo();
  showCart();
  renderPcBuilder();
  renderShopStickyBar();

  var targetItemName = urlParams.get('item');
  if (targetItemName) {
    var wantedLower = targetItemName.trim().toLowerCase();
    for (var m = 0; m < products.length; m++) {
      if (products[m].name.toLowerCase() === wantedLower) {
        openDetailModal(products[m].id);
        break;
      }
    }
  }
}

function syncCategoryUI() {
  var select = document.getElementById('categorySelect');
  if (select) select.value = currentCategory;

  var pills = document.querySelectorAll('[data-quick-cat]');
  for (var i = 0; i < pills.length; i++) {
    var pill = pills[i];
    if (pill.getAttribute('data-quick-cat') === currentCategory) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  }
}

function showView(viewName) {
  var views = document.getElementsByClassName('view');
  for (var i = 0; i < views.length; i++) {
    views[i].classList.remove('active');
  }
  var target = document.getElementById('view-' + viewName);
  if (target) target.classList.add('active');

  var links = document.querySelectorAll('.sidebar a');
  for (var j = 0; j < links.length; j++) {
    var link = links[j];
    var isSameView = link.getAttribute('data-view') === viewName;
    var linkCat = link.getAttribute('data-cat');
    var isSameCat = !linkCat || linkCat === currentCategory;
    if (isSameView && isSameCat) {
      link.classList.add('current');
    } else {
      link.classList.remove('current');
    }
  }
}

function makeDealThumb(item) {
  var thumb = makeElement('span', 'dthumb');
  var altText = item.alt || 'Image not yet added';
  if (isSafeImageSrc(item.image)) {
    var miniImg = document.createElement('img');
    miniImg.className = 'dthumb-img';
    miniImg.src = item.image;
    miniImg.alt = altText;
    miniImg.referrerPolicy = 'no-referrer';
    miniImg.onerror = function () {
      thumb.textContent = 'No img';
    };
    thumb.appendChild(miniImg);
  } else {
    thumb.textContent = 'No img';
  }
  return thumb;
}

function showDeals() {
  var track = document.getElementById('dealsTrack');
  track.textContent = '';

  for (var copy = 0; copy < 2; copy++) {
    for (var i = 0; i < products.length; i++) {
      (function (item) {
        if (item.discount <= 0) return;

        var salePrice = getEffectivePrice(item);
        var btn = makeElement('button', 'deal');
        btn.type = 'button';
        btn.onclick = function () {
          openDetailModal(item.id);
        };

        var thumb = makeDealThumb(item);
        var textWrap = makeElement('span', 'dtext');
        var title = makeElement('b', '', item.name);
        var prices = makeElement('span');
        prices.appendChild(makeElement('s', '', formatPeso(item.price) + ' '));
        prices.appendChild(makeElement('strong', '', formatPeso(salePrice)));
        textWrap.appendChild(title);
        textWrap.appendChild(prices);

        btn.appendChild(thumb);
        btn.appendChild(textWrap);
        btn.appendChild(makeElement('span', 'badge', '-' + item.discount + '%'));
        track.appendChild(btn);
      })(products[i]);
    }
  }
}

function makeShopCardSpecAccordion(item) {
  var specs = getShopProductSpecs(item);
  var startOpen = cardDisplayMode === 'expanded';
  var wrap = makeElement('div', 'spec-accordion');

  var btn = makeElement('button', 'spec-acc-btn');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', startOpen ? 'true' : 'false');
  btn.appendChild(makeElSpan('Quick Specs'));
  btn.appendChild(makeElement('span', 'spec-acc-chevron', '▾'));

  var panel = makeElement('div', 'spec-acc-panel');
  panel.hidden = !startOpen;

  var dl = makeElement('dl', 'mini-spec-list');
  var rows = [
    ['Battery', specs.battery],
    ['Connectivity', specs.connectivity],
    ['Weight', specs.weight]
  ];
  for (var r = 0; r < rows.length; r++) {
    dl.appendChild(makeElement('dt', '', rows[r][0]));
    dl.appendChild(makeElement('dd', '', rows[r][1]));
  }
  panel.appendChild(dl);

  btn.onclick = function (e) {
    e.stopPropagation();
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    panel.hidden = open;
  };

  wrap.appendChild(btn);
  wrap.appendChild(panel);
  return wrap;
}

function makeElSpan(text) {
  return makeElement('span', '', text);
}

function showProducts() {
  var grid = document.getElementById('productGrid');
  var titleEl = document.getElementById('inventoryTitle');
  var countEl = document.getElementById('inventoryCount');
  var emptyEl = document.getElementById('noResults');

  grid.textContent = '';
  titleEl.textContent = currentCategory === 'all' ? 'Product Inventory' : currentCategory;
  syncCategoryUI();

  var query = searchText.trim().toLowerCase();
  var filtered = [];

  for (var i = 0; i < products.length; i++) {
    var item = products[i];
    if (currentCategory !== 'all' && item.category !== currentCategory) continue;
    if (saleOnly && item.discount <= 0) continue;
    if (query !== '') {
      var combined = (item.name + ' ' + item.category + ' ' + item.description).toLowerCase();
      if (combined.indexOf(query) === -1) continue;
    }
    filtered.push(item);
  }

  if (sortBy === 'price-asc') {
    filtered.sort(function (a, b) { return getEffectivePrice(a) - getEffectivePrice(b); });
  } else if (sortBy === 'price-desc') {
    filtered.sort(function (a, b) { return getEffectivePrice(b) - getEffectivePrice(a); });
  } else if (sortBy === 'name-asc') {
    filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  if (filtered.length > 0 && (!activeShopQuickId || !findProductById(activeShopQuickId))) {
    activeShopQuickId = filtered[0].id;
  }

  if (countEl) {
    countEl.textContent = filtered.length + (filtered.length === 1 ? ' item' : ' items');
  }

  for (var j = 0; j < filtered.length; j++) {
    (function (item) {
      var card = makeElement('article', 'product');

      var thumb = makeProductThumb(item);
      thumb.style.cursor = 'pointer';
      thumb.onclick = function (e) {
        if (e.target && e.target.classList && e.target.classList.contains('hand')) return;
        openDetailModal(item.id);
      };

      var handBtn = makeElement('button', 'hand', '✋');
      handBtn.type = 'button';
      handBtn.title = 'Compare item (pick 2 or 3)';
      if (hasItem(picked, item.id)) handBtn.classList.add('picked');
      handBtn.onclick = function (e) {
        e.stopPropagation();
        toggleCompare(item.id);
      };
      thumb.appendChild(handBtn);

      var info = makeElement('div', 'info');
      var labelText = item.date ? item.category + ' · ' + item.date : item.category;
      info.appendChild(makeElement('span', 'cat-label', labelText));

      var titleLink = makeElement('h3', 'product-title-btn', item.name);
      titleLink.tabIndex = 0;
      titleLink.onclick = function () { openDetailModal(item.id); };
      titleLink.onkeydown = function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetailModal(item.id);
        }
      };
      info.appendChild(titleLink);

      if (item.discount > 0) {
        var priceWrap = makeElement('div', 'sale-price-row');
        priceWrap.appendChild(makeElement('span', 'price', formatPeso(getEffectivePrice(item))));
        priceWrap.appendChild(makeElement('s', 'old-price', formatPeso(item.price)));
        info.appendChild(priceWrap);
      } else {
        info.appendChild(makeElement('span', 'price', formatPeso(item.price)));
      }

      var itemRevs = getReviewsForProduct(item.name);
      if (itemRevs.length > 0) {
        info.appendChild(makeElement('span', 'rating-pill', '★ ' + getAverageRating(itemRevs).toFixed(1) + ' (' + itemRevs.length + ')'));
      }

      info.appendChild(makeElement('p', '', item.description));
      info.appendChild(makeShopCardSpecAccordion(item));

      var actions = makeElement('div', 'actions');

      var isFav = hasItem(favorites, item.id);
      var favBtn = makeElement('button', isFav ? 'fav-on' : '', isFav ? '♥ Saved' : '♡ Save');
      favBtn.type = 'button';
      favBtn.onclick = function () { toggleFavorite(item.id); };

      var qtyInCart = getCartQty(item.id);
      var cartBtn = makeElement('button', qtyInCart > 0 ? 'cart-on' : '', qtyInCart > 0 ? 'In cart (' + qtyInCart + ')' : 'Add to cart');
      cartBtn.type = 'button';
      cartBtn.onclick = function () {
        changeCartQty(item.id, 1);
      };

      actions.appendChild(favBtn);
      actions.appendChild(cartBtn);
      info.appendChild(actions);
      card.appendChild(thumb);
      card.appendChild(info);

      card.addEventListener('pointerenter', function () {
        activeShopQuickId = item.id;
        renderShopStickyBar();
      }, { passive: true });
      card.addEventListener('focusin', function () {
        activeShopQuickId = item.id;
        renderShopStickyBar();
      });

      grid.appendChild(card);
      attachShopCardTilt(card);
    })(filtered[j]);
  }

  emptyEl.hidden = filtered.length > 0;
  renderShopStickyBar();
}

function renderShopStickyBar() {
  var bar = document.getElementById('shopStickyQuickBar');
  if (!bar) return;
  var item = findProductById(activeShopQuickId) || products[0];
  if (!item || picked.length > 0) {
    bar.hidden = true;
    return;
  }

  bar.hidden = false;
  bar.textContent = '';

  var salePrice = getEffectivePrice(item);
  var specs = getShopProductSpecs(item);
  var totalCartCount = 0;
  for (var i = 0; i < cart.length; i++) totalCartCount += cart[i].qty;

  var left = makeElement('div', 'sticky-bar-info');
  left.appendChild(makeDealThumb(item));
  var meta = makeElement('div', 'sticky-bar-meta');
  meta.appendChild(makeElement('strong', '', item.name));
  meta.appendChild(makeElement('span', '', formatPeso(salePrice) + ' · ' + specs.battery + ' · ' + specs.weight));
  left.appendChild(meta);
  bar.appendChild(left);

  var right = makeElement('div', 'sticky-bar-actions');
  var quickAddBtn = makeElement('button', 'btn green', 'Quick Add +1');
  quickAddBtn.type = 'button';
  quickAddBtn.onclick = function () {
    changeCartQty(item.id, 1);
    launchShopConfetti();
  };
  right.appendChild(quickAddBtn);

  var inspectBtn = makeElement('button', 'btn', 'Specs');
  inspectBtn.type = 'button';
  inspectBtn.onclick = function () { openDetailModal(item.id); };
  right.appendChild(inspectBtn);

  var cartJumpBtn = makeElement('button', 'btn', 'Cart (' + totalCartCount + ')');
  cartJumpBtn.type = 'button';
  cartJumpBtn.onclick = function () { showView('cart'); };
  right.appendChild(cartJumpBtn);

  bar.appendChild(right);
}

function setDetailTab(tabName) {
  detailActiveTab = tabName;
  var tabs = document.querySelectorAll('#detailContentTabs [data-detail-tab]');
  for (var i = 0; i < tabs.length; i++) {
    var isOn = tabs[i].getAttribute('data-detail-tab') === tabName;
    tabs[i].classList.toggle('active', isOn);
    tabs[i].setAttribute('aria-selected', isOn ? 'true' : 'false');
  }
  document.getElementById('detailTabSpecs').hidden = tabName !== 'specs';
  document.getElementById('detailTabProsCons').hidden = tabName !== 'proscons';
  document.getElementById('detailTabReviews').hidden = tabName !== 'reviews';
}

function syncDetailStickyBar() {
  var item = findProductById(detailProductId);
  if (!item) return;
  var unitPrice = getEffectivePrice(item);
  document.getElementById('detailStickyTitle').textContent = item.name;
  document.getElementById('detailStickyPrice').textContent = formatPeso(unitPrice * detailStickyQty) + ' (' + formatPeso(unitPrice) + ' each)';
  document.getElementById('detailQtyVal').textContent = String(detailStickyQty);
  document.getElementById('detailCartBtn').textContent = 'Add ' + detailStickyQty + ' to cart';
}

function openDetailModal(id) {
  var item = findProductById(id);
  if (!item) return;
  detailProductId = id;
  activeShopQuickId = id;
  detailStickyQty = 1;
  detailActiveTab = 'specs';

  var modal = document.getElementById('detailModal');
  var meta = document.getElementById('detailMeta');
  var media = document.getElementById('detailMedia');
  var title = document.getElementById('detailTitle');
  var priceRow = document.getElementById('detailPriceRow');
  var desc = document.getElementById('detailDesc');
  var prosUl = document.getElementById('detailPros');
  var consUl = document.getElementById('detailCons');
  var specsGrid = document.getElementById('detailSpecsGrid');
  var warrantyCopy = document.getElementById('detailWarrantyCopy');

  meta.textContent = item.date ? item.category + ' · Added ' + item.date : item.category;
  title.textContent = item.name;
  desc.textContent = item.description;

  media.textContent = '';
  if (isSafeImageSrc(item.image)) {
    var img = document.createElement('img');
    img.className = 'detail-img';
    img.src = item.image;
    img.alt = item.alt || item.name;
    img.referrerPolicy = 'no-referrer';
    img.onerror = function () {
      this.remove();
      media.appendChild(makeElement('div', 'ad-fallback', item.alt || 'Image not yet added'));
    };
    media.appendChild(img);
  } else {
    media.appendChild(makeElement('div', 'ad-fallback', item.alt || 'Image not yet added'));
  }

  priceRow.textContent = '';
  if (item.discount > 0) {
    priceRow.appendChild(makeElement('span', 'price detail-price', formatPeso(getEffectivePrice(item))));
    priceRow.appendChild(makeElement('s', 'old-price', formatPeso(item.price)));
    priceRow.appendChild(makeElement('span', 'badge', 'SAVE ' + item.discount + '%'));
  } else {
    priceRow.appendChild(makeElement('span', 'price detail-price', formatPeso(item.price)));
  }

  var specs = getShopProductSpecs(item);
  if (specsGrid) {
    specsGrid.textContent = '';
    [
      ['Battery Life', specs.battery],
      ['Connectivity', specs.connectivity],
      ['Weight', specs.weight],
      ['Category', item.category]
    ].forEach(function (pair) {
      var box = makeElement('div', 'detail-spec-cell');
      box.appendChild(makeElement('span', 'spec-row-label', pair[0]));
      box.appendChild(makeElement('strong', 'spec-row-val', pair[1]));
      specsGrid.appendChild(box);
    });
  }
  if (warrantyCopy) {
    warrantyCopy.textContent = specs.warranty + '. Includes 7-day WAIS store replacement check and insured local courier packaging.';
  }

  var accBtn = document.getElementById('detailAccBtn');
  var accPanel = document.getElementById('detailAccPanel');
  if (accBtn && accPanel) {
    accBtn.setAttribute('aria-expanded', 'false');
    accPanel.hidden = true;
  }

  prosUl.textContent = '';
  for (var p = 0; p < item.pros.length; p++) {
    prosUl.appendChild(makeElement('li', '', item.pros[p]));
  }
  consUl.textContent = '';
  for (var c = 0; c < item.cons.length; c++) {
    consUl.appendChild(makeElement('li', '', item.cons[c]));
  }

  setDetailTab('specs');
  syncDetailButtons();
  syncDetailStickyBar();
  renderDetailReviews(item.name);
  modal.hidden = false;
}

function renderDetailStarPicker() {
  var picker = document.getElementById('detailStarPicker');
  if (!picker) return;
  picker.textContent = '';
  for (var n = 1; n <= 5; n++) {
    (function (val) {
      var btn = makeElement('button', val <= detailDraftRating ? 'star-btn on' : 'star-btn', '★');
      btn.type = 'button';
      btn.setAttribute('aria-label', val + ' stars');
      btn.onclick = function () {
        detailDraftRating = val;
        renderDetailStarPicker();
      };
      picker.appendChild(btn);
    })(n);
  }
}

function renderDetailReviews(productName) {
  var pill = document.getElementById('detailRatingPill');
  var list = document.getElementById('detailReviewsList');
  if (!pill || !list) return;

  var revs = getReviewsForProduct(productName);
  if (revs.length > 0) {
    pill.textContent = '★ ' + getAverageRating(revs).toFixed(1) + ' (' + revs.length + ' review' + (revs.length > 1 ? 's' : '') + ')';
  } else {
    pill.textContent = 'No ratings yet';
  }

  list.textContent = '';
  if (revs.length === 0) {
    list.appendChild(makeElement('p', 'muted', 'Be the first to rate and review this item!'));
  } else {
    for (var i = 0; i < revs.length; i++) {
      var r = revs[i];
      var card = makeElement('div', 'detail-review-item');
      var top = makeElement('div', 'detail-review-top');
      top.appendChild(makeElement('strong', '', r.userName));
      top.appendChild(makeElement('span', 'review-stars', '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating)));
      card.appendChild(top);
      card.appendChild(makeElement('p', '', r.comment));
      list.appendChild(card);
    }
  }
  detailDraftRating = 5;
  renderDetailStarPicker();
}

function syncDetailButtons() {
  if (!detailProductId) return;
  var favBtn = document.getElementById('detailFavBtn');
  var cmpBtn = document.getElementById('detailCompareBtn');
  var isFav = hasItem(favorites, detailProductId);
  var isPicked = hasItem(picked, detailProductId);

  favBtn.textContent = isFav ? '♥ Saved in Favorites' : '♡ Favorite';
  cmpBtn.textContent = isPicked ? '✓ Picked to Compare' : '✋ Compare';
  syncDetailStickyBar();
}

function closeDetailModal() {
  document.getElementById('detailModal').hidden = true;
  detailProductId = '';
}

function toggleFavorite(id) {
  var item = findProductById(id);
  var wasFav = hasItem(favorites, id);
  favorites = toggleInArray(favorites, id);
  var topFav = document.getElementById('favBtn');
  topFav.textContent = favorites.length > 0 ? '★ Favorites (' + favorites.length + ')' : '★ Favorites';
  showProducts();
  showFavorites();
  syncDetailButtons();
  if (item) {
    showToast(wasFav ? 'Removed ' + item.name + ' from favorites' : 'Saved ' + item.name + ' to favorites');
  }
}

function showFavorites() {
  var list = document.getElementById('favList');
  var empty = document.getElementById('favEmpty');
  list.textContent = '';

  for (var i = 0; i < favorites.length; i++) {
    (function (favId) {
      var item = findProductById(favId);
      if (!item) return;

      var li = document.createElement('li');
      li.appendChild(makeElement('span', '', item.name));
      var right = makeElement('span', 'list-right');
      right.appendChild(makeElement('b', '', formatPeso(getEffectivePrice(item)) + ' '));

      var addBtn = makeElement('button', 'btn green', 'Add to cart');
      addBtn.type = 'button';
      addBtn.onclick = function () { changeCartQty(item.id, 1); };
      right.appendChild(addBtn);

      var rem = makeElement('button', 'btn', 'Remove');
      rem.type = 'button';
      rem.onclick = function () { toggleFavorite(item.id); };
      right.appendChild(rem);

      li.appendChild(right);
      list.appendChild(li);
    })(favorites[i]);
  }
  empty.hidden = favorites.length > 0;
}

function changeCartQty(id, delta) {
  var item = findProductById(id);
  var foundIdx = -1;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      foundIdx = i;
      break;
    }
  }

  if (foundIdx === -1 && delta > 0) {
    cart.push({ id: id, qty: delta });
    if (item) showToast('Added ' + item.name + ' to cart');
  } else if (foundIdx !== -1) {
    var nextQty = cart[foundIdx].qty + delta;
    if (nextQty <= 0) {
      cart.splice(foundIdx, 1);
      if (item) showToast('Removed ' + item.name + ' from cart');
    } else {
      cart[foundIdx].qty = nextQty;
      if (delta > 0 && item) showToast(item.name + ' quantity: ' + nextQty);
    }
  }

  saveCartToStorage();
  updateCartTopButton();
  showProducts();
  showCart();
  syncDetailButtons();
}

function removeCartItem(id) {
  var item = findProductById(id);
  cart = cart.filter(function (entry) { return entry.id !== id; });
  saveCartToStorage();
  updateCartTopButton();
  showProducts();
  showCart();
  syncDetailButtons();
  if (item) showToast('Removed ' + item.name + ' from cart');
}

function calculateCartTotals() {
  var subtotal = 0;
  for (var i = 0; i < cart.length; i++) {
    var item = findProductById(cart[i].id);
    if (!item) continue;
    subtotal += getEffectivePrice(item) * cart[i].qty;
  }
  var planDiscount = Math.round(subtotal * discountRate);
  var afterPlan = Math.max(0, subtotal - planDiscount);

  var promoDiscount = 0;
  if (activePromoCode && PROMO_CODES[activePromoCode]) {
    var promo = PROMO_CODES[activePromoCode];
    if (promo.type === 'percent') {
      promoDiscount = Math.round(afterPlan * promo.value);
    } else {
      promoDiscount = Math.min(afterPlan, promo.value);
    }
  }
  var total = Math.max(0, afterPlan - promoDiscount);
  return {
    subtotal: subtotal,
    planDiscount: planDiscount,
    promoDiscount: promoDiscount,
    total: total
  };
}

function showCart() {
  var list = document.getElementById('cartList');
  var empty = document.getElementById('cartEmpty');
  var summary = document.getElementById('cartSummary');
  list.textContent = '';

  for (var i = 0; i < cart.length; i++) {
    (function (entry) {
      var item = findProductById(entry.id);
      if (!item) return;

      var unitPrice = getEffectivePrice(item);
      var li = document.createElement('li');
      var nameBox = makeElement('span', 'cart-item-name');
      nameBox.appendChild(makeElement('strong', '', item.name));
      nameBox.appendChild(makeElement('span', 'muted', ' · ' + formatPeso(unitPrice) + ' each'));

      var right = makeElement('span', 'list-right');
      var stepper = makeElement('span', 'qty-box');
      var decBtn = makeElement('button', 'qty-btn', '−');
      decBtn.type = 'button';
      decBtn.setAttribute('aria-label', 'Decrease quantity');
      decBtn.onclick = function () { changeCartQty(item.id, -1); };

      var qtyVal = makeElement('span', 'qty-val', String(entry.qty));

      var incBtn = makeElement('button', 'qty-btn', '+');
      incBtn.type = 'button';
      incBtn.setAttribute('aria-label', 'Increase quantity');
      incBtn.onclick = function () { changeCartQty(item.id, 1); };

      stepper.appendChild(decBtn);
      stepper.appendChild(qtyVal);
      stepper.appendChild(incBtn);
      right.appendChild(stepper);

      right.appendChild(makeElement('b', '', formatPeso(unitPrice * entry.qty)));

      var rem = makeElement('button', 'btn', 'Remove');
      rem.type = 'button';
      rem.onclick = function () { removeCartItem(item.id); };
      right.appendChild(rem);

      li.appendChild(nameBox);
      li.appendChild(right);
      list.appendChild(li);
    })(cart[i]);
  }

  var hasItems = list.children.length > 0;
  empty.hidden = hasItems;
  summary.hidden = !hasItems;

  var totals = calculateCartTotals();
  document.getElementById('cartSubtotal').textContent = formatPeso(totals.subtotal);

  var planRow = document.getElementById('cartPlanRow');
  if (totals.planDiscount > 0) {
    planRow.hidden = false;
    document.getElementById('cartPlanDiscount').textContent = '-' + formatPeso(totals.planDiscount);
  } else {
    planRow.hidden = true;
  }

  var promoRow = document.getElementById('cartPromoRow');
  if (totals.promoDiscount > 0) {
    promoRow.hidden = false;
    document.getElementById('cartPromoDiscount').textContent = '-' + formatPeso(totals.promoDiscount) + ' (' + activePromoCode + ')';
  } else {
    promoRow.hidden = true;
  }

  document.getElementById('cartTotal').textContent = formatPeso(totals.total);
}

function findShopProductByName(name) {
  var lower = (name || '').toLowerCase();
  for (var i = 0; i < products.length; i++) {
    if (products[i].name.toLowerCase() === lower) return products[i];
  }
  return null;
}

function initCompareDefaults() {
  if (products.length === 0) return;
  if (shopCompareState.slotIds.length === 3) return;
  var preferred = ['Wireless Earbuds', 'Smart Watch S2', '65W USB-C Charger'];
  var ids = [];
  for (var i = 0; i < preferred.length; i++) {
    var m = findShopProductByName(preferred[i]);
    if (m) ids.push(m.id);
  }
  for (var j = 0; ids.length < 3 && j < products.length; j++) {
    if (ids.indexOf(products[j].id) === -1) ids.push(products[j].id);
  }
  shopCompareState.slotIds = ids;
}

function toggleCompare(id) {
  if (!hasItem(picked, id) && picked.length >= 3) {
    showToast('Compare supports up to 3 items — open Compare or remove one first.');
    return;
  }
  picked = toggleInArray(picked, id);
  showProducts();
  showCompare();
  syncDetailButtons();
  if (picked.length === 1) showToast('1 picked — pick 1 or 2 more items to compare');
  else if (picked.length === 2) showToast('2 picked — tap Compare or pick a 3rd item!');
  else if (picked.length === 3) {
    showToast('3 items picked — comparing side by side!');
    openCompareStudio(3);
  }
}

function showCompare() {
  var tray = document.getElementById('compareTray');
  var msg = document.getElementById('compareMsg');
  var openBtn = document.getElementById('compareOpenNowBtn');

  tray.hidden = picked.length === 0;
  if (openBtn) {
    openBtn.disabled = picked.length < 2;
    openBtn.textContent = picked.length >= 2 ? 'Compare (' + picked.length + ')' : 'Compare';
  }

  if (picked.length === 1) msg.textContent = '1 picked. Pick 1 or 2 more items to compare.';
  else if (picked.length === 2) msg.textContent = '2 picked. Ready to compare or add a 3rd.';
  else if (picked.length === 3) msg.textContent = '3/3 picked. Ready to compare!';

  renderShopStickyBar();
}

function applyShopComparePreset(names, count) {
  var nextIds = [];
  for (var i = 0; i < names.length; i++) {
    var found = findShopProductByName(names[i]);
    if (found) nextIds.push(found.id);
  }
  for (var j = 0; nextIds.length < 3 && j < products.length; j++) {
    if (nextIds.indexOf(products[j].id) === -1) nextIds.push(products[j].id);
  }
  shopCompareState.slotIds = nextIds;
  shopCompareState.count = count || 3;
  renderCompareModalContent();
}

function openCompareStudio(forceCount) {
  initCompareDefaults();
  if (picked.length >= 2) {
    shopCompareState.count = forceCount || (picked.length === 3 ? 3 : 2);
    var nextSlots = picked.slice(0, 3);
    for (var i = 0; nextSlots.length < 3 && i < products.length; i++) {
      if (nextSlots.indexOf(products[i].id) === -1) nextSlots.push(products[i].id);
    }
    shopCompareState.slotIds = nextSlots;
  } else if (forceCount) {
    shopCompareState.count = forceCount;
  }
  renderCompareModalContent();
  document.getElementById('compareModal').hidden = false;
}

function closeCompareModal() {
  document.getElementById('compareModal').hidden = true;
}

function renderCompareModalContent() {
  var body = document.getElementById('compareStudioBody');
  if (!body) return;
  body.textContent = '';

  if (products.length === 0) {
    body.appendChild(makeElement('p', 'empty', 'Catalog loading...'));
    return;
  }

  var controls = makeElement('div', 'compare-controls-bar');

  var countGroup = makeElement('div', 'segmented-toggle');
  countGroup.setAttribute('role', 'group');
  countGroup.setAttribute('aria-label', 'Number of items to compare');
  [2, 3].forEach(function (cnt) {
    var btn = makeElement('button', 'seg-btn' + (shopCompareState.count === cnt ? ' active' : ''), cnt + ' Items');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', shopCompareState.count === cnt ? 'true' : 'false');
    btn.onclick = function () {
      shopCompareState.count = cnt;
      renderCompareModalContent();
    };
    countGroup.appendChild(btn);
  });
  controls.appendChild(countGroup);

  var focusGroup = makeElement('div', 'segmented-toggle');
  focusGroup.setAttribute('role', 'group');
  focusGroup.setAttribute('aria-label', 'Spec filter');
  [
    { key: 'all', label: 'All Specs' },
    { key: 'power', label: 'Battery & Connectivity' },
    { key: 'portable', label: 'Weight & Price' }
  ].forEach(function (f) {
    var btn = makeElement('button', 'seg-btn' + (shopCompareState.focus === f.key ? ' active' : ''), f.label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', shopCompareState.focus === f.key ? 'true' : 'false');
    btn.onclick = function () {
      shopCompareState.focus = f.key;
      renderCompareModalContent();
    };
    focusGroup.appendChild(btn);
  });
  controls.appendChild(focusGroup);

  var presets = makeElement('div', 'compare-presets');
  [
    { label: 'Earbuds · Watch · Charger', names: ['Wireless Earbuds', 'Smart Watch S2', '65W USB-C Charger'], count: 3 },
    { label: 'Ultralight Laptops', names: ['HP Pavilion Aero 13', 'MacBook Air 13" M2', 'Pink Slim 14'], count: 3 },
    { label: 'Handhelds', names: ['Nintendo Switch OLED', 'Steam Deck OLED', 'ASUS ROG Ally Z1 Extreme'], count: 3 }
  ].forEach(function (preset) {
    var pbtn = makeElement('button', 'btn', preset.label);
    pbtn.type = 'button';
    pbtn.onclick = function () { applyShopComparePreset(preset.names, preset.count); };
    presets.appendChild(pbtn);
  });
  controls.appendChild(presets);
  body.appendChild(controls);

  var visibleCount = shopCompareState.count === 2 ? 2 : 3;
  var activeItems = [];
  var lowestPrice = Infinity;
  for (var s = 0; s < visibleCount; s++) {
    var item = findProductById(shopCompareState.slotIds[s]) || products[s % products.length];
    activeItems.push(item);
    var eff = getEffectivePrice(item);
    if (eff < lowestPrice) lowestPrice = eff;
  }

  var grid = makeElement('div', 'spec-compare-grid cols-' + visibleCount);
  for (var c = 0; c < visibleCount; c++) {
    (function (slotIdx, item) {
      var specs = getShopProductSpecs(item);
      var salePrice = getEffectivePrice(item);
      var card = makeElement('section', 'spec-col-card');

      var select = makeElement('select', 'dropdown spec-col-select');
      select.setAttribute('aria-label', 'Select product slot ' + (slotIdx + 1));
      for (var o = 0; o < products.length; o++) {
        var optItem = products[o];
        var opt = document.createElement('option');
        opt.value = optItem.id;
        opt.textContent = optItem.name + ' (' + formatPeso(getEffectivePrice(optItem)) + ')';
        if (optItem.id === item.id) opt.selected = true;
        select.appendChild(opt);
      }
      select.onchange = function () {
        shopCompareState.slotIds[slotIdx] = this.value;
        renderCompareModalContent();
      };
      card.appendChild(select);

      card.appendChild(makeProductThumb(item));
      card.appendChild(makeElement('span', 'cat-label', item.category));
      card.appendChild(makeElement('h3', '', item.name));

      var priceRow = makeElement('div', 'sale-price-row');
      priceRow.appendChild(makeElement('span', 'price', formatPeso(salePrice)));
      if (item.discount > 0) priceRow.appendChild(makeElement('s', 'old-price', formatPeso(item.price)));
      if (salePrice === lowestPrice) priceRow.appendChild(makeElement('span', 'spec-best-tag', 'Best Price'));
      card.appendChild(priceRow);

      var rowsBox = makeElement('div', 'spec-rows');
      var specEntries = [
        { group: 'power', label: 'Battery Life', val: specs.battery },
        { group: 'power', label: 'Connectivity', val: specs.connectivity },
        { group: 'portable', label: 'Weight', val: specs.weight },
        { group: 'portable', label: 'Price', val: formatPeso(salePrice) + (item.discount > 0 ? ' (' + item.discount + '% off)' : '') }
      ];
      for (var r = 0; r < specEntries.length; r++) {
        var rowInfo = specEntries[r];
        if (shopCompareState.focus !== 'all' && rowInfo.group !== shopCompareState.focus) continue;
        var row = makeElement('div', 'spec-row');
        row.appendChild(makeElement('span', 'spec-row-label', rowInfo.label));
        row.appendChild(makeElement('strong', 'spec-row-val', rowInfo.val));
        rowsBox.appendChild(row);
      }
      card.appendChild(rowsBox);

      var accWrap = makeElement('div', 'spec-accordion');
      var accBtn = makeElement('button', 'spec-acc-btn');
      accBtn.type = 'button';
      accBtn.setAttribute('aria-expanded', 'false');
      accBtn.appendChild(makeElement('span', '', 'Pros, Cons & Warranty'));
      accBtn.appendChild(makeElement('span', 'spec-acc-chevron', '▾'));

      var accPanel = makeElement('div', 'spec-acc-panel');
      accPanel.hidden = true;
      accPanel.appendChild(makeElement('p', 'muted', specs.warranty));
      accPanel.appendChild(makeElement('h4', 'pro-h', 'Pros'));
      var proUl = document.createElement('ul');
      for (var p = 0; p < item.pros.length; p++) proUl.appendChild(makeElement('li', '', item.pros[p]));
      accPanel.appendChild(proUl);
      accPanel.appendChild(makeElement('h4', 'con-h', 'Cons'));
      var conUl = document.createElement('ul');
      for (var cn = 0; cn < item.cons.length; cn++) conUl.appendChild(makeElement('li', '', item.cons[cn]));
      accPanel.appendChild(conUl);

      accBtn.onclick = function () {
        var open = accBtn.getAttribute('aria-expanded') === 'true';
        accBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
        accPanel.hidden = open;
      };
      accWrap.appendChild(accBtn);
      accWrap.appendChild(accPanel);
      card.appendChild(accWrap);

      var colActions = makeElement('div', 'spec-col-actions');
      var addBtn = makeElement('button', 'btn green', 'Add to cart');
      addBtn.type = 'button';
      addBtn.onclick = function () {
        changeCartQty(item.id, 1);
        launchShopConfetti();
      };
      colActions.appendChild(addBtn);

      if (hasItem(picked, item.id)) {
        var unpickBtn = makeElement('button', 'btn', 'Unpick');
        unpickBtn.type = 'button';
        unpickBtn.onclick = function () {
          picked = toggleInArray(picked, item.id);
          showProducts();
          showCompare();
          renderCompareModalContent();
          syncDetailButtons();
        };
        colActions.appendChild(unpickBtn);
      }
      card.appendChild(colActions);
      grid.appendChild(card);
    })(c, activeItems[c]);
  }
  body.appendChild(grid);
}

function clearCompare() {
  picked = [];
  closeCompareModal();
  showProducts();
  showCompare();
  syncDetailButtons();
}

async function checkShopAccess() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  var locked = document.getElementById('shopLocked');
  var app = document.getElementById('shopApp');
  var user = window.WAISStore ? window.WAISStore.getSession() : null;

  if (!user) {
    locked.hidden = false;
    app.hidden = true;
    return false;
  }

  locked.hidden = true;
  app.hidden = false;

  var idPart = user.role === 'admin' && user.id ? ' · ' + user.id : '';
  document.getElementById('navAccount').textContent = user.name + idPart + ' (' + user.role + ')';
  if (user.role === 'admin') {
    document.getElementById('adminNavItem').hidden = false;
  }
  return true;
}

document.getElementById('searchInput').oninput = function () {
  searchText = this.value;
  showView('inventory');
  showProducts();
};

document.getElementById('categorySelect').onchange = function () {
  currentCategory = this.value;
  showView('inventory');
  showProducts();
};

var quickCatBtns = document.querySelectorAll('[data-quick-cat]');
for (var q = 0; q < quickCatBtns.length; q++) {
  quickCatBtns[q].onclick = function () {
    currentCategory = this.getAttribute('data-quick-cat');
    showView('inventory');
    showProducts();
  };
}

document.getElementById('sortSelect').onchange = function () {
  sortBy = this.value;
  showProducts();
};

document.getElementById('saleOnlyBtn').onclick = function () {
  saleOnly = !saleOnly;
  this.classList.toggle('active', saleOnly);
  this.setAttribute('aria-pressed', saleOnly ? 'true' : 'false');
  showProducts();
};

var navButtons = document.querySelectorAll('[data-view]');
for (var i = 0; i < navButtons.length; i++) {
  navButtons[i].onclick = function (e) {
    e.preventDefault();
    var cat = this.getAttribute('data-cat');
    if (cat) {
      currentCategory = cat;
      syncCategoryUI();
    }
    var view = this.getAttribute('data-view');
    showView(view);
    if (view === 'inventory') showProducts();
  };
}

var planInputs = document.querySelectorAll('input[name="plan"]');
for (var i = 0; i < planInputs.length; i++) {
  planInputs[i].onchange = function () {
    discountRate = Number(this.value);
    showCart();
    showToast('Subscription plan updated');
  };
}

document.getElementById('promoForm').onsubmit = function (e) {
  e.preventDefault();
  var code = document.getElementById('promoInput').value.trim().toUpperCase();
  var msgEl = document.getElementById('promoMsg');
  msgEl.hidden = false;

  if (code === '') {
    activePromoCode = '';
    msgEl.className = 'promo-msg';
    msgEl.textContent = 'Promo code cleared.';
    showCart();
    return;
  }

  if (PROMO_CODES[code]) {
    activePromoCode = code;
    msgEl.className = 'promo-msg ok';
    msgEl.textContent = PROMO_CODES[code].label + '!';
    showCart();
    showToast('Promo code ' + code + ' applied');
  } else {
    msgEl.className = 'promo-msg err';
    msgEl.textContent = 'Unknown code. Try WAIS10, CUTE5, or SAVE100.';
  }
};

async function showSavedOrders() {
  var tbody = document.getElementById('ordersBody');
  var orders = window.WAISStore ? window.WAISStore.getOrders() : [];
  for (var i = orders.length - 1; i >= 0; i--) {
    var ord = orders[i];
    var row = document.createElement('tr');
    row.appendChild(makeElement('td', '', ord.orderId));
    row.appendChild(makeElement('td', '', ord.items));
    row.appendChild(makeElement('td', '', ord.status));
    tbody.insertBefore(row, tbody.firstChild);
  }
}

document.getElementById('checkoutBtn').onclick = function () {
  if (cart.length === 0) return;

  var checkoutItems = [];
  for (var i = 0; i < cart.length; i++) {
    var item = findProductById(cart[i].id);
    if (!item) continue;
    checkoutItems.push({
      id: item.id,
      name: item.name,
      price: getEffectivePrice(item),
      qty: cart[i].qty
    });
  }
  if (checkoutItems.length === 0) return;

  var totals = calculateCartTotals();
  sessionStorage.setItem('wais_checkout', JSON.stringify({
    items: checkoutItems,
    subtotal: totals.subtotal,
    discountRate: discountRate,
    promoCode: activePromoCode,
    promoDiscount: totals.promoDiscount,
    total: totals.total
  }));

  window.location.href = 'payment.html';
};

var langInputs = document.querySelectorAll('input[name="lang"]');
for (var i = 0; i < langInputs.length; i++) {
  langInputs[i].onchange = function () {
    var input = document.getElementById('searchInput');
    if (this.value === 'fil') input.placeholder = 'Maghanap ng produkto...';
    else if (this.value === 'ceb') input.placeholder = 'Pangita og produkto...';
    else input.placeholder = 'Search products...';
  };
}

document.getElementById('shopSignOut').onclick = async function (e) {
  e.preventDefault();
  await window.WAISStore.logout();
  window.location.href = 'index.html';
};

document.getElementById('detailCloseBtn').onclick = closeDetailModal;
document.getElementById('detailBackdrop').onclick = closeDetailModal;
document.getElementById('detailCartBtn').onclick = function () {
  if (detailProductId) {
    changeCartQty(detailProductId, detailStickyQty);
    launchShopConfetti();
  }
};
document.getElementById('detailFavBtn').onclick = function () {
  if (detailProductId) toggleFavorite(detailProductId);
};
document.getElementById('detailCompareBtn').onclick = function () {
  if (detailProductId) toggleCompare(detailProductId);
};

var detailQtyMinus = document.getElementById('detailQtyMinus');
if (detailQtyMinus) {
  detailQtyMinus.onclick = function () {
    if (detailStickyQty > 1) {
      detailStickyQty -= 1;
      syncDetailStickyBar();
    }
  };
}
var detailQtyPlus = document.getElementById('detailQtyPlus');
if (detailQtyPlus) {
  detailQtyPlus.onclick = function () {
    detailStickyQty += 1;
    syncDetailStickyBar();
  };
}

var detailTabBtns = document.querySelectorAll('#detailContentTabs [data-detail-tab]');
for (var dt = 0; dt < detailTabBtns.length; dt++) {
  detailTabBtns[dt].onclick = function () {
    setDetailTab(this.getAttribute('data-detail-tab'));
  };
}

var detailAccBtn = document.getElementById('detailAccBtn');
var detailAccPanel = document.getElementById('detailAccPanel');
if (detailAccBtn && detailAccPanel) {
  detailAccBtn.onclick = function () {
    var open = detailAccBtn.getAttribute('aria-expanded') === 'true';
    detailAccBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
    detailAccPanel.hidden = open;
  };
}

var detailReviewForm = document.getElementById('detailReviewForm');
if (detailReviewForm) {
  detailReviewForm.onsubmit = async function (e) {
    e.preventDefault();
    var item = findProductById(detailProductId);
    var input = document.getElementById('detailReviewInput');
    var comment = input.value.trim();
    if (!item || !comment) return;
    var res = await window.WAISStore.upsertReview({
      productName: item.name,
      rating: detailDraftRating,
      comment: comment
    });
    if (res.ok) {
      input.value = '';
      await loadReviews();
      renderDetailReviews(item.name);
      showProducts();
      showToast('Thanks for rating ' + item.name + '!');
    } else {
      showToast(res.error || 'Could not save review right now.');
    }
  };
}

function prefersReducedMotionShop() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function attachShopCardTilt(el) {
  if (!el || prefersReducedMotionShop()) return;
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
  var rafId = 0;
  el.classList.add('tilt-card');

  el.addEventListener('pointermove', function (e) {
    if (rafId) return;
    rafId = window.requestAnimationFrame(function () {
      rafId = 0;
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      var rx = (-py * 5.5).toFixed(2);
      var ry = (px * 6.5).toFixed(2);
      el.style.transform = 'perspective(900px) translateY(-4px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    });
  }, { passive: true });

  el.addEventListener('pointerleave', function () {
    el.style.transform = '';
  });
}

function launchShopConfetti() {
  if (prefersReducedMotionShop()) return;
  var canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var colors = ['#38bdf8', '#ec4899', '#6366f1', '#34d399', '#fbbf24', '#a78bfa'];
  var pieces = [];
  for (var i = 0; i < 64; i++) {
    pieces.push({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.32 + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 10 - 3,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[i % colors.length],
      life: 1
    });
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var alive = false;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vr;
      p.life -= 0.015;
      if (p.life > 0 && p.y < canvas.height + 30) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      }
    }
    if (alive) {
      window.requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }
  window.requestAnimationFrame(tick);
}

var BUILDER_SLOTS = [
  { key: 'cpu', label: 'Processor (CPU)', match: ['ryzen', 'cpu', 'processor', 'core i'] },
  { key: 'mobo', label: 'Motherboard', match: ['motherboard', 'b550', 'b650', 'z790'] },
  { key: 'ram', label: 'Memory (RAM)', match: ['ram', 'ddr4', 'ddr5'] },
  { key: 'gpu', label: 'Graphics Card (GPU)', match: ['gpu', 'rtx', 'geforce', 'radeon'] },
  { key: 'storage', label: 'NVMe / Storage', match: ['nvme', 'ssd'] },
  { key: 'psu', label: 'Power Supply (PSU)', match: ['power supply', 'psu', '650w', '750w'] },
  { key: 'cooler', label: 'Cooling / Thermal', match: ['cooler', 'liquid cooler'] }
];

function getSlotCandidates(slotCfg) {
  var list = [];
  for (var i = 0; i < products.length; i++) {
    var item = products[i];
    if (item.category !== 'Components') continue;
    var lower = item.name.toLowerCase();
    for (var m = 0; m < slotCfg.match.length; m++) {
      if (lower.indexOf(slotCfg.match[m]) !== -1) {
        list.push(item);
        break;
      }
    }
  }
  return list;
}

function extractWattsFromName(name, fallback) {
  var m = (name || '').match(/(\d{3,4})\s*w/i);
  return m ? Number(m[1]) : fallback;
}

function estimateBuildWatts(chosen) {
  var watts = 0;
  if (chosen.cpu) watts += 65;
  if (chosen.gpu) watts += 130;
  if (chosen.mobo) watts += 35;
  if (chosen.ram) watts += 10;
  if (chosen.storage) watts += 8;
  if (chosen.cooler) watts += 20;
  if (watts > 0) watts += 22;
  return watts;
}

function evaluateBuildCompatibility(chosen) {
  var checks = [];
  var count = 0;
  for (var i = 0; i < BUILDER_SLOTS.length; i++) {
    if (chosen[BUILDER_SLOTS[i].key]) count++;
  }

  if (count === 0) {
    checks.push({ ok: true, status: 'Ready', text: 'Select parts or tap a starter preset to begin checking compatibility.' });
    return { checks: checks, watts: 0, psuWatts: 0, total: 0, savings: 0, count: 0 };
  }

  var watts = estimateBuildWatts(chosen);
  var psuWatts = chosen.psu ? extractWattsFromName(chosen.psu.name, 650) : 0;

  if (chosen.cpu && chosen.mobo) {
    var cpuAm4 = chosen.cpu.name.toLowerCase().indexOf('5600x') !== -1 || chosen.cpu.name.toLowerCase().indexOf('ryzen 5') !== -1;
    var moboAm4 = chosen.mobo.name.toLowerCase().indexOf('b550') !== -1 || chosen.mobo.description.toLowerCase().indexOf('am4') !== -1;
    if (cpuAm4 && moboAm4) {
      checks.push({ ok: true, status: 'Compatible', text: chosen.cpu.name + ' fits AM4 socket on ' + chosen.mobo.name + '.' });
    } else {
      checks.push({ ok: true, status: 'Compatible', text: 'CPU and motherboard pairing selected.' });
    }
  }

  if (chosen.mobo && chosen.ram) {
    var moboDdr4 = chosen.mobo.description.toLowerCase().indexOf('ddr4') !== -1;
    var ramDdr4 = chosen.ram.name.toLowerCase().indexOf('ddr4') !== -1;
    if (moboDdr4 && ramDdr4) {
      checks.push({ ok: true, status: 'Compatible', text: 'DDR4 memory matches motherboard DIMM slots.' });
    } else {
      checks.push({ ok: false, status: 'Check Required', text: 'Verify RAM generation (DDR4/DDR5) matches your motherboard.' });
    }
  }

  if (chosen.cpu && chosen.cpu.name.toLowerCase().indexOf('5600x') !== -1 && !chosen.gpu) {
    checks.push({ ok: false, status: 'Check Required', text: 'Ryzen 5 5600X has no integrated graphics—pick a dedicated GPU.' });
  } else if (chosen.cpu && chosen.gpu) {
    checks.push({ ok: true, status: 'Compatible', text: 'Dedicated GPU provides display output and strong 1080p/1440p FPS.' });
  }

  if (chosen.psu) {
    if (psuWatts >= Math.round(watts * 1.3)) {
      checks.push({ ok: true, status: 'Compatible', text: psuWatts + 'W PSU has comfortable headroom for ~' + watts + 'W load.' });
    } else {
      checks.push({ ok: false, status: 'Check Required', text: 'Selected PSU (' + psuWatts + 'W) is tight for ~' + watts + 'W load.' });
    }
  } else if (watts > 0) {
    checks.push({ ok: false, status: 'Check Required', text: 'Add a power supply rated at least ' + Math.max(450, Math.round(watts * 1.5)) + 'W.' });
  }

  var total = 0;
  var savings = 0;
  for (var s = 0; s < BUILDER_SLOTS.length; s++) {
    var part = chosen[BUILDER_SLOTS[s].key];
    if (part) {
      var eff = getEffectivePrice(part);
      total += eff;
      savings += (part.price - eff);
    }
  }

  return { checks: checks, watts: watts, psuWatts: psuWatts, total: total, savings: savings, count: count };
}

function renderPcBuilder() {
  var slotsWrap = document.getElementById('builderSlots');
  var summaryWrap = document.getElementById('builderSummary');
  if (!slotsWrap || !summaryWrap) return;

  slotsWrap.textContent = '';
  summaryWrap.textContent = '';

  var chosen = {};
  for (var i = 0; i < BUILDER_SLOTS.length; i++) {
    (function (slot) {
      var candidates = getSlotCandidates(slot);
      var selectedItem = builderState[slot.key] ? findProductById(builderState[slot.key]) : null;
      if (!selectedItem) builderState[slot.key] = '';
      chosen[slot.key] = selectedItem;

      var row = makeElement('div', 'builder-slot-card');
      var top = makeElement('div', 'builder-slot-top');
      top.appendChild(makeElement('strong', '', slot.label));
      if (selectedItem) {
        top.appendChild(makeElement('span', 'builder-slot-price', formatPeso(getEffectivePrice(selectedItem))));
      } else {
        top.appendChild(makeElement('span', 'muted', 'Optional'));
      }
      row.appendChild(top);

      var controls = makeElement('div', 'builder-slot-controls');
      var select = document.createElement('select');
      select.className = 'dropdown builder-select';
      select.setAttribute('aria-label', slot.label);

      var emptyOpt = document.createElement('option');
      emptyOpt.value = '';
      emptyOpt.textContent = '-- Choose ' + slot.label + ' --';
      select.appendChild(emptyOpt);

      for (var c = 0; c < candidates.length; c++) {
        var opt = document.createElement('option');
        opt.value = candidates[c].id;
        opt.textContent = candidates[c].name + ' (' + formatPeso(getEffectivePrice(candidates[c])) + ')';
        if (builderState[slot.key] === candidates[c].id) opt.selected = true;
        select.appendChild(opt);
      }

      select.onchange = function () {
        builderState[slot.key] = this.value;
        renderPcBuilder();
      };
      controls.appendChild(select);

      if (selectedItem) {
        var inspectBtn = makeElement('button', 'btn', 'Specs');
        inspectBtn.type = 'button';
        inspectBtn.onclick = function () { openDetailModal(selectedItem.id); };
        controls.appendChild(inspectBtn);
      }

      row.appendChild(controls);
      slotsWrap.appendChild(row);
    })(BUILDER_SLOTS[i]);
  }

  var evalRes = evaluateBuildCompatibility(chosen);

  summaryWrap.appendChild(makeElement('h3', '', 'Build Summary & Power Check'));

  var meterBox = makeElement('div', 'watt-meter-box');
  var meterLabel = makeElement('div', 'watt-meter-head');
  meterLabel.appendChild(makeElement('span', '', 'Estimated Load'));
  var capText = evalRes.psuWatts > 0 ? (evalRes.watts + 'W / ' + evalRes.psuWatts + 'W PSU') : (evalRes.watts + 'W');
  meterLabel.appendChild(makeElement('strong', '', capText));
  meterBox.appendChild(meterLabel);

  var track = makeElement('div', 'watt-bar-track');
  var pct = evalRes.psuWatts > 0 ? Math.min(100, Math.round((evalRes.watts / evalRes.psuWatts) * 100)) : Math.min(100, Math.round((evalRes.watts / 650) * 100));
  var fill = makeElement('div', 'watt-bar-fill' + (pct > 85 ? ' warn' : ''));
  fill.style.width = pct + '%';
  track.appendChild(fill);
  meterBox.appendChild(track);
  summaryWrap.appendChild(meterBox);

  var checkList = makeElement('ul', 'compat-list');
  for (var k = 0; k < evalRes.checks.length; k++) {
    var chk = evalRes.checks[k];
    var li = makeElement('li', 'compat-item ' + (chk.ok ? 'ok' : 'warn'));
    li.appendChild(makeElement('strong', '', (chk.ok ? '✓ ' : '! ') + chk.status));
    li.appendChild(makeElement('span', '', chk.text));
    checkList.appendChild(li);
  }
  summaryWrap.appendChild(checkList);

  var totalsBox = makeElement('div', 'builder-totals');
  var partsRow = makeElement('p', 'pay-row');
  partsRow.appendChild(makeElement('span', '', 'Selected Parts'));
  partsRow.appendChild(makeElement('strong', '', String(evalRes.count) + ' / ' + BUILDER_SLOTS.length));
  totalsBox.appendChild(partsRow);

  if (evalRes.savings > 0) {
    var saveRow = makeElement('p', 'pay-row');
    saveRow.appendChild(makeElement('span', '', 'Deal Savings'));
    saveRow.appendChild(makeElement('strong', '', '-' + formatPeso(evalRes.savings)));
    totalsBox.appendChild(saveRow);
  }

  var totalRow = makeElement('p', 'total-line', 'Build Total: ' + formatPeso(evalRes.total));
  totalsBox.appendChild(totalRow);
  summaryWrap.appendChild(totalsBox);

  var addBuildBtn = makeElement('button', 'btn green builder-add-btn', evalRes.count > 0 ? 'Add Full Build to Cart (' + evalRes.count + ')' : 'Select Parts First');
  addBuildBtn.type = 'button';
  addBuildBtn.disabled = evalRes.count === 0;
  addBuildBtn.onclick = function () {
    var added = 0;
    for (var b = 0; b < BUILDER_SLOTS.length; b++) {
      var part = chosen[BUILDER_SLOTS[b].key];
      if (part) {
        changeCartQty(part.id, 1);
        added++;
      }
    }
    if (added > 0) {
      launchShopConfetti();
      showToast('Added ' + added + ' PC build components to cart!');
    }
  };
  summaryWrap.appendChild(addBuildBtn);
}

function findProductMatchingText(needle) {
  var target = needle.toLowerCase();
  for (var i = 0; i < products.length; i++) {
    if (products[i].name.toLowerCase().indexOf(target) !== -1) return products[i].id;
  }
  return '';
}

function applyBuilderPreset(type) {
  if (type === 'gamer') {
    builderState.cpu = findProductMatchingText('ryzen 5 5600x');
    builderState.mobo = findProductMatchingText('b550m');
    builderState.ram = findProductMatchingText('ddr4 ram');
    builderState.gpu = findProductMatchingText('rtx 4060');
    builderState.storage = findProductMatchingText('nvme ssd');
    builderState.psu = findProductMatchingText('650w');
    builderState.cooler = findProductMatchingText('240mm');
    showToast('Loaded Ryzen RTX 4060 Gamer preset!');
  } else if (type === 'upgrade') {
    builderState.cpu = '';
    builderState.mobo = '';
    builderState.ram = findProductMatchingText('ddr4 ram');
    builderState.gpu = '';
    builderState.storage = findProductMatchingText('nvme ssd');
    builderState.psu = '';
    builderState.cooler = findProductMatchingText('240mm');
    showToast('Loaded Essentials Upgrade Kit!');
  } else {
    for (var key in builderState) builderState[key] = '';
    showToast('Cleared PC Builder picks.');
  }
  renderPcBuilder();
}

function drawShopWheelCanvas(canvas, angleRad) {
  var ctx = canvas.getContext('2d');
  var size = canvas.width;
  var cx = size / 2;
  var cy = size / 2;
  var radius = cx - 10;
  var sliceAngle = (Math.PI * 2) / SHOP_SPIN_SLICES.length;

  ctx.clearRect(0, 0, size, size);
  for (var i = 0; i < SHOP_SPIN_SLICES.length; i++) {
    var start = angleRad + i * sliceAngle;
    var end = start + sliceAngle;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = SHOP_SPIN_SLICES[i].color;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + sliceAngle / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#162642';
    ctx.font = '700 13px "Outfit", sans-serif';
    ctx.fillText(SHOP_SPIN_SLICES[i].label, radius - 16, 5);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();

  ctx.fillStyle = '#162642';
  ctx.font = '700 10px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WAIS', cx, cy + 4);
}

function applyVoucherCodeToCart(code, goToCart) {
  if (!code || !PROMO_CODES[code]) return;
  activePromoCode = code;
  var input = document.getElementById('promoInput');
  var msgEl = document.getElementById('promoMsg');
  if (input) input.value = code;
  if (msgEl) {
    msgEl.hidden = false;
    msgEl.className = 'promo-msg ok';
    msgEl.textContent = PROMO_CODES[code].label + '!';
  }
  try { sessionStorage.setItem('wais_won_promo', code); } catch (err) {}
  showCart();
  if (goToCart) showView('cart');
}

function applySavedSpinPromo() {
  try {
    var saved = sessionStorage.getItem('wais_won_promo');
    if (saved && PROMO_CODES[saved]) {
      applyVoucherCodeToCart(saved, false);
    }
  } catch (err) {}
}

function renderSpinBody() {
  var body = document.getElementById('spinBody');
  if (!body) return;
  body.textContent = '';

  if (!shopLastWon) {
    try {
      var raw = localStorage.getItem('wais_daily_spin');
      if (raw) shopLastWon = JSON.parse(raw);
    } catch (err) {}
  }

  var stage = makeElement('div', 'spin-stage');
  stage.appendChild(makeElement('div', 'spin-pointer', '▼'));
  var canvas = document.createElement('canvas');
  canvas.width = 290;
  canvas.height = 290;
  canvas.className = 'spin-canvas';
  drawShopWheelCanvas(canvas, shopSpinAngle);
  stage.appendChild(canvas);
  body.appendChild(stage);

  var info = makeElement('div', 'spin-info');
  info.appendChild(makeElement('p', 'muted', 'Spin to win an instant WAIS voucher and apply it straight to your Cart!'));

  var resultBox = makeElement('div', 'spin-result-box');
  if (shopLastWon) {
    resultBox.appendChild(makeElement('strong', '', 'Prize Ready: ' + shopLastWon.code + ' — ' + shopLastWon.title));
  } else {
    resultBox.appendChild(makeElement('span', 'muted', 'Tap Spin Now to test your luck.'));
  }
  info.appendChild(resultBox);

  var actions = makeElement('div', 'spin-actions');
  var spinBtn = makeElement('button', 'btn green', shopSpinBusy ? 'Spinning...' : 'Spin Now');
  spinBtn.type = 'button';
  spinBtn.disabled = shopSpinBusy;
  spinBtn.onclick = function () {
    if (shopSpinBusy) return;
    shopSpinBusy = true;
    spinBtn.disabled = true;
    spinBtn.textContent = 'Spinning...';

    var targetIdx = Math.floor(Math.random() * SHOP_SPIN_SLICES.length);
    var sliceAngle = (Math.PI * 2) / SHOP_SPIN_SLICES.length;
    var pointerAngle = -Math.PI / 2;
    var sliceCenter = targetIdx * sliceAngle + sliceAngle / 2;
    var baseTarget = pointerAngle - sliceCenter;
    var fullTurns = (Math.floor(shopSpinAngle / (Math.PI * 2)) + 5) * Math.PI * 2;
    var finalAngle = fullTurns + baseTarget;
    while (finalAngle <= shopSpinAngle + Math.PI * 4) {
      finalAngle += Math.PI * 2;
    }

    var startAngle = shopSpinAngle;
    var duration = prefersReducedMotionShop() ? 10 : 3000;
    var startTime = performance.now();

    function step(now) {
      var t = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      shopSpinAngle = startAngle + (finalAngle - startAngle) * eased;
      drawShopWheelCanvas(canvas, shopSpinAngle);
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        shopSpinBusy = false;
        var won = SHOP_SPIN_SLICES[targetIdx];
        shopLastWon = { code: won.code, title: won.title, date: new Date().toISOString().slice(0, 10) };
        try {
          localStorage.setItem('wais_daily_spin', JSON.stringify(shopLastWon));
          sessionStorage.setItem('wais_won_promo', won.code);
        } catch (err) {}
        applyVoucherCodeToCart(won.code, false);
        launchShopConfetti();
        showToast('Won voucher ' + won.code + ' (' + won.title + ')!');
        renderSpinBody();
      }
    }
    window.requestAnimationFrame(step);
  };
  actions.appendChild(spinBtn);

  if (shopLastWon) {
    var applyBtn = makeElement('button', 'btn', 'Apply to Cart');
    applyBtn.type = 'button';
    applyBtn.onclick = function () {
      applyVoucherCodeToCart(shopLastWon.code, true);
      closeSpinModal();
      showToast('Applied ' + shopLastWon.code + ' to your cart!');
    };
    actions.appendChild(applyBtn);
  }

  info.appendChild(actions);
  body.appendChild(info);
}

function openSpinModal() {
  var modal = document.getElementById('spinModal');
  if (!modal) return;
  renderSpinBody();
  modal.hidden = false;
}

function closeSpinModal() {
  var modal = document.getElementById('spinModal');
  if (modal) modal.hidden = true;
}

var densityBtns = document.querySelectorAll('#cardSpecsToggle [data-density]');
for (var db = 0; db < densityBtns.length; db++) {
  densityBtns[db].onclick = function () {
    cardDisplayMode = this.getAttribute('data-density');
    for (var k = 0; k < densityBtns.length; k++) {
      var isOn = densityBtns[k] === this;
      densityBtns[k].classList.toggle('active', isOn);
      densityBtns[k].setAttribute('aria-pressed', isOn ? 'true' : 'false');
    }
    showProducts();
  };
}

var openCompareBtn = document.getElementById('openCompareBtn');
if (openCompareBtn) openCompareBtn.onclick = function () { openCompareStudio(); };

var compareOpenNowBtn = document.getElementById('compareOpenNowBtn');
if (compareOpenNowBtn) compareOpenNowBtn.onclick = function () { openCompareStudio(); };

var openBuilderBtn = document.getElementById('openBuilderBtn');
if (openBuilderBtn) openBuilderBtn.onclick = function () { showView('builder'); };

var openSpinBtn = document.getElementById('openSpinBtn');
if (openSpinBtn) openSpinBtn.onclick = openSpinModal;

var cartSpinBtn = document.getElementById('cartSpinBtn');
if (cartSpinBtn) cartSpinBtn.onclick = openSpinModal;

var spinCloseBtn = document.getElementById('spinCloseBtn');
if (spinCloseBtn) spinCloseBtn.onclick = closeSpinModal;

var spinBackdrop = document.getElementById('spinBackdrop');
if (spinBackdrop) spinBackdrop.onclick = closeSpinModal;

var presetGamerBtn = document.getElementById('presetGamerBtn');
if (presetGamerBtn) presetGamerBtn.onclick = function () { applyBuilderPreset('gamer'); };

var presetUpgradeBtn = document.getElementById('presetUpgradeBtn');
if (presetUpgradeBtn) presetUpgradeBtn.onclick = function () { applyBuilderPreset('upgrade'); };

var builderClearBtn = document.getElementById('builderClearBtn');
if (builderClearBtn) builderClearBtn.onclick = function () { applyBuilderPreset('clear'); };

document.getElementById('compareClearBtn').onclick = clearCompare;
document.getElementById('compareCloseBtn').onclick = closeCompareModal;
document.getElementById('compareBackdrop').onclick = closeCompareModal;

var urlParams = new URLSearchParams(window.location.search);
var requestedCat = urlParams.get('cat');
if (requestedCat) {
  currentCategory = requestedCat;
}

checkShopAccess().then(function (ok) {
  if (ok) {
    if (window.location.hash === '#orders') {
      showView('orders');
    } else if (window.location.hash === '#builder') {
      showView('builder');
    } else if (window.location.hash === '#cart') {
      showView('cart');
    } else {
      showView('inventory');
    }
    showSavedOrders();
    loadProducts();
  }
});

if (!prefersReducedMotionShop()) {
  var shopBgRaf = 0;
  window.addEventListener('pointermove', function (e) {
    if (shopBgRaf) return;
    shopBgRaf = window.requestAnimationFrame(function () {
      shopBgRaf = 0;
      var x = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 20;
      var y = ((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 20;
      document.documentElement.style.setProperty('--bg-px', x.toFixed(1) + 'px');
      document.documentElement.style.setProperty('--bg-py', y.toFixed(1) + 'px');
    });
  }, { passive: true });
}
