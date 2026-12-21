/* WealthWay app shell: top bar, side menu, bottom menu, "What's next today?" sheet,
   withdraw + profile windows and toasts. Used by /dashboard and /earn. */
(function(WW){
  if (!WW.token()) { location.replace('/login'); return; }
  var $ = function(id){ return document.getElementById(id); };
  var esc = WW.esc;
  WW.state = { user: null, dash: null, cats: [] };

  /* ---------- inject shell markup ---------- */
  var wrap = document.querySelector('.wrap');
  document.body.insertAdjacentHTML('afterbegin',
    '<div class="toast-wrap" id="toasts"></div><div class="scrim" id="scrim"></div>' +
    '<nav class="drawer" id="drawer" aria-label="Main menu"><div class="dh"><a href="/dashboard" class="top-brand"><img src="assets/logo.svg" alt=""><span>WEALTH<em>WAY</em></span></a>' +
    '<button class="plain" id="closeDrawer" aria-label="Close menu"><i data-lucide="x"></i></button></div><div id="drawerLinks"></div></nav>');
  wrap.insertAdjacentHTML('afterbegin',
    '<header class="topbar"><button class="icon-btn" id="openDrawer" aria-label="Open menu"><i data-lucide="menu"></i></button>' +
    '<a href="/dashboard" class="top-brand"><img src="assets/logo.svg" alt=""><span>WEALTH<em>WAY</em></span></a>' +
    '<div class="top-actions"><button class="plain" id="bellBtn" aria-label="Notifications"><i data-lucide="bell"></i><span class="badge" id="bellCount" hidden>0</span></button>' +
    '<button class="plain" data-theme-toggle aria-label="Toggle theme"><i data-lucide="sun"></i></button>' +
    '<button class="avatar" id="avatarBtn" aria-label="Account menu">·</button></div>' +
    '<div class="pop" id="notifPop"><div id="notifList"></div></div>' +
    '<div class="pop" id="profilePop"><div class="who"><div class="avatar" id="popAvatar">·</div><div><b id="popName"></b><br><small id="popPhone"></small></div></div>' +
    '<button class="item" data-action="profile"><i data-lucide="user"></i> Profile &amp; security</button>' +
    '<button class="item" data-action="withdraw"><i data-lucide="credit-card"></i> Withdraw</button>' +
    '<a href="/earn?cat=history"><i data-lucide="history"></i> Payout history</a>' +
    '<button class="item" data-action="copy-ref"><i data-lucide="share-2"></i> Copy invite link</button>' +
    '<a href="/admin" id="adminLink" hidden><i data-lucide="shield-check"></i> Admin panel</a>' +
    '<button class="item danger" data-action="logout"><i data-lucide="log-out"></i> Log out</button></div></header>');
  document.body.insertAdjacentHTML('beforeend',
    '<nav class="bottom-nav" aria-label="Quick menu">' +
    '<a href="/dashboard" class="bn" data-nav="home"><span class="bi"><i data-lucide="house"></i></span>Home</a>' +
    '<a href="#" class="bn" data-nav="earn"><span class="bi"><i data-lucide="sparkles"></i></span>Earn</a>' +
    '<a href="#" class="bn center" data-nav="withdraw"><span class="fab"><i data-lucide="wallet"></i></span>Withdraw</a>' +
    '<a href="/earn?cat=history" class="bn" data-nav="activity"><span class="bi"><i data-lucide="arrow-left-right"></i></span>Activity</a>' +
    '<a href="#" class="bn" data-nav="menu"><span class="bi"><i data-lucide="menu"></i></span>Menu</a></nav>' +
    '<div class="sheet-scrim" id="sheetScrim"><div class="sheet" id="sheet" role="dialog" aria-modal="true">' +
    '<div class="grab"></div><div class="sh-head"><span class="sh-ic" id="shIcon"></span><div><div class="eyebrow" id="shEyebrow"></div><h3 id="shTitle"></h3></div>' +
    '<button class="sh-x" id="shX" aria-label="Close"><i data-lucide="x"></i></button></div><div class="sh-body" id="shBody"></div></div></div>');

  var page = document.body.dataset.page || 'home';
  var nb = document.querySelector('.bn[data-nav="' + (page === 'home' ? 'home' : page === 'history' ? 'activity' : 'earn') + '"]');
  if (nb) nb.classList.add('active');

  /* ---------- toast ---------- */
  WW.toast = function(title, sub, icon, color){
    var t = document.createElement('div'); t.className = 'toast'; if (color) t.style.borderLeftColor = color;
    t.innerHTML = '<div class="ic"><i data-lucide="' + (icon || 'check') + '"></i></div><div><b></b><small></small></div><button class="x" aria-label="Close"><i data-lucide="x"></i></button>';
    t.querySelector('b').textContent = title; t.querySelector('small').textContent = sub || '';
    t.querySelector('.x').onclick = function(){ t.remove(); };
    var w = $('toasts'); while (w.children.length >= 2) w.firstChild.remove();
    w.appendChild(t); lucide.createIcons(); setTimeout(function(){ t.remove(); }, 4500);
    return t;
  };

  /* ---------- bottom sheet ---------- */
  WW.sheet = function(o){
    $('shIcon').innerHTML = '<i data-lucide="' + (o.icon || 'sparkles') + '"></i>';
    $('shIcon').style.background = o.color || 'linear-gradient(145deg,#34b892,#1a7f63)';
    $('shEyebrow').textContent = o.eyebrow || ''; $('shTitle').textContent = o.title || '';
    $('shBody').innerHTML = o.html || '';
    $('sheetScrim').classList.add('open'); document.body.style.overflow = 'hidden';
    lucide.createIcons(); if (o.onMount) o.onMount($('shBody'));
  };
  WW.closeSheet = function(){ $('sheetScrim').classList.remove('open'); document.body.style.overflow = ''; if (WW.onSheetClose) { WW.onSheetClose(); WW.onSheetClose = null; } };
  $('shX').onclick = WW.closeSheet;
  $('sheetScrim').addEventListener('click', function(e){ if (e.target === this) WW.closeSheet(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { WW.closeSheet(); drawer(false); pop(null); } });

  /* ---------- What's next today? ---------- */
  WW.openEarn = async function(){
    if (!WW.state.cats.length) { try { WW.state.cats = (await WW.api('/categories')).categories; } catch(e){ return WW.toast('Could not load tasks', e.message, 'circle-x', '#ef4444'); } }
    var groups = {}; WW.state.cats.forEach(function(c){ (groups[c.group] = groups[c.group] || []).push(c); });
    var cur = new URLSearchParams(location.search).get('cat');
    var html = Object.keys(groups).map(function(g){
      return '<h5 class="sh-group">' + esc(g) + '</h5><div class="earn-grid">' + groups[g].map(function(c){
        return '<a class="earn-tile' + (c.key === cur ? ' on' : '') + '" href="/earn?cat=' + c.key + '"><span class="et-ic" style="--c:' + c.color + '"><i data-lucide="' + c.icon + '"></i>' +
          (c.status === 'soon' ? '<em>Soon</em>' : '') + '</span>' + esc(c.name) + '</a>';
      }).join('') + '</div>';
    }).join('');
    WW.sheet({ eyebrow: WW.state.cats.length + ' ways to earn', title: "What's next today?", icon: 'sparkles', html: html });
  };

  /* ---------- withdraw ---------- */
  WW.openWithdraw = async function(){
    var d = WW.state.dash; if (!d) { try { d = WW.state.dash = await WW.api('/dashboard'); } catch(e){ return; } }
    WW.sheet({ eyebrow: 'Wallet', title: 'Withdraw to M-Pesa', icon: 'wallet',
      html: '<div class="wd-bal"><small>Available balance</small><b>KES ' + WW.kes(d.stats.available) + '</b>' +
        (d.stats.pending ? '<span>KES ' + WW.kes(d.stats.pending) + ' waiting to be paid</span>' : '') + '</div>' +
        '<label class="f-lbl">Amount (KES)</label><div class="field"><input id="wdAmt" type="number" inputmode="numeric" min="' + d.minWithdraw + '" placeholder="Minimum ' + WW.kes0(d.minWithdraw) + '"></div>' +
        '<p class="f-note">Paid to ' + esc(d.user.phone) + '. Requests are checked and sent by our team.</p>' +
        '<div class="form-msg" id="wdMsg"></div><button class="btn-primary" id="wdGo">Request withdrawal</button>',
      onMount: function(b){
        b.querySelector('#wdGo').onclick = async function(){
          var btn = this; btn.disabled = true; b.querySelector('#wdMsg').textContent = '';
          try {
            await WW.api('/withdrawals', { body: { amount: b.querySelector('#wdAmt').value } });
            WW.closeSheet(); WW.toast('Withdrawal requested', 'You will get a notification when it is paid.', 'wallet');
            WW.refresh && WW.refresh();
          } catch(e){ b.querySelector('#wdMsg').textContent = e.message; btn.disabled = false; }
        };
      } });
  };

  /* ---------- profile ---------- */
  function openProfile(){
    var u = WW.state.user || {};
    WW.sheet({ eyebrow: 'Account', title: 'Profile & security', icon: 'user',
      html: '<div class="prof"><div class="g-avatar">' + esc((u.username || '?')[0].toUpperCase()) + '</div><div><b>' + esc(u.username) + '</b><br><small>' + esc(u.phone) + '</small><br><small>Invite code: <b>' + esc(u.refCode) + '</b></small></div></div>' +
        '<label class="f-lbl">Change password</label><div class="field"><input id="pCur" type="password" placeholder="Current password" autocomplete="current-password"></div>' +
        '<div class="field"><input id="pNew" type="password" placeholder="New password (min 6)" autocomplete="new-password"></div>' +
        '<div class="form-msg" id="pMsg"></div><button class="btn-primary" id="pGo">Update password</button>',
      onMount: function(b){
        b.querySelector('#pGo').onclick = async function(){
          try { await WW.api('/me/password', { body: { current: b.querySelector('#pCur').value, next: b.querySelector('#pNew').value } });
                WW.closeSheet(); WW.toast('Password updated', 'Use your new password next time.', 'shield-check'); }
          catch(e){ b.querySelector('#pMsg').textContent = e.message; }
        };
      } });
  }

  /* ---------- invite link ---------- */
  WW.refLink = function(){ return location.origin + '/register?ref=' + encodeURIComponent((WW.state.user || {}).username || ''); };
  WW.copyRef = function(){
    var l = WW.refLink();
    (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(
      function(){ WW.toast('Invite link copied', 'Share it with friends.', 'copy'); },
      function(){ prompt('Copy your invite link:', l); });
  };

  /* ---------- drawer ---------- */
  function drawer(open){ $('drawer').classList.toggle('open', open); $('scrim').classList.toggle('open', open); }
  $('openDrawer').onclick = function(){ drawer(true); };
  $('closeDrawer').onclick = $('scrim').onclick = function(){ drawer(false); };
  async function buildDrawer(){
    if (!WW.state.cats.length) { try { WW.state.cats = (await WW.api('/categories')).categories; } catch(e){} }
    var cur = new URLSearchParams(location.search).get('cat');
    var link = function(href, icon, label, extra, on){ return '<a href="' + href + '"' + (on ? ' class="active"' : '') + (extra || '') + '><span class="di"><i data-lucide="' + icon + '"></i></span>' + esc(label) + '</a>'; };
    var groups = {}; WW.state.cats.forEach(function(c){ (groups[c.group] = groups[c.group] || []).push(c); });
    var h = link('/dashboard', 'house', 'Home', '', page === 'home');
    Object.keys(groups).forEach(function(g){
      h += '<h5>' + esc(g) + '</h5>' + groups[g].map(function(c){
        return '<a href="/earn?cat=' + c.key + '"' + (c.key === cur ? ' class="active"' : '') + '><span class="di"><i data-lucide="' + c.icon + '"></i></span>' + esc(c.name) +
          (c.status === 'soon' ? '<span class="soon">Soon</span>' : '') + '</a>';
      }).join('');
    });
    h += '<h5>Wallet</h5>' + link('#', 'wallet', 'Withdraw', ' data-action="withdraw"') + link('/earn?cat=history', 'history', 'Payout history', '', cur === 'history');
    h += '<h5>Account</h5>' + link('#', 'user-circle', 'Profile', ' data-action="profile"') + link('#', 'share-2', 'Copy invite link', ' data-action="copy-ref"');
    if ((WW.state.user || {}).isAdmin) h += link('/admin', 'shield-check', 'Admin panel');
    h += '<h5>Session</h5>' + link('#', 'log-out', 'Log out', ' data-action="logout" class="danger"');
    $('drawerLinks').innerHTML = h; lucide.createIcons();
  }

  /* ---------- pops ---------- */
  function pop(id){ ['notifPop','profilePop'].forEach(function(p){ $(p).classList.toggle('open', p === id && !$(p).classList.contains('open')); }); }
  $('avatarBtn').onclick = function(e){ e.stopPropagation(); pop('profilePop'); };
  $('bellBtn').onclick = function(e){
    e.stopPropagation(); pop('notifPop');
    if ($('bellCount').hidden) return; $('bellCount').hidden = true; WW.api('/notifications/read', { body: {} }).catch(function(){});
  };
  document.addEventListener('click', function(e){
    if (!e.target.closest('.pop')) pop(null);
    var a = e.target.closest('[data-action]'); if (!a) return; e.preventDefault(); pop(null); drawer(false);
    var k = a.dataset.action;
    if (k === 'logout') WW.logout(); else if (k === 'withdraw') WW.openWithdraw();
    else if (k === 'profile') openProfile(); else if (k === 'copy-ref') WW.copyRef();
  });
  document.querySelector('.bottom-nav').addEventListener('click', function(e){
    var b = e.target.closest('.bn'); if (!b) return;
    var k = b.dataset.nav;
    if (k === 'earn') { e.preventDefault(); WW.openEarn(); }
    else if (k === 'withdraw') { e.preventDefault(); WW.openWithdraw(); }
    else if (k === 'menu') { e.preventDefault(); drawer(true); }
  });

  /* ---------- fill user bits ---------- */
  WW.fillShell = function(d){
    WW.state.user = d.user;
    var ini = d.user.username.slice(0, 2).toUpperCase();
    $('avatarBtn').textContent = ini; $('popAvatar').textContent = ini;
    $('popName').textContent = d.user.username; $('popPhone').textContent = d.user.phone;
    $('adminLink').hidden = !d.user.isAdmin;
    $('bellCount').textContent = d.unread; $('bellCount').hidden = !d.unread;
    $('notifList').innerHTML = (d.notifications.length ? d.notifications.map(function(n){
      return '<div class="notif' + (n.read ? '' : ' new') + '"><div class="ni"><i data-lucide="' + esc(n.icon) + '"></i></div><div><b>' + esc(n.title) + '</b><p>' + esc(n.body) + '</p><small>' + WW.ago(n.createdAt) + '</small></div></div>';
    }).join('') : '<p class="center" style="color:var(--muted)">No notifications yet.</p>');
    buildDrawer(); lucide.createIcons(); if (window.wwSyncThemeIcons) wwSyncThemeIcons();
  };
  WW.loadShell = async function(){ var d = WW.state.dash = await WW.api('/dashboard'); WW.fillShell(d); return d; };

  lucide.createIcons();
})(window.WW);
