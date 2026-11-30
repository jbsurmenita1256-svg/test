import './store.js';

var VALID_TABLES = ['Laptop', 'Components', 'Accessories', 'Gaming Consoles', 'Users', 'Orders', 'Reviews', 'FAQs', 'Messages'];

var FAQ_TOPICS = ['Warranties', 'Shipping', 'Store Policies'];
var MSG_STATUSES = ['Open', 'Resolved'];
var ORDER_STATUSES = ['Paid', 'Shipped', 'Delivered', 'Cancelled'];
var currentTable = 'Laptop';
var rows = [];

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function showStatus(text) {
  var box = document.getElementById('adminStatus');
  box.hidden = false;
  box.textContent = text;
}

function countSemiParts(val) {
  var parts = String(val || '').split(';');
  var count = 0;
  for (var i = 0; i < parts.length; i++) {
    if (parts[i].trim() !== '') count++;
  }
  return count;
}

function updateNewFormRatioBadge() {
  var badge = document.getElementById('newPcRatioBadge');
  var prosEl = document.getElementById('newPros');
  var consEl = document.getElementById('newCons');
  if (!badge || !prosEl || !consEl) return;
  var p = countSemiParts(prosEl.value);
  var c = countSemiParts(consEl.value);
  badge.textContent = 'Pros : Cons Ratio · ' + p + ' : ' + c + ' (1:1 Split)';
}

function parseProductRows(text) {
  var lines = text.split('\r').join('').split('\n');
  var list = [];
  var current = null;
  var mode = '';

  function saveCurrent() {
    if (current === null) return;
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

    if (line.indexOf('|') !== -1) {
      var parts = line.split('|');
      var name = parts[0].trim();
      var price = Number(parts[1].split('₱').join('').split(',').join('').trim());
      if (name !== '' && !isNaN(price)) {
        saveCurrent();
        current = {
          name: name,
          price: price,
          image: '',
          alt: '',
          date: '',
          description: '',
          pros: [],
          cons: []
        };
      }
    }
  }
  saveCurrent();
  return list;
}

async function loadTable() {
  if (!window.WAISStore) return;

  if (currentTable === 'Users') {
    rows = window.WAISStore.getUsersSafe();
  } else if (currentTable === 'Orders') {
    rows = window.WAISStore.getOrders();
  } else if (currentTable === 'Reviews') {
    rows = window.WAISStore.getReviews();
  } else if (currentTable === 'FAQs') {
    rows = window.WAISStore.getFaqs();
  } else if (currentTable === 'Messages') {
    rows = window.WAISStore.getContactMessages();
  } else {
    rows = parseProductRows(window.WAISStore.getCategoryText(currentTable));
  }

  drawTable();
}

