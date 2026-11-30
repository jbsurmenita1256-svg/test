import './store.js';

var currentUser = null;

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function formatPeso(amount) {
  return '₱' + Math.round(amount).toLocaleString('en-PH');
}

function splitSemiList(text) {
  var parts = text.split(';');
  var clean = [];
  for (var i = 0; i < parts.length; i++) {
    var item = parts[i].trim();
    if (item !== '') clean.push(item);
  }
  return clean;
}

function showMyListings() {
  var listEl = document.getElementById('myListings');
  var emptyEl = document.getElementById('myListingsEmpty');
  listEl.textContent = '';

  var listings = window.WAISStore ? window.WAISStore.getSellerItems() : [];

  for (var i = 0; i < listings.length; i++) {
    var entry = listings[i];
    var li = document.createElement('li');

    var left = makeEl('div', 'seller-item-info');
    left.appendChild(makeEl('strong', '', entry.name));
    left.appendChild(makeEl('span', 'muted', entry.category + (entry.date ? ' · ' + entry.date : '')));

    var right = document.createElement('span');
    right.appendChild(makeEl('b', '', formatPeso(entry.price) + ' '));

    var remBtn = makeEl('button', 'btn', 'Remove');
    remBtn.type = 'button';
    remBtn.setAttribute('data-cat', entry.category);
    remBtn.setAttribute('data-name', entry.name);
    remBtn.setAttribute('data-price', String(entry.price));
    remBtn.onclick = function () {
      removeListing(
        this.getAttribute('data-cat'),
        this.getAttribute('data-name'),
        Number(this.getAttribute('data-price'))
      );
    };
    right.appendChild(remBtn);

    li.appendChild(left);
    li.appendChild(right);
    listEl.appendChild(li);
  }

  emptyEl.hidden = listings.length > 0;
}

async function removeListing(category, name, price) {
  var res = await window.WAISStore.removeSellerItem(category, name, price);
  var statusBox = document.getElementById('sellStatus');
  statusBox.hidden = false;
  if (res.ok) {
    statusBox.textContent = 'Listing removed from your store catalog.';
  } else {
    statusBox.textContent = res.error || 'Could not remove listing.';
  }
  showMyListings();
}

async function loadSellerPage() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  var locked = document.getElementById('sellerLocked');
  var panel = document.getElementById('sellerPanel');
  var accountEl = document.getElementById('sellerAccount');

  currentUser = window.WAISStore ? window.WAISStore.getSession() : null;

  if (!currentUser) {
    locked.hidden = false;
    panel.hidden = true;
    return;
  }

  locked.hidden = true;
  panel.hidden = false;
  var idPart = currentUser.role === 'admin' && currentUser.id ? ' · ' + currentUser.id : '';
  accountEl.textContent = 'Selling as: ' + currentUser.name + idPart + ' (' + currentUser.role + ')';
  showMyListings();
}

document.getElementById('sellForm').onsubmit = async function (e) {
  e.preventDefault();
  if (!currentUser) return;

  var category = document.getElementById('sellCategory').value;
  var name = document.getElementById('sellName').value.trim();
  var price = Number(document.getElementById('sellPrice').value);
  var condition = document.getElementById('sellCondition').value;
  var image = document.getElementById('sellImage').value.trim();
  var alt = document.getElementById('sellAlt').value.trim();
  var desc = document.getElementById('sellDesc').value.trim();
  var pros = splitSemiList(document.getElementById('sellPros').value);
  var cons = splitSemiList(document.getElementById('sellCons').value);

  if (name === '' || isNaN(price) || price <= 0) return;

  var res = await window.WAISStore.addSellerItem({
    category: category,
    name: name,
    price: price,
    condition: condition,
    image: image,
    alt: alt,
    description: desc,
    pros: pros,
    cons: cons
  });

  var statusBox = document.getElementById('sellStatus');
  statusBox.hidden = false;

  if (!res.ok) {
    statusBox.textContent = res.error || 'Could not post item.';
    return;
  }

  document.getElementById('sellForm').reset();
  statusBox.textContent = '"' + name + '" has been added to ' + category + ' and is live in the Shop!';
  showMyListings();
};

loadSellerPage();
