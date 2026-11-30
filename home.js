import './store.js';

var dealFiles = [
  { category: 'Laptop', desc: 'Portable work, school & creator laptops' },
  { category: 'Components', desc: 'RAM, NVMe SSDs, cables & fast chargers' },
  { category: 'Accessories', desc: 'Earbuds, smart watches, mice & audio' },
  { category: 'Gaming Consoles', desc: 'PS5, Xbox, Switch OLED & handhelds' }
];

var dealNames = [
  'pink slim 14', 'macbook air 13" m2', 'asus tuf gaming a15',
  'wireless earbuds', 'smart watch s2', '1 tb nvme ssd', 'geforce rtx 4060 8 gb gpu',
  '65w usb-c charger', '75% wireless mechanical keyboard', '27" ips 165hz gaming monitor',
  'over-ear headphones', 'bluetooth speaker', 'wireless mouse',
  'playstation 5 digital', 'xbox series s', 'nintendo switch oled',
  'steam deck oled', 'asus rog ally z1 extreme'
];
var dealPercents = [15, 8, 10, 20, 10, 25, 10, 30, 15, 12, 15, 20, 10, 10, 15, 12, 8, 10];

var dealProducts = [];
var allHomeProducts = [];
var categoryCounts = {};
var currentSessionUser = null;
var faqEntries = [];
var activeFaqTopic = 'All';
var FAQ_TOPICS = ['All', 'Warranties', 'Shipping', 'Store Policies'];
var homeToastTimer = null;
var activeHomeQuickItem = null;
var homeStickyDismissed = false;

var homeCompareState = {
  count: 3,
  focus: 'all',
  slotIds: []
};