function drawTable() {
  var head = document.getElementById('tableHead');
  var body = document.getElementById('tableBody');
  var prodForm = document.getElementById('addProductForm');
  var userForm = document.getElementById('addUserForm');
  var faqForm = document.getElementById('addFaqForm');

  head.textContent = '';
  body.textContent = '';

  if (currentTable === 'Users') {
    prodForm.hidden = true;
    userForm.hidden = false;
    if (faqForm) faqForm.hidden = true;

    var hr = document.createElement('tr');
    hr.appendChild(makeEl('th', '', 'User ID'));
    hr.appendChild(makeEl('th', '', 'Username / Email'));
    hr.appendChild(makeEl('th', '', 'Name'));
    hr.appendChild(makeEl('th', '', 'Role'));
    hr.appendChild(makeEl('th', '', 'Action'));
    head.appendChild(hr);

    for (var i = 0; i < rows.length; i++) {
      var u = rows[i];
      var tr = document.createElement('tr');
      tr.appendChild(makeEl('td', '', u.id || '—'));
      tr.appendChild(makeEl('td', '', u.email));
      tr.appendChild(makeEl('td', '', u.name));

      var roleTd = document.createElement('td');
      var roleSel = makeEl('select', 'cell-input');
      roleSel.setAttribute('data-idx', i);
      roleSel.appendChild(makeEl('option', '', 'customer'));
      roleSel.appendChild(makeEl('option', '', 'admin'));
      roleSel.value = u.role;
      roleSel.onchange = function () {
        rows[Number(this.getAttribute('data-idx'))].role = this.value;
      };
      roleTd.appendChild(roleSel);
      tr.appendChild(roleTd);

      tr.appendChild(makeEl('td', 'muted', 'Google Auth'));
      body.appendChild(tr);
    }
    return;
  }

  if (currentTable === 'Orders') {
    prodForm.hidden = true;
    userForm.hidden = true;
    if (faqForm) faqForm.hidden = true;

    var ohr = document.createElement('tr');
    ohr.appendChild(makeEl('th', '', 'Order ID'));
    ohr.appendChild(makeEl('th', '', 'Buyer'));
    ohr.appendChild(makeEl('th', '', 'Date'));
    ohr.appendChild(makeEl('th', '', 'Method'));
    ohr.appendChild(makeEl('th', '', 'Total (₱)'));
    ohr.appendChild(makeEl('th', 'col-desc', 'Items'));
    ohr.appendChild(makeEl('th', '', 'Status'));
    head.appendChild(ohr);

    for (var oi = 0; oi < rows.length; oi++) {
      var ord = rows[oi];
      var otr = document.createElement('tr');
      otr.appendChild(makeEl('td', '', ord.orderId || '—'));
      otr.appendChild(makeEl('td', '', ord.buyerName || '—'));
      otr.appendChild(makeEl('td', '', ord.date || '—'));
      otr.appendChild(makeEl('td', '', (ord.method || '') + (ord.refNo ? ' · ' + ord.refNo : '')));
      otr.appendChild(makeEl('td', '', '₱' + Math.round(Number(ord.total) || 0).toLocaleString('en-PH')));
      otr.appendChild(makeEl('td', 'col-desc', ord.items || '—'));

      var ordStatusTd = document.createElement('td');
      var ordSel = makeEl('select', 'cell-input');
      ordSel.setAttribute('data-idx', oi);
      for (var os = 0; os < ORDER_STATUSES.length; os++) {
        ordSel.appendChild(makeEl('option', '', ORDER_STATUSES[os]));
      }
      ordSel.value = ORDER_STATUSES.indexOf(ord.status) !== -1 ? ord.status : 'Paid';
      ordSel.onchange = function () {
        rows[Number(this.getAttribute('data-idx'))].status = this.value;
      };
      ordStatusTd.appendChild(ordSel);
      otr.appendChild(ordStatusTd);

      body.appendChild(otr);
    }
    return;
  }

  if (currentTable === 'Reviews') {
    prodForm.hidden = true;
    userForm.hidden = true;
    if (faqForm) faqForm.hidden = true;

    var rhr = document.createElement('tr');
    rhr.appendChild(makeEl('th', '', 'Review ID'));
    rhr.appendChild(makeEl('th', '', 'Product'));
    rhr.appendChild(makeEl('th', '', 'Reviewer'));
    rhr.appendChild(makeEl('th', '', 'Rating'));
    rhr.appendChild(makeEl('th', 'col-desc', 'Comment'));
    rhr.appendChild(makeEl('th', 'col-date', 'Date'));
    head.appendChild(rhr);

    for (var ri = 0; ri < rows.length; ri++) {
      var rev = rows[ri];
      var rtr = document.createElement('tr');
      rtr.appendChild(makeEl('td', '', rev.reviewId || '—'));
      rtr.appendChild(makeEl('td', '', rev.productName || '—'));
      rtr.appendChild(makeEl('td', '', rev.userName || '—'));
      rtr.appendChild(makeEl('td', '', String(rev.rating || 5) + ' / 5'));
      rtr.appendChild(makeEl('td', 'col-desc', rev.comment || '—'));
      rtr.appendChild(makeEl('td', 'col-date', rev.date || '—'));
      body.appendChild(rtr);
    }
    return;
  }

  if (currentTable === 'FAQs') {
    prodForm.hidden = true;
    userForm.hidden = true;
    if (faqForm) faqForm.hidden = false;

    var fhr = document.createElement('tr');
    fhr.appendChild(makeEl('th', '', 'FAQ ID'));
    fhr.appendChild(makeEl('th', '', 'Topic'));
    fhr.appendChild(makeEl('th', '', 'Question'));
    fhr.appendChild(makeEl('th', '', 'Answer'));
    fhr.appendChild(makeEl('th', '', 'Updated'));
    fhr.appendChild(makeEl('th', '', 'Action'));
    head.appendChild(fhr);

    for (var fi = 0; fi < rows.length; fi++) {
      var faq = rows[fi];
      var ftr = document.createElement('tr');
      ftr.appendChild(makeEl('td', '', faq.id || 'New'));

      var topicTd = document.createElement('td');
      var topicSel = makeEl('select', 'cell-input');
      topicSel.setAttribute('data-idx', fi);
      for (var t = 0; t < FAQ_TOPICS.length; t++) {
        topicSel.appendChild(makeEl('option', '', FAQ_TOPICS[t]));
      }
      topicSel.value = FAQ_TOPICS.indexOf(faq.topic) !== -1 ? faq.topic : 'Store Policies';
      topicSel.onchange = function () {
        rows[Number(this.getAttribute('data-idx'))].topic = this.value;
      };
      topicTd.appendChild(topicSel);
      ftr.appendChild(topicTd);

      ftr.appendChild(makeCellInput(fi, 'question', 'text', faq.question || ''));

      var ansTd = document.createElement('td');
      var ansArea = makeEl('textarea', 'cell-input cell-textarea');
      ansArea.rows = 2;
      ansArea.value = faq.answer || '';
      ansArea.setAttribute('data-idx', fi);
      ansArea.oninput = function () {
        rows[Number(this.getAttribute('data-idx'))].answer = this.value;
      };
      ansTd.appendChild(ansArea);
      ftr.appendChild(ansTd);

      ftr.appendChild(makeEl('td', '', faq.date || '—'));

      var faqActTd = document.createElement('td');
      var faqDelBtn = makeEl('button', 'btn', 'Delete');
      faqDelBtn.type = 'button';
      faqDelBtn.setAttribute('data-idx', fi);
      faqDelBtn.onclick = function () {
        rows.splice(Number(this.getAttribute('data-idx')), 1);
        drawTable();
      };
      faqActTd.appendChild(faqDelBtn);
      ftr.appendChild(faqActTd);

      body.appendChild(ftr);
    }
    return;
  }

  if (currentTable === 'Messages') {
    prodForm.hidden = true;
    userForm.hidden = true;
    if (faqForm) faqForm.hidden = true;

    var mhr = document.createElement('tr');
    mhr.appendChild(makeEl('th', '', 'Msg ID'));
    mhr.appendChild(makeEl('th', '', 'Name'));
    mhr.appendChild(makeEl('th', '', 'Email'));
    mhr.appendChild(makeEl('th', '', 'Topic'));
    mhr.appendChild(makeEl('th', 'col-desc', 'Message'));
    mhr.appendChild(makeEl('th', 'col-date', 'Date'));
    mhr.appendChild(makeEl('th', '', 'Status'));
    mhr.appendChild(makeEl('th', 'col-action', 'Action'));
    head.appendChild(mhr);

    for (var mi = 0; mi < rows.length; mi++) {
      var msg = rows[mi];
      var mtr = document.createElement('tr');
      mtr.appendChild(makeEl('td', '', msg.id || 'MSG'));
      mtr.appendChild(makeEl('td', '', msg.name || '—'));
      mtr.appendChild(makeEl('td', '', msg.email || '—'));
      mtr.appendChild(makeEl('td', '', msg.topic || 'General Inquiry'));

      var msgBodyTd = makeEl('td', 'col-desc');
      var msgArea = makeEl('textarea', 'cell-input cell-textarea');
      msgArea.rows = 2;
      msgArea.value = msg.message || '';
      msgArea.setAttribute('data-idx', mi);
      msgArea.oninput = function () {
        rows[Number(this.getAttribute('data-idx'))].message = this.value;
      };
      msgBodyTd.appendChild(msgArea);
      mtr.appendChild(msgBodyTd);

      mtr.appendChild(makeEl('td', 'col-date', msg.date || '—'));

      var msgStatusTd = document.createElement('td');
      var msgSel = makeEl('select', 'cell-input');
      msgSel.setAttribute('data-idx', mi);
      for (var ms = 0; ms < MSG_STATUSES.length; ms++) {
        msgSel.appendChild(makeEl('option', '', MSG_STATUSES[ms]));
      }
      msgSel.value = MSG_STATUSES.indexOf(msg.status) !== -1 ? msg.status : 'Open';
      msgSel.onchange = function () {
        rows[Number(this.getAttribute('data-idx'))].status = this.value;
      };
      msgStatusTd.appendChild(msgSel);
      mtr.appendChild(msgStatusTd);

      var msgActTd = makeEl('td', 'col-action');
      var msgDelBtn = makeEl('button', 'btn', 'Delete');
      msgDelBtn.type = 'button';
      msgDelBtn.setAttribute('data-idx', mi);
      msgDelBtn.onclick = function () {
        rows.splice(Number(this.getAttribute('data-idx')), 1);
        drawTable();
      };
      msgActTd.appendChild(msgDelBtn);
      mtr.appendChild(msgActTd);

      body.appendChild(mtr);
    }
    return;
  }

  prodForm.hidden = false;
  userForm.hidden = true;
  if (faqForm) faqForm.hidden = true;

  var hr = document.createElement('tr');
  hr.appendChild(makeEl('th', 'col-name', 'Name'));
  hr.appendChild(makeEl('th', 'col-price', 'Price (₱)'));
  hr.appendChild(makeEl('th', 'col-image', 'Image (src)'));
  hr.appendChild(makeEl('th', 'col-alt', 'Alt Text'));
  hr.appendChild(makeEl('th', 'col-date', 'Date'));
  hr.appendChild(makeEl('th', 'col-desc', 'Description'));
  hr.appendChild(makeEl('th', 'col-pros', 'Pros (use ;)'));
  hr.appendChild(makeEl('th', 'col-cons', 'Cons (use ;)'));
  hr.appendChild(makeEl('th', 'col-ratio', 'Pros : Cons'));
  hr.appendChild(makeEl('th', 'col-action', 'Action'));
  head.appendChild(hr);

  for (var i = 0; i < rows.length; i++) {
    var item = rows[i];
    var tr = document.createElement('tr');

    tr.appendChild(makeCellInput(i, 'name', 'text', item.name, 'col-name'));
    tr.appendChild(makeCellInput(i, 'price', 'number', item.price, 'col-price'));
    tr.appendChild(makeCellInput(i, 'image', 'text', item.image, 'col-image'));
    tr.appendChild(makeCellInput(i, 'alt', 'text', item.alt, 'col-alt'));
    tr.appendChild(makeCellInput(i, 'date', 'date', item.date, 'col-date'));
    tr.appendChild(makeCellInput(i, 'description', 'text', item.description, 'col-desc'));

    var ratioTd = makeEl('td', 'col-ratio');
    var ratioPill = makeEl('span', 'ratio-pill ratio-cell', item.pros.length + ' : ' + item.cons.length);
    ratioTd.appendChild(ratioPill);

    tr.appendChild(makeCellTextarea(i, 'pros', item.pros.join('; '), 'col-pros', 'cell-pros', ratioPill));
    tr.appendChild(makeCellTextarea(i, 'cons', item.cons.join('; '), 'col-cons', 'cell-cons', ratioPill));
    tr.appendChild(ratioTd);

    var delTd = makeEl('td', 'col-action');
    var delBtn = makeEl('button', 'btn', 'Delete');
    delBtn.type = 'button';
    delBtn.setAttribute('data-idx', i);
    delBtn.onclick = function () {
      rows.splice(Number(this.getAttribute('data-idx')), 1);
      drawTable();
    };
    delTd.appendChild(delBtn);
    tr.appendChild(delTd);

    body.appendChild(tr);
  }
}

