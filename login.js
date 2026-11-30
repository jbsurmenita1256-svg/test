import './store.js';

function showCurrentSession(user) {
  var box = document.getElementById('sessionBox');
  var logoutBtn = document.getElementById('logoutBtn');
  var goAdminBtn = document.getElementById('goAdminBtn');
  var goShopBtn = document.getElementById('goShopBtn');
  var goAccountBtn = document.getElementById('goAccountBtn');
  var googleBtn = document.getElementById('googleSignInBtn');

  if (!user) {
    box.hidden = true;
    logoutBtn.hidden = true;
    goAdminBtn.hidden = true;
    goShopBtn.hidden = true;
    if (goAccountBtn) goAccountBtn.hidden = true;
    if (googleBtn) {
      var labelSpan = googleBtn.querySelector('span');
      if (labelSpan) labelSpan.textContent = 'Continue with Google';
    }
    return;
  }

  box.hidden = false;
  var idPart = user.role === 'admin' && user.id ? ' · ' + user.id : '';
  box.textContent = 'Signed in as ' + user.name + ' (' + user.email + ')' + idPart + ' · ' + user.role;
  logoutBtn.hidden = false;
  goShopBtn.hidden = false;
  if (goAccountBtn) goAccountBtn.hidden = false;
  goAdminBtn.hidden = user.role !== 'admin';
}

async function loadSession() {
  if (window.WAISStore) await window.WAISStore.syncFromFiles();
  var user = window.WAISStore ? window.WAISStore.getSession() : null;
  showCurrentSession(user);
  return user;
}

function showMessage(text, isError) {
  var msg = document.getElementById('authMessage');
  msg.textContent = text;
  msg.className = isError ? 'auth-msg err' : 'auth-msg ok';
}

var googleBtn = document.getElementById('googleSignInBtn');
if (googleBtn) {
  googleBtn.onclick = async function () {
    googleBtn.disabled = true;
    showMessage('Opening Google Sign-In & syncing database...', false);

    var result = await window.WAISStore.loginWithGoogle();
    googleBtn.disabled = false;

    if (!result.ok) {
      showMessage(result.error || 'Google sign-in failed.', true);
      return;
    }

    showCurrentSession(result.user);
    if (result.user.role === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'index.html';
    }
  };
}

document.getElementById('logoutBtn').onclick = async function () {
  await window.WAISStore.logout();
  showCurrentSession(null);
  showMessage('Signed out.', false);
};

loadSession();

if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  var bgRaf = 0;
  window.addEventListener('pointermove', function (e) {
    if (bgRaf) return;
    bgRaf = window.requestAnimationFrame(function () {
      bgRaf = 0;
      var x = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 24;
      var y = ((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 24;
      document.documentElement.style.setProperty('--bg-px', x.toFixed(1) + 'px');
      document.documentElement.style.setProperty('--bg-py', y.toFixed(1) + 'px');
    });
  }, { passive: true });
}