var HOME_SPECS_MAP = {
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

function getHomeProductSpecs(item) {
  if (!item) return { battery: 'Standard', connectivity: 'Standard', weight: 'Standard', warranty: '1-year WAIS store warranty' };
  var key = (item.name || '').trim().toLowerCase();
  if (HOME_SPECS_MAP[key]) return HOME_SPECS_MAP[key];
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

var SPIN_SLICES = [
  { code: 'WAIS10', label: '10% OFF', title: '10% Extra Voucher', color: '#bae6fd' },
  { code: 'CUTE5', label: '5% OFF', title: '5% Pastel Perk', color: '#fbcfe8' },
  { code: 'SAVE100', label: '₱100 OFF', title: '₱100 Instant Discount', color: '#c7d2fe' },
  { code: 'FREESHIP', label: '₱100 SHIP', title: '₱100 Shipping Off', color: '#bbf7d0' },
  { code: 'WAIS10', label: 'LUCKY 10%', title: '10% Lucky Voucher', color: '#fde68a' },
  { code: 'CUTE5', label: 'BONUS 5%', title: '5% Bonus Discount', color: '#ddd6fe' }
];
var homeSpinAngle = 0;
var homeSpinBusy = false;
var homeLastWon = null;

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function formatPeso(amount) {
  return '₱' + Math.round(amount).toLocaleString('en-PH');
}

function getDiscountPercent(name) {
  var lower = name.toLowerCase();
  for (var i = 0; i < dealNames.length; i++) {
    if (dealNames[i] === lower) return dealPercents[i];
  }
  return 0;
}

function isSafeImageSrc(src) {
  if (!src) return false;
  var lower = src.trim().toLowerCase();
  if (lower.indexOf('javascript:') === 0 || lower.indexOf('data:') === 0) return false;
  return true;
}

function parseSimpleProducts(text, categoryName) {
  var lines = text.split('\r').join('').split('\n');
  var activeCategory = categoryName;
  var deals = [];
  var allItems = [];
  var current = null;
  var mode = '';

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (line === '' || line[0] === '#') continue;

    var lower = line.toLowerCase();
    if (lower.indexOf('categories:') === 0 || lower.indexOf('category:') === 0) {
      var parsedCat = line.split(':')[1].trim();
      if (parsedCat !== '') activeCategory = parsedCat;
      mode = '';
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

    if (line.indexOf('|') !== -1) {
      var parts = line.split('|');
      var name = parts[0].trim();
      var price = Number(parts[1].split('₱').join('').split(',').join('').trim());
      if (name !== '' && !isNaN(price)) {
        var pct = getDiscountPercent(name);
        mode = '';
        current = {
          id: activeCategory + '-' + i,
          name: name,
          price: price,
          category: activeCategory,
          image: '',
          alt: 'Image not yet added',
          discount: pct,
          pros: [],
          cons: [],
          description: activeCategory + ' favorite at WAIS!'
        };
        allItems.push(current);
        if (pct > 0) deals.push(current);
      }
    }
  }
  return { deals: deals, all: allItems, totalCount: allItems.length };
}

async function loadHomeDeals() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  dealProducts = [];
  allHomeProducts = [];
  categoryCounts = {};

  for (var i = 0; i < dealFiles.length; i++) {
    var entry = dealFiles[i];
    var text = window.WAISStore ? window.WAISStore.getCategoryText(entry.category) : '';

    if (text !== '') {
      var parsed = parseSimpleProducts(text, entry.category);
      categoryCounts[entry.category] = parsed.totalCount;
      for (var j = 0; j < parsed.deals.length; j++) {
        dealProducts.push(parsed.deals[j]);
      }
      for (var k = 0; k < parsed.all.length; k++) {
        allHomeProducts.push(parsed.all[k]);
      }
    } else {
      categoryCounts[entry.category] = 0;
    }
  }

  initHomeCompareDefaults();
  drawCategoryCards();
  drawTicker();
  drawAdsGrid();
  renderHomeCompareStudio();
  renderHomeStickyBar();
}

function isUserLoggedIn() {
  return currentSessionUser !== null;
}

function goToShopOrLogin(categoryName) {
  if (isUserLoggedIn()) {
    if (categoryName) {
      window.location.href = 'shop.html?cat=' + encodeURIComponent(categoryName);
    } else {
      window.location.href = 'shop.html';
    }
  } else {
    window.location.href = 'login.html';
  }
}

function makeCategoryIcon(cat) {
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '26');
  svg.setAttribute('height', '26');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  if (cat === 'Laptop') {
    path.setAttribute('d', 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9H4V6zm-2 11h20l-1.5 3h-17L2 17z');
  } else if (cat === 'Components') {
    path.setAttribute('d', 'M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m-2 6h2m14-6h2m-2 6h2M7 7h10v10H7V7z');
  } else if (cat === 'Accessories') {
    path.setAttribute('d', 'M4 13a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-1a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3M4 13v5a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H4');
  } else {
    path.setAttribute('d', 'M6 12h4m-2-2v4m7-3h.01M17 13h.01M6.5 7h11a4.5 4.5 0 0 1 4.4 5.4l-.8 3.6a2.5 2.5 0 0 1-4.3 1.1L15 15H9l-1.8 2.1A2.5 2.5 0 0 1 2.9 16l-.8-3.6A4.5 4.5 0 0 1 6.5 7z');
  }
  svg.appendChild(path);
  return svg;
}

function drawCategoryCards() {
  var grid = document.getElementById('homeCategoriesGrid');
  if (!grid) return;
  grid.textContent = '';

  for (var i = 0; i < dealFiles.length; i++) {
    (function (entry) {
      var card = makeEl('button', 'cat-card');
      card.type = 'button';
      card.onclick = function () {
        goToShopOrLogin(entry.category);
      };

      var iconWrap = makeEl('span', 'cat-icon');
      iconWrap.appendChild(makeCategoryIcon(entry.category));
      card.appendChild(iconWrap);

      var textBox = makeEl('span', 'cat-card-body');
      textBox.appendChild(makeEl('strong', '', entry.category));
      textBox.appendChild(makeEl('span', 'cat-card-desc', entry.desc));
      var count = categoryCounts[entry.category] || 0;
      textBox.appendChild(makeEl('span', 'cat-card-meta', count + ' products'));
      card.appendChild(textBox);

      grid.appendChild(card);
      attachHomeCardTilt(card);
    })(dealFiles[i]);
  }
}

function makeHomeDealThumb(item) {
  var thumb = makeEl('span', 'dthumb');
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

function makeHomeAdVisual(item) {
  var wrap = makeEl('div', 'ad-visual');
  var altText = item.alt || 'Image not yet added';
  var specs = getHomeProductSpecs(item);

  function showFallback() {
    wrap.textContent = '';
    wrap.appendChild(makeEl('div', 'ad-fallback', altText));
    wrap.appendChild(makeHomeHoverPreview(specs));
  }

  if (isSafeImageSrc(item.image)) {
    var img = document.createElement('img');
    img.className = 'ad-img';
    img.src = item.image;
    img.alt = altText;
    img.referrerPolicy = 'no-referrer';
    img.onerror = showFallback;
    wrap.appendChild(img);
    wrap.appendChild(makeHomeHoverPreview(specs));
  } else {
    showFallback();
  }

  return wrap;
}

function makeHomeHoverPreview(specs) {
  var bar = makeEl('div', 'hover-preview-bar');
  bar.appendChild(makeEl('span', '', 'Battery: ' + specs.battery));
  bar.appendChild(makeEl('span', '', 'Link: ' + specs.connectivity));
  bar.appendChild(makeEl('span', '', 'Weight: ' + specs.weight));
  return bar;
}

function getEffectiveHomePrice(item) {
  return item.discount > 0 ? Math.round(item.price * (1 - item.discount / 100)) : item.price;
}

function quickAddHomeItem(item) {
  if (!item) return;
  if (!isUserLoggedIn()) {
    showHomeToast('Sign in to add ' + item.name + ' to your cart!');
    setTimeout(function () { window.location.href = 'login.html'; }, 550);
    return;
  }
  try {
    var raw = sessionStorage.getItem('wais_cart');
    var cart = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(cart)) cart = [];
    var found = false;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i] && cart[i].id === item.id) {
        cart[i].qty = (Number(cart[i].qty) || 1) + 1;
        found = true;
        break;
      }
    }
    if (!found) cart.push({ id: item.id, qty: 1 });
    sessionStorage.setItem('wais_cart', JSON.stringify(cart));
    activeHomeQuickItem = item;
    renderHomeStickyBar();
    launchHomeConfetti();
    showHomeToast('Added ' + item.name + ' to cart!');
  } catch (err) {
    goToShopOrLogin(item.category);
  }
}