function makeCellInput(rowIndex, field, type, value, colClass) {
  var td = makeEl('td', colClass || '');
  var input = makeEl('input', 'cell-input');
  input.type = type;
  input.value = value;
  input.setAttribute('data-idx', rowIndex);
  input.setAttribute('data-field', field);
  input.oninput = function () {
    var idx = Number(this.getAttribute('data-idx'));
    var key = this.getAttribute('data-field');
    if (key === 'price') {
      rows[idx].price = Number(this.value) || 0;
    } else {
      rows[idx][key] = this.value;
    }
  };
  td.appendChild(input);
  return td;
}

function makeCellTextarea(rowIndex, field, value, colClass, extraAreaClass, ratioPill) {
  var td = makeEl('td', colClass || '');
  var area = makeEl('textarea', 'cell-input cell-textarea ' + (extraAreaClass || ''));
  area.rows = 3;
  area.value = value;
  area.setAttribute('data-idx', rowIndex);
  area.setAttribute('data-field', field);
  area.oninput = function () {
    var idx = Number(this.getAttribute('data-idx'));
    var key = this.getAttribute('data-field');
    var parts = this.value.split(';');
    var clean = [];
    for (var p = 0; p < parts.length; p++) {
      var s = parts[p].trim();
      if (s !== '') clean.push(s);
    }
    rows[idx][key] = clean;
    if (ratioPill) {
      ratioPill.textContent = rows[idx].pros.length + ' : ' + rows[idx].cons.length;
    }
  };
  td.appendChild(area);
  return td;
}

async function checkAdminAuth() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  var locked = document.getElementById('adminLocked');
  var panel = document.getElementById('adminPanel');
  var who = document.getElementById('adminWho');

  var user = window.WAISStore ? window.WAISStore.getSession() : null;

  if (!user) {
    locked.hidden = false;
    panel.hidden = true;
    who.textContent = 'Not signed in';
    return false;
  }

  who.textContent = 'Signed in as ' + user.name + (user.id ? ' · ' + user.id : '') + ' (' + user.role + ')';

  if (user.role !== 'admin') {
    locked.hidden = false;
    panel.hidden = true;
    window.location.replace('index.html');
    return false;
  }

  locked.hidden = true;
  panel.hidden = false;
  return true;
}

document.getElementById('dbSelect').onchange = function () {
  currentTable = this.value;
  document.getElementById('adminStatus').hidden = true;
  loadTable();
};

document.getElementById('addProductForm').onsubmit = function (e) {
  e.preventDefault();
  var name = document.getElementById('newName').value.trim();
  var price = Number(document.getElementById('newPrice').value);
  var image = document.getElementById('newImage').value.trim();
  var alt = document.getElementById('newAlt').value.trim();
  var date = document.getElementById('newDate').value;
  var desc = document.getElementById('newDesc').value.trim();
  var prosRaw = document.getElementById('newPros').value.split(';');
  var consRaw = document.getElementById('newCons').value.split(';');

  var pros = [];
  for (var i = 0; i < prosRaw.length; i++) {
    if (prosRaw[i].trim() !== '') pros.push(prosRaw[i].trim());
  }
  var cons = [];
  for (var j = 0; j < consRaw.length; j++) {
    if (consRaw[j].trim() !== '') cons.push(consRaw[j].trim());
  }

  rows.push({
    name: name,
    price: price,
    image: image,
    alt: alt || 'Image not yet added',
    date: date,
    description: desc,
    pros: pros,
    cons: cons
  });

  document.getElementById('newName').value = '';
  document.getElementById('newPrice').value = '';
  document.getElementById('newImage').value = '';
  document.getElementById('newAlt').value = '';
  document.getElementById('newDesc').value = '';
  document.getElementById('newPros').value = '';
  document.getElementById('newCons').value = '';
  updateNewFormRatioBadge();
  drawTable();
  showStatus('Row added! Click "Save Changes" to update the ' + currentTable + ' table.');
};