function makeHomeSpecAccordion(item) {
  var specs = getHomeProductSpecs(item);
  var wrap = makeEl('div', 'spec-accordion');
  var btn = makeEl('button', 'spec-acc-btn');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.appendChild(makeEl('span', '', 'Quick Specs & Details'));
  btn.appendChild(makeEl('span', 'spec-acc-chevron', '▾'));

  var panel = makeEl('div', 'spec-acc-panel');
  panel.hidden = true;
  var grid = makeEl('dl', 'mini-spec-list');

  var rows = [
    ['Battery', specs.battery],
    ['Connectivity', specs.connectivity],
    ['Weight', specs.weight],
    ['Warranty', specs.warranty]
  ];
  for (var r = 0; r < rows.length; r++) {
    var dt = makeEl('dt', '', rows[r][0]);
    var dd = makeEl('dd', '', rows[r][1]);
    grid.appendChild(dt);
    grid.appendChild(dd);
  }
  panel.appendChild(grid);

  if (item.pros && item.pros.length > 0) {
    var ul = makeEl('ul', 'mini-pros-list');
    for (var p = 0; p < Math.min(2, item.pros.length); p++) {
      ul.appendChild(makeEl('li', '', item.pros[p]));
    }
    panel.appendChild(ul);
  }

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

function drawTicker() {
  var track = document.getElementById('homeDealsTrack');
  track.textContent = '';

  for (var copy = 0; copy < 2; copy++) {
    for (var i = 0; i < dealProducts.length; i++) {
      (function (item) {
        var salePrice = Math.round(item.price * (1 - item.discount / 100));

        var btn = makeEl('button', 'deal');
        btn.type = 'button';
        btn.onclick = function () {
          goToShopOrLogin(item.category);
        };

        btn.appendChild(makeHomeDealThumb(item));

        var dtext = makeEl('span', 'dtext');
        dtext.appendChild(makeEl('b', '', item.name));
        var prices = makeEl('span');
        prices.appendChild(makeElementPriceOld(item.price));
        prices.appendChild(makeEl('strong', '', formatPeso(salePrice)));
        dtext.appendChild(prices);
        btn.appendChild(dtext);

        btn.appendChild(makeEl('span', 'badge', '-' + item.discount + '%'));
        track.appendChild(btn);
      })(dealProducts[i]);
    }
  }
}

function makeElementPriceOld(price) {
  return makeEl('s', '', formatPeso(price) + ' ');
}

function drawAdsGrid() {
  var grid = document.getElementById('homeAdsGrid');
  grid.textContent = '';

  var sortedDeals = dealProducts.slice().sort(function (a, b) {
    return b.discount - a.discount;
  });

  if (sortedDeals.length > 0 && !activeHomeQuickItem) {
    activeHomeQuickItem = sortedDeals[0];
  }

  var maxAds = 6;
  if (sortedDeals.length < maxAds) maxAds = sortedDeals.length;

  for (var i = 0; i < maxAds; i++) {
    (function (item) {
      var salePrice = getEffectiveHomePrice(item);
      var savedAmount = item.price - salePrice;

      var card = makeEl('article', 'ad-card');
      var topRow = makeEl('div', 'ad-card-top');
      topRow.appendChild(makeEl('span', 'ad-badge', item.discount + '% OFF'));
      topRow.appendChild(makeEl('span', 'ad-save-pill', 'Save ' + formatPeso(savedAmount)));
      card.appendChild(topRow);

      card.appendChild(makeHomeAdVisual(item));
      card.appendChild(makeEl('span', 'cat-label', item.category));
      card.appendChild(makeEl('h3', '', item.name));
      card.appendChild(makeEl('p', 'ad-desc', item.description));

      var priceRow = makeEl('div', 'ad-prices');
      priceRow.appendChild(makeEl('strong', '', formatPeso(salePrice)));
      priceRow.appendChild(makeEl('s', '', formatPeso(item.price)));
      card.appendChild(priceRow);

      card.appendChild(makeHomeSpecAccordion(item));

      var cta = makeEl('button', 'btn green', isUserLoggedIn() ? 'Quick Add to Cart' : 'Login to Grab Deal');
      cta.type = 'button';
      cta.onclick = function () {
        if (isUserLoggedIn()) {
          quickAddHomeItem(item);
        } else {
          goToShopOrLogin(item.category);
        }
      };
      card.appendChild(cta);

      card.addEventListener('pointerenter', function () {
        activeHomeQuickItem = item;
        renderHomeStickyBar();
      }, { passive: true });
      card.addEventListener('focusin', function () {
        activeHomeQuickItem = item;
        renderHomeStickyBar();
      });

      grid.appendChild(card);
      attachHomeCardTilt(card);
    })(sortedDeals[i]);
  }
}

function findHomeProductById(id) {
  for (var i = 0; i < allHomeProducts.length; i++) {
    if (allHomeProducts[i].id === id) return allHomeProducts[i];
  }
  return null;
}

function findHomeProductByName(name) {
  var lower = (name || '').toLowerCase();
  for (var i = 0; i < allHomeProducts.length; i++) {
    if (allHomeProducts[i].name.toLowerCase() === lower) return allHomeProducts[i];
  }
  return null;
}

function initHomeCompareDefaults() {
  if (allHomeProducts.length === 0) return;
  if (homeCompareState.slotIds.length === 3) return;
  var preferred = ['Wireless Earbuds', 'Smart Watch S2', '65W USB-C Charger'];
  var ids = [];
  for (var i = 0; i < preferred.length; i++) {
    var match = findHomeProductByName(preferred[i]);
    if (match) ids.push(match.id);
  }
  for (var j = 0; ids.length < 3 && j < allHomeProducts.length; j++) {
    if (ids.indexOf(allHomeProducts[j].id) === -1) ids.push(allHomeProducts[j].id);
  }
  homeCompareState.slotIds = ids;
}

function applyHomeComparePreset(names, count) {
  var nextIds = [];
  for (var i = 0; i < names.length; i++) {
    var found = findHomeProductByName(names[i]);
    if (found) nextIds.push(found.id);
  }
  for (var j = 0; nextIds.length < 3 && j < allHomeProducts.length; j++) {
    if (nextIds.indexOf(allHomeProducts[j].id) === -1) nextIds.push(allHomeProducts[j].id);
  }
  homeCompareState.slotIds = nextIds;
  if (count) homeCompareState.count = count;
  renderHomeCompareStudio();
}

function renderHomeCompareStudio() {
  var container = document.getElementById('homeCompareStudio');
  if (!container) return;
  container.textContent = '';

  if (allHomeProducts.length === 0) {
    container.appendChild(makeEl('p', 'empty', 'Loading catalog specs...'));
    return;
  }

  var controls = makeEl('div', 'compare-controls-bar');

  var countGroup = makeEl('div', 'segmented-toggle');
  countGroup.setAttribute('role', 'group');
  countGroup.setAttribute('aria-label', 'Number of items to compare');
  [2, 3].forEach(function (cnt) {
    var btn = makeEl('button', 'seg-btn' + (homeCompareState.count === cnt ? ' active' : ''), cnt + ' Items');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', homeCompareState.count === cnt ? 'true' : 'false');
    btn.onclick = function () {
      homeCompareState.count = cnt;
      renderHomeCompareStudio();
    };
    countGroup.appendChild(btn);
  });
  controls.appendChild(countGroup);

  var focusGroup = makeEl('div', 'segmented-toggle');
  focusGroup.setAttribute('role', 'group');
  focusGroup.setAttribute('aria-label', 'Specification filter');
  [
    { key: 'all', label: 'All Specs' },
    { key: 'power', label: 'Battery & Connectivity' },
    { key: 'portable', label: 'Weight & Price' }
  ].forEach(function (f) {
    var btn = makeEl('button', 'seg-btn' + (homeCompareState.focus === f.key ? ' active' : ''), f.label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', homeCompareState.focus === f.key ? 'true' : 'false');
    btn.onclick = function () {
      homeCompareState.focus = f.key;
      renderHomeCompareStudio();
    };
    focusGroup.appendChild(btn);
  });
  controls.appendChild(focusGroup);

  var presets = makeEl('div', 'compare-presets');
  [
    { label: 'Earbuds · Watch · Charger', names: ['Wireless Earbuds', 'Smart Watch S2', '65W USB-C Charger'], count: 3 },
    { label: 'Ultralight Laptops', names: ['HP Pavilion Aero 13', 'MacBook Air 13" M2', 'Pink Slim 14'], count: 3 },
    { label: 'Handhelds', names: ['Nintendo Switch OLED', 'Steam Deck OLED', 'ASUS ROG Ally Z1 Extreme'], count: 3 }
  ].forEach(function (preset) {
    var pbtn = makeEl('button', 'btn', preset.label);
    pbtn.type = 'button';
    pbtn.onclick = function () { applyHomeComparePreset(preset.names, preset.count); };
    presets.appendChild(pbtn);
  });
  controls.appendChild(presets);
  container.appendChild(controls);

  var visibleCount = homeCompareState.count === 2 ? 2 : 3;
  var activeItems = [];
  var lowestPrice = Infinity;
  for (var s = 0; s < visibleCount; s++) {
    var item = findHomeProductById(homeCompareState.slotIds[s]) || allHomeProducts[s % allHomeProducts.length];
    activeItems.push(item);
    var eff = getEffectiveHomePrice(item);
    if (eff < lowestPrice) lowestPrice = eff;
  }

  var grid = makeEl('div', 'spec-compare-grid cols-' + visibleCount);
  for (var c = 0; c < visibleCount; c++) {
    (function (slotIdx, item) {
      var specs = getHomeProductSpecs(item);
      var salePrice = getEffectiveHomePrice(item);
      var card = makeEl('article', 'spec-col-card');

      var select = makeEl('select', 'dropdown spec-col-select');
      select.setAttribute('aria-label', 'Select item ' + (slotIdx + 1) + ' to compare');
      for (var o = 0; o < allHomeProducts.length; o++) {
        var optItem = allHomeProducts[o];
        var opt = document.createElement('option');
        opt.value = optItem.id;
        opt.textContent = optItem.name + ' (' + formatPeso(getEffectiveHomePrice(optItem)) + ')';
        if (optItem.id === item.id) opt.selected = true;
        select.appendChild(opt);
      }
      select.onchange = function () {
        homeCompareState.slotIds[slotIdx] = this.value;
        var chosen = findHomeProductById(this.value);
        if (chosen) {
          activeHomeQuickItem = chosen;
          renderHomeStickyBar();
        }
        renderHomeCompareStudio();
      };
      card.appendChild(select);

      card.appendChild(makeHomeAdVisual(item));
      card.appendChild(makeEl('span', 'cat-label', item.category));

      var title = makeEl('h3', '', item.name);
      card.appendChild(title);

      var priceRow = makeEl('div', 'ad-prices');
      priceRow.appendChild(makeEl('strong', '', formatPeso(salePrice)));
      if (item.discount > 0) priceRow.appendChild(makeEl('s', '', formatPeso(item.price)));
      if (salePrice === lowestPrice) {
        priceRow.appendChild(makeEl('span', 'spec-best-tag', 'Best Price'));
      }
      card.appendChild(priceRow);

      var rowsBox = makeEl('div', 'spec-rows');
      var specEntries = [
        { key: 'battery', group: 'power', label: 'Battery Life', val: specs.battery },
        { key: 'connectivity', group: 'power', label: 'Connectivity', val: specs.connectivity },
        { key: 'weight', group: 'portable', label: 'Weight', val: specs.weight },
        { key: 'price', group: 'portable', label: 'Price', val: formatPeso(salePrice) + (item.discount > 0 ? ' (' + item.discount + '% off)' : '') }
      ];

      for (var r = 0; r < specEntries.length; r++) {
        var rowInfo = specEntries[r];
        if (homeCompareState.focus !== 'all' && rowInfo.group !== homeCompareState.focus) continue;
        var row = makeEl('div', 'spec-row');
        row.appendChild(makeEl('span', 'spec-row-label', rowInfo.label));
        row.appendChild(makeEl('strong', 'spec-row-val', rowInfo.val));
        rowsBox.appendChild(row);
      }
      card.appendChild(rowsBox);

      card.appendChild(makeHomeSpecAccordion(item));

      var actionBtn = makeEl('button', 'btn green', isUserLoggedIn() ? 'Quick Add +1' : 'Login to Buy');
      actionBtn.type = 'button';
      actionBtn.onclick = function () { quickAddHomeItem(item); };
      card.appendChild(actionBtn);

      card.addEventListener('pointerenter', function () {
        activeHomeQuickItem = item;
        renderHomeStickyBar();
      }, { passive: true });

      grid.appendChild(card);
    })(c, activeItems[c]);
  }
  container.appendChild(grid);
}

function renderHomeStickyBar() {
  var bar = document.getElementById('homeStickyBar');
  if (!bar) return;
  if (homeStickyDismissed || !activeHomeQuickItem || window.scrollY < 340) {
    bar.hidden = true;
    return;
  }

  bar.textContent = '';
  bar.hidden = false;

  var item = activeHomeQuickItem;
  var salePrice = getEffectiveHomePrice(item);

  var left = makeEl('div', 'sticky-bar-info');
  left.appendChild(makeHomeDealThumb(item));
  var meta = makeEl('div', 'sticky-bar-meta');
  meta.appendChild(makeEl('strong', '', item.name));
  meta.appendChild(makeEl('span', '', formatPeso(salePrice) + ' · ' + getHomeProductSpecs(item).battery));
  left.appendChild(meta);
  bar.appendChild(left);

  var right = makeEl('div', 'sticky-bar-actions');
  var addBtn = makeEl('button', 'btn green', isUserLoggedIn() ? 'Quick Add +1' : 'Login to Buy');
  addBtn.type = 'button';
  addBtn.onclick = function () { quickAddHomeItem(item); };
  right.appendChild(addBtn);

  var cmpLink = makeEl('a', 'btn', 'Compare Specs');
  cmpLink.href = '#spec-compare';
  right.appendChild(cmpLink);

  var closeBtn = makeEl('button', 'btn sticky-close-btn', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Hide quick-add bar');
  closeBtn.onclick = function () {
    homeStickyDismissed = true;
    bar.hidden = true;
  };
  right.appendChild(closeBtn);

  bar.appendChild(right);
}

async function updateMainPageAuth() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  currentSessionUser = window.WAISStore ? window.WAISStore.getSession() : null;

  var navAccess = document.getElementById('navAccessLink');
  var navShop = document.getElementById('navShopBtn');
  var navAdmin = document.getElementById('navAdminBtn');
  var faqManageBtn = document.getElementById('faqManageBtn');
  var heroControls = document.getElementById('heroAuthControls');
  var gateTitle = document.getElementById('gateTitle');
  var gateText = document.getElementById('gateText');
  var gateActions = document.getElementById('gateActions');

  if (!currentSessionUser) return;

  var user = currentSessionUser;
  navAccess.textContent = 'Account (' + user.name + ')';
  navAccess.href = 'account.html';
  navShop.hidden = false;
  if (user.role === 'admin') {
    navAdmin.hidden = false;
    if (faqManageBtn) faqManageBtn.hidden = false;
  }

  heroControls.textContent = '';
  var enterBtn = makeEl('a', 'btn green', 'Enter Shop');
  enterBtn.href = 'shop.html';
  heroControls.appendChild(enterBtn);

  var acctBtn = makeEl('a', 'btn', 'My Account');
  acctBtn.href = 'account.html';
  heroControls.appendChild(acctBtn);

  if (user.role === 'admin') {
    var adminBtn = makeEl('a', 'btn', 'Open Admin Editor');
    adminBtn.href = 'admin.html';
    heroControls.appendChild(adminBtn);
  }

  gateTitle.textContent = 'Welcome back, ' + user.name + '!';
  gateText.textContent = 'You are logged in (' + user.role + '). Visit the shop or manage your account profile and order history.';
  gateActions.textContent = '';
  var shopLink = makeEl('a', 'btn green', 'Go to Shop');
  shopLink.href = 'shop.html';
  gateActions.appendChild(shopLink);
  var acctLink = makeEl('a', 'btn', 'My Account');
  acctLink.href = 'account.html';
  gateActions.appendChild(acctLink);

  var contactNameInput = document.getElementById('contactName');
  var contactEmailInput = document.getElementById('contactEmail');
  if (contactNameInput && !contactNameInput.value) contactNameInput.value = user.name || '';
  if (contactEmailInput && !contactEmailInput.value && user.email && user.email.indexOf('@') !== -1) {
    contactEmailInput.value = user.email;
  }
}

function getFaqTopicClass(topic) {
  if (topic === 'Warranties') return 'faq-topic-tag topic-warranty';
  if (topic === 'Shipping') return 'faq-topic-tag topic-shipping';
  return 'faq-topic-tag topic-policy';
}

function drawFaqFilters() {
  var wrap = document.getElementById('faqFilters');
  if (!wrap) return;
  wrap.textContent = '';

  for (var i = 0; i < FAQ_TOPICS.length; i++) {
    (function (topic) {
      var count = 0;
      if (topic === 'All') {
        count = faqEntries.length;
      } else {
        for (var j = 0; j < faqEntries.length; j++) {
          if (faqEntries[j].topic === topic) count++;
        }
      }
      var btn = makeEl('button', 'cat-pill' + (activeFaqTopic === topic ? ' active' : ''), topic + ' (' + count + ')');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', activeFaqTopic === topic ? 'true' : 'false');
      btn.onclick = function () {
        activeFaqTopic = topic;
        drawFaqFilters();
        drawFaqList();
      };
      wrap.appendChild(btn);
    })(FAQ_TOPICS[i]);
  }
}

function drawFaqList() {
  var list = document.getElementById('homeFaqList');
  if (!list) return;
  list.textContent = '';

  var filtered = [];
  for (var i = 0; i < faqEntries.length; i++) {
    if (activeFaqTopic === 'All' || faqEntries[i].topic === activeFaqTopic) {
      filtered.push(faqEntries[i]);
    }
  }

  if (filtered.length === 0) {
    list.appendChild(makeEl('p', 'empty', 'No frequently asked questions published for this topic yet.'));
    return;
  }

  for (var j = 0; j < filtered.length; j++) {
    var faq = filtered[j];
    var details = makeEl('details', 'faq-item');
    if (j === 0) details.open = true;

    var summary = makeEl('summary', 'faq-summary');
    summary.appendChild(makeEl('span', getFaqTopicClass(faq.topic), faq.topic));
    summary.appendChild(makeEl('span', 'faq-q-text', faq.question));
    details.appendChild(summary);

    details.appendChild(makeEl('p', 'faq-answer', faq.answer));
    list.appendChild(details);
  }
}

async function loadHomeFaqs() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  faqEntries = window.WAISStore ? window.WAISStore.getFaqs() : [];
  drawFaqFilters();
  drawFaqList();
}

function showHomeToast(message) {
  var toast = document.getElementById('homeToast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  toast.classList.add('show');
  if (homeToastTimer) clearTimeout(homeToastTimer);
  homeToastTimer = setTimeout(function () {
    toast.classList.remove('show');
    toast.hidden = true;
  }, 2600);
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function attachHomeCardTilt(el) {
  if (!el || prefersReducedMotion()) return;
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
      var rx = (-py * 6).toFixed(2);
      var ry = (px * 7).toFixed(2);
      el.style.transform = 'perspective(900px) translateY(-4px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    });
  }, { passive: true });

  el.addEventListener('pointerleave', function () {
    el.style.transform = '';
  });
}

function launchHomeConfetti() {
  if (prefersReducedMotion()) return;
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
      y: canvas.height * 0.35 + (Math.random() - 0.5) * 80,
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

function drawWheelCanvas(canvas, angleRad) {
  var ctx = canvas.getContext('2d');
  var size = canvas.width;
  var cx = size / 2;
  var cy = size / 2;
  var radius = cx - 10;
  var sliceAngle = (Math.PI * 2) / SPIN_SLICES.length;

  ctx.clearRect(0, 0, size, size);
  for (var i = 0; i < SPIN_SLICES.length; i++) {
    var start = angleRad + i * sliceAngle;
    var end = start + sliceAngle;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = SPIN_SLICES[i].color;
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
    ctx.fillText(SPIN_SLICES[i].label, radius - 16, 5);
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

function loadSavedSpinPrize() {
  try {
    var raw = localStorage.getItem('wais_daily_spin');
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function renderHomeSpinBody() {
  var body = document.getElementById('homeSpinBody');
  if (!body) return;
  body.textContent = '';

  if (!homeLastWon) homeLastWon = loadSavedSpinPrize();

  var stage = makeEl('div', 'spin-stage');
  stage.appendChild(makeEl('div', 'spin-pointer', '▼'));

  var canvas = document.createElement('canvas');
  canvas.width = 290;
  canvas.height = 290;
  canvas.className = 'spin-canvas';
  drawWheelCanvas(canvas, homeSpinAngle);
  stage.appendChild(canvas);
  body.appendChild(stage);

  var info = makeEl('div', 'spin-info');
  info.appendChild(makeEl('p', 'muted', 'Spin the pastel wheel to unlock a real WAIS promo voucher for your cart!'));

  var resultBox = makeEl('div', 'spin-result-box');
  if (homeLastWon) {
    resultBox.appendChild(makeEl('strong', '', 'Prize Ready: ' + homeLastWon.code + ' — ' + homeLastWon.title));
  } else {
    resultBox.appendChild(makeEl('span', 'muted', 'Tap Spin Now to reveal your voucher code.'));
  }
  info.appendChild(resultBox);

  var actions = makeEl('div', 'spin-actions');
  var spinBtn = makeEl('button', 'btn green', homeSpinBusy ? 'Spinning...' : 'Spin Now');
  spinBtn.type = 'button';
  spinBtn.disabled = homeSpinBusy;
  spinBtn.onclick = function () {
    if (homeSpinBusy) return;
    homeSpinBusy = true;
    spinBtn.disabled = true;
    spinBtn.textContent = 'Spinning...';

    var targetIdx = Math.floor(Math.random() * SPIN_SLICES.length);
    var sliceAngle = (Math.PI * 2) / SPIN_SLICES.length;
    var pointerAngle = -Math.PI / 2;
    var sliceCenter = targetIdx * sliceAngle + sliceAngle / 2;
    var baseTarget = pointerAngle - sliceCenter;
    var fullTurns = (Math.floor(homeSpinAngle / (Math.PI * 2)) + 5) * Math.PI * 2;
    var finalAngle = fullTurns + baseTarget;
    while (finalAngle <= homeSpinAngle + Math.PI * 4) {
      finalAngle += Math.PI * 2;
    }

    var startAngle = homeSpinAngle;
    var duration = prefersReducedMotion() ? 10 : 3000;
    var startTime = performance.now();

    function step(now) {
      var t = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      homeSpinAngle = startAngle + (finalAngle - startAngle) * eased;
      drawWheelCanvas(canvas, homeSpinAngle);
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        homeSpinBusy = false;
        var won = SPIN_SLICES[targetIdx];
        homeLastWon = { code: won.code, title: won.title, date: new Date().toISOString().slice(0, 10) };
        try {
          localStorage.setItem('wais_daily_spin', JSON.stringify(homeLastWon));
          sessionStorage.setItem('wais_won_promo', won.code);
        } catch (err) {}
        launchHomeConfetti();
        showHomeToast('Won voucher ' + won.code + ' (' + won.title + ')!');
        renderHomeSpinBody();
      }
    }
    window.requestAnimationFrame(step);
  };
  actions.appendChild(spinBtn);

  if (homeLastWon) {
    var applyBtn = makeEl('button', 'btn', isUserLoggedIn() ? 'Use in Shop Cart' : 'Login to Redeem');
    applyBtn.type = 'button';
    applyBtn.onclick = function () {
      try { sessionStorage.setItem('wais_won_promo', homeLastWon.code); } catch (err) {}
      if (isUserLoggedIn()) {
        window.location.href = 'shop.html#cart';
      } else {
        window.location.href = 'login.html';
      }
    };
    actions.appendChild(applyBtn);
  }

  info.appendChild(actions);
  body.appendChild(info);
}

function openHomeSpinModal() {
  var modal = document.getElementById('homeSpinModal');
  if (!modal) return;
  renderHomeSpinBody();
  modal.hidden = false;
}

function closeHomeSpinModal() {
  var modal = document.getElementById('homeSpinModal');
  if (modal) modal.hidden = true;
}

var homeOpenSpinBtn = document.getElementById('homeOpenSpinBtn');
if (homeOpenSpinBtn) homeOpenSpinBtn.onclick = openHomeSpinModal;

var homeSpinCloseBtn = document.getElementById('homeSpinCloseBtn');
if (homeSpinCloseBtn) homeSpinCloseBtn.onclick = closeHomeSpinModal;

var homeSpinBackdrop = document.getElementById('homeSpinBackdrop');
if (homeSpinBackdrop) homeSpinBackdrop.onclick = closeHomeSpinModal;

var contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.onsubmit = async function (e) {
    e.preventDefault();
    var nameEl = document.getElementById('contactName');
    var emailEl = document.getElementById('contactEmail');
    var topicEl = document.getElementById('contactTopic');
    var msgEl = document.getElementById('contactMessage');
    var statusEl = document.getElementById('contactStatus');

    if (window.WAISStore && !window.WAISStore.getSession()) {
      var authRes = await window.WAISStore.loginWithGoogle();
      if (!authRes.ok) {
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.className = 'status-box err';
          statusEl.textContent = authRes.error || 'Please sign in with Google to send a message.';
        }
        return;
      }
      await updateMainPageAuth();
    }

    var res = window.WAISStore
      ? await window.WAISStore.sendContactMessage({
          name: nameEl ? nameEl.value : '',
          email: emailEl ? emailEl.value : '',
          topic: topicEl ? topicEl.value : 'General Inquiry',
          message: msgEl ? msgEl.value : ''
        })
      : { ok: false, error: 'Store is unavailable right now.' };

    var msgRef = res && res.entry ? res.entry.id : '';
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.className = res.ok ? 'status-box ok' : 'status-box err';
      statusEl.textContent = res.ok
        ? 'Thank you! Your message (' + msgRef + ') has been sent to WAIS Support.'
        : (res.error || 'Could not send message.');
    }

    if (res.ok) {
      if (msgEl) msgEl.value = '';
      showHomeToast('Message sent (' + msgRef + ')!');
    }
  };
}

updateMainPageAuth().then(function () {
  loadHomeDeals();
  loadHomeFaqs();
});

window.addEventListener('scroll', renderHomeStickyBar, { passive: true });

if (!prefersReducedMotion()) {
  var homeBgRaf = 0;
  window.addEventListener('pointermove', function (e) {
    if (homeBgRaf) return;
    homeBgRaf = window.requestAnimationFrame(function () {
      homeBgRaf = 0;
      var x = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 22;
      var y = ((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 22;
      document.documentElement.style.setProperty('--bg-px', x.toFixed(1) + 'px');
      document.documentElement.style.setProperty('--bg-py', y.toFixed(1) + 'px');
    });
  }, { passive: true });
}