var newProsInput = document.getElementById('newPros');
var newConsInput = document.getElementById('newCons');
if (newProsInput) newProsInput.addEventListener('input', updateNewFormRatioBadge);
if (newConsInput) newConsInput.addEventListener('input', updateNewFormRatioBadge);
updateNewFormRatioBadge();

document.getElementById('addFaqForm').onsubmit = async function (e) {
  e.preventDefault();
  var topic = document.getElementById('newFaqTopic').value;
  var question = document.getElementById('newFaqQuestion').value.trim();
  var answer = document.getElementById('newFaqAnswer').value.trim();
  if (!question || !answer) {
    showStatus('Please enter both a question and an answer.');
    return;
  }

  var today = new Date().toISOString().slice(0, 10);
  var nextRows = rows.slice();
  nextRows.push({
    id: '',
    topic: topic,
    question: question,
    answer: answer,
    date: today
  });

  var data = await window.WAISStore.saveFaqs(nextRows);
  if (!data.ok) {
    showStatus(data.error || 'Could not save FAQ.');
    return;
  }

  document.getElementById('newFaqQuestion').value = '';
  document.getElementById('newFaqAnswer').value = '';
  rows = data.faqs || nextRows;
  drawTable();
  showStatus('FAQ added and saved to Firestore!');
};

document.getElementById('saveBrowserBtn').onclick = async function () {
  if (currentTable === 'Reviews') {
    showStatus('Reviews are managed from customer purchases or reloaded from reviews.txt.');
    return;
  }
  var data;
  if (currentTable === 'Users') {
    data = await window.WAISStore.saveUsers(rows);
  } else if (currentTable === 'Orders') {
    data = await window.WAISStore.saveOrdersStatus(rows);
  } else if (currentTable === 'FAQs') {
    data = await window.WAISStore.saveFaqs(rows);
  } else if (currentTable === 'Messages') {
    data = await window.WAISStore.saveContactMessages(rows);
  } else {
    data = await window.WAISStore.saveCategoryRows(currentTable, rows);
  }
  if (!data.ok) {
    showStatus(data.error || 'Could not save changes.');
    return;
  }
  if (currentTable === 'FAQs' && Array.isArray(data.faqs)) {
    rows = data.faqs;
    drawTable();
  }
  if (currentTable === 'Messages' && Array.isArray(data.messages)) {
    rows = data.messages;
    drawTable();
  }
  if (currentTable === 'Orders' && Array.isArray(data.orders)) {
    rows = data.orders;
    drawTable();
  }
  showStatus('Saved changes to Firestore for ' + currentTable + '!');
};

var transferBtn = document.getElementById('transferTxtBtn');
if (transferBtn) {
  transferBtn.onclick = async function () {
    transferBtn.disabled = true;
    showStatus('Transferring each database/*.txt file into its separate Firestore collection...');
    try {
      var res = await window.WAISStore.transferAllTxtToFirestore(true);
      if (!res || !res.ok) {
        showStatus((res && res.error) || 'Could not transfer .txt files.');
        return;
      }
      await loadTable();
      var c = res.counts || {};
      showStatus(
        'Transferred without mixing: laptop (' + (c.laptop || 0) +
        '), components (' + (c.components || 0) +
        '), accessories (' + (c.accessories || 0) +
        '), gaming_consoles (' + (c.gaming_consoles || 0) +
        '), faqs (' + (c.faqs || 0) +
        '), orders (' + (c.orders || 0) +
        '), reviews (' + (c.reviews || 0) +
        '), messages (' + (c.messages || 0) + ').'
      );
    } catch (err) {
      showStatus(err && err.message ? err.message : 'Transfer failed.');
    } finally {
      transferBtn.disabled = false;
    }
  };
}

document.getElementById('downloadTxtBtn').onclick = function () {
  window.WAISStore.downloadTableTxt(currentTable);
};

document.getElementById('resetTableBtn').onclick = async function () {
  var res = window.WAISStore ? await window.WAISStore.reloadTableFromFile(currentTable) : { ok: false };
  await loadTable();
  showStatus(res && res.fromFile
    ? 'Reloaded ' + currentTable + ' from database/' + window.WAISStore.TABLE_FILES[currentTable] + ' into Firestore.'
    : 'Reloaded ' + currentTable + ' table.');
};

document.getElementById('adminLogoutBtn').onclick = async function () {
  await window.WAISStore.logout();
  window.location.href = 'login.html';
};

document.getElementById('newDate').valueAsDate = new Date();

var requestedTable = new URLSearchParams(window.location.search).get('table');
if (requestedTable && VALID_TABLES.indexOf(requestedTable) !== -1) {
  currentTable = requestedTable;
  document.getElementById('dbSelect').value = requestedTable;
}

checkAdminAuth().then(function (ok) {
  if (ok) loadTable();
});

window.addEventListener('wais:txt-synced', function (e) {
  var activeEl = document.activeElement;
  var editingInTable = activeEl && (activeEl.closest('#adminTable') || activeEl.closest('#addProductForm') || activeEl.closest('#addFaqForm'));
  if (!editingInTable) {
    loadTable();
  }
  var c = (e && e.detail && e.detail.counts) || {};
  var changedParts = [];
  var keys = Object.keys(c);
  for (var k = 0; k < keys.length; k++) {
    if (c[keys[k]] > 0) changedParts.push(keys[k] + ' (' + c[keys[k]] + ')');
  }
  if (changedParts.length > 0) {
    showStatus('Auto-saved updated .txt changes to Firestore: ' + changedParts.join(', ') + '.');
  }
});
