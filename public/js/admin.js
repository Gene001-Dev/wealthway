/* WealthWay admin dashboard: overview, approvals (tasks, withdrawals, accounts), users,
   tasks & rewards, community moderation, settings and activity log. */
(function(WW){
  if (!WW.token()) { location.replace('/login'); return; }
  var $ = function(id){ return document.getElementById(id); };
  var esc = WW.esc, kes = WW.kes, kes0 = WW.kes0;
  var V = $('view'), state = { view: 'overview', counts: {}, sel: {}, subStatus: 'pending', subCat: '', wdStatus: 'pending', userStatus: 'all', q: '', catKey: '' };
  var TITLES = { overview: 'Overview', tasks: 'Task submissions', withdrawals: 'Withdrawals', accounts: 'New accounts', users: 'Users',
    catalog: 'Tasks & rewards', community: 'Community chat', settings: 'Settings', audit: 'Activity log', loans: 'Loan requests' };

  /* ---------- helpers ---------- */
  function toast(title, sub, icon, color){
    var t = document.createElement('div'); t.className = 'toast'; if (color) t.style.borderLeftColor = color;
    t.innerHTML = '<div class="ic"><i data-lucide="' + (icon || 'check') + '"></i></div><div><b></b><small></small></div><button class="x"><i data-lucide="x"></i></button>';
    t.querySelector('b').textContent = title; t.querySelector('small').textContent = sub || ''; t.querySelector('.x').onclick = function(){ t.remove(); };
    $('toasts').appendChild(t); lucide.createIcons(); setTimeout(function(){ t.remove(); }, 4000);
  }
  function err(e){ toast('Something went wrong', e.message, 'circle-x', '#ef4444'); }
  // Small dialog: ask({title, text, input:{label, value, placeholder}, ok}) → Promise<value|null>
  function ask(o){
    return new Promise(function(resolve){
      $('dlgTitle').textContent = o.title; $('dlgText').textContent = o.text || '';
      $('dlgBody').innerHTML = o.input ? '<label class="f-lbl">' + esc(o.input.label) + '</label><input class="inp" id="dlgIn" value="' + esc(o.input.value || '') + '" placeholder="' + esc(o.input.placeholder || '') + '">' : (o.html || '');
      $('dlgYes').textContent = o.ok || 'Confirm'; $('dlgYes').className = 'btn-primary' + (o.danger ? ' danger' : '');
      $('dlg').classList.add('open'); var inp = $('dlgIn'); if (inp) setTimeout(function(){ inp.focus(); }, 50);
      function done(v){ $('dlg').classList.remove('open'); $('dlgYes').onclick = $('dlgNo').onclick = null; resolve(v); }
      $('dlgYes').onclick = function(){ done(inp ? inp.value : true); }; $('dlgNo').onclick = function(){ done(null); };
    });
  }
  function empty(icon, text){ return '<div class="a-empty"><span><i data-lucide="' + icon + '"></i></span><p>' + text + '</p></div>'; }
  function chips(name, list, cur){ return '<div class="a-chips" data-chips="' + name + '">' + list.map(function(x){ return '<button data-v="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function statusPill(s){ return '<span class="pill-s ' + s + '">' + s + '</span>'; }

  /* ---------- navigation ---------- */
  function go(view){
    state.view = view; state.sel = {};
    document.querySelectorAll('#nav [data-view]').forEach(function(b){ b.classList.toggle('on', b.dataset.view === view); });
    $('title').textContent = TITLES[view]; $('crumb').textContent = view === 'overview' ? 'Admin' : 'Admin · ' + (['tasks','withdrawals','accounts'].indexOf(view) > -1 ? 'Approvals' : 'Manage');
    document.body.classList.remove('side-open');
    try { history.replaceState(null, '', '#' + view); } catch(e){}
    render();
  }
  $('nav').onclick = function(e){ var b = e.target.closest('[data-view]'); if (b) go(b.dataset.view); };
  $('menuBtn').onclick = function(){ document.body.classList.add('side-open'); };
  $('scrim').onclick = function(){ document.body.classList.remove('side-open'); };
  $('logout').onclick = WW.logout;

  async function refreshCounts(){
    try { var o = await WW.api('/admin/overview'); state.counts = o;
      document.querySelectorAll('[data-count]').forEach(function(e){ var n = o[e.dataset.count] || 0; e.textContent = n; e.hidden = !n; });
      return o; } catch(e){ return null; }
  }

  /* ---------- views ---------- */
  async function overview(){
    var o = await refreshCounts(); if (!o) return;
    var pending = o.pendingSubmissions + o.pendingWithdrawals + o.pendingUsers + (o.pendingLoans || 0);
    var max = Math.max(1, Math.max.apply(null, o.series.map(function(s){ return s.approved; }))), maxS = Math.max(1, Math.max.apply(null, o.series.map(function(s){ return s.signups; })));
    var bars = o.series.map(function(s, i){ var h = s.approved / max * 150, x = i * 40 + 10;
      return '<rect x="' + x + '" y="' + (170 - h) + '" width="22" height="' + Math.max(2, h) + '" rx="5" class="b1"><title>' + s.day + ': KES ' + kes0(s.approved) + ' approved</title></rect>' +
        (i % 2 ? '' : '<text x="' + (x + 11) + '" y="188" class="ax">' + s.day.slice(8) + '/' + s.day.slice(5, 7) + '</text>'); }).join('');
    var line = o.series.map(function(s, i){ return (i ? 'L' : 'M') + (i * 40 + 21) + ' ' + (170 - s.signups / maxS * 150).toFixed(1); }).join(' ');
    V.innerHTML =
      '<section class="a-stats">' +
        stat('users', '#1f8f70', 'Users', o.users, o.activeUsers + ' active · ' + o.blockedUsers + ' blocked') +
        stat('inbox', '#f97316', 'Waiting for you', pending, 'Tasks, withdrawals and accounts', pending ? 'hot' : '') +
        stat('wallet', '#4f46e5', 'Withdrawals to pay', 'KES ' + kes0(o.pendingWithdrawalAmount), o.pendingWithdrawals + ' request' + (o.pendingWithdrawals === 1 ? '' : 's')) +
        stat('badge-check', '#111111', 'Approved today', 'KES ' + kes0(o.approvedToday), 'Credited to users') +
        stat('send', '#15803d', 'Paid out', 'KES ' + kes0(o.paidOut), 'All time, via M-Pesa') +
        stat('scale', '#ca8a04', 'Owed to users', 'KES ' + kes0(o.owed), 'Total available balances') +
      '</section>' +
      '<section class="a-grid2">' +
        '<div class="a-card"><div class="a-card-h"><b>Last 14 days</b><span class="lg"><i class="l1"></i>KES approved <i class="l2"></i>Sign-ups</span></div>' +
          '<svg viewBox="0 0 570 195" class="a-chart">' + bars + '<path d="' + line + '" class="ln"/></svg></div>' +
        '<div class="a-card"><div class="a-card-h"><b>Needs your attention</b></div>' +
          todo('list-checks', '#f97316', o.pendingSubmissions, 'task submissions to review', 'tasks') +
          todo('wallet', '#4f46e5', o.pendingWithdrawals, 'withdrawals to pay (KES ' + kes0(o.pendingWithdrawalAmount) + ')', 'withdrawals') +
          todo('user-check', '#1f8f70', o.pendingUsers, 'new accounts to approve', 'accounts') +
          todo('hand-coins', '#ca8a04', o.pendingLoans || 0, 'loan requests to review', 'loans') +
          (pending ? '' : '<div class="all-clear"><i data-lucide="party-popper"></i> All caught up. Nothing to approve.</div>') +
          '<div class="a-mini"><span>Auto-approve tasks: <b>' + (o.settings.autoApprove ? 'On' : 'Off') + '</b></span><span>Approve new accounts: <b>' + (o.settings.requireAccountApproval ? 'On' : 'Off') + '</b></span><button data-go="settings">Change</button></div></div>' +
      '</section>' +
      '<section class="a-card"><div class="a-card-h"><b>Recent admin activity</b><button data-go="audit">View all</button></div>' +
        (o.recent.length ? o.recent.map(auditRow).join('') : empty('scroll-text', 'No admin actions yet.')) + '</section>';
  }
  function stat(icon, color, label, value, sub, cls){ return '<div class="a-stat ' + (cls || '') + '" style="--c:' + color + '"><span><i data-lucide="' + icon + '"></i></span><small>' + label + '</small><b>' + value + '</b><em>' + sub + '</em></div>'; }
  function todo(icon, color, n, text, view){ return n ? '<button class="a-todo" data-go="' + view + '" style="--c:' + color + '"><span><i data-lucide="' + icon + '"></i></span><div><b>' + n + '</b> ' + text + '</div><i data-lucide="chevron-right"></i></button>' : ''; }
  function auditRow(a){ return '<div class="a-row"><span class="a-dot"></span><div><b>' + esc(a.action) + '</b><small>' + esc(a.detail || '') + '</small></div><em>' + esc(a.admin) + ' · ' + WW.ago(a.at) + '</em></div>'; }

  function answerHtml(s){
    var a = s.answer || {};
    if (a.stars) return '<div class="stars-s">' + '★'.repeat(a.stars) + '<span>' + '★'.repeat(5 - a.stars) + '</span></div><p>' + esc(a.text) + '</p>';
    if (a.answers) return '<ol>' + a.answers.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (a.words) return '<p>' + esc(a.text) + '</p><small>' + a.words + ' words</small>';
    if (a.choice != null && a.text) return '<p><b>Picked answer ' + 'AB'[a.choice] + '.</b> ' + esc(a.text) + '</p>';
    if (a.choice != null) return '<p>Watched to the end and answered the question correctly.</p>';
    return '';
  }
  async function tasks(){
    var r = await WW.api('/admin/submissions?status=' + state.subStatus + '&cat=' + state.subCat);
    var cats = {}; r.submissions.forEach(function(s){ cats[s.category] = s.categoryName; });
    var pend = r.submissions.filter(function(s){ return s.status === 'pending'; });
    V.innerHTML = '<div class="a-bar">' + chips('subStatus', [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['all', 'All']], state.subStatus) +
        '<select id="subCat"><option value="">All task types</option>' + ['apps','hotels','surveys','videos','ai','writing'].map(function(k){ return '<option value="' + k + '"' + (state.subCat === k ? ' selected' : '') + '>' + ({apps:'Apps Rating',hotels:'Hotel Marketing',surveys:'Paid Surveys',videos:'Video Rewards',ai:'AI Training',writing:'Content Writing'})[k] + '</option>'; }).join('') + '</select></div>' +
      (pend.length ? '<div class="a-bulk"><label><input type="checkbox" id="selAll"> Select all (' + pend.length + ')</label><span id="selN">0 selected</span>' +
        '<button class="b-no" id="bulkNo" disabled>Reject</button><button class="b-ok" id="bulkOk" disabled>Approve selected</button></div>' : '') +
      (r.submissions.length ? '<div class="a-list">' + r.submissions.map(function(s){
        return '<article class="a-item' + (s.status === 'pending' ? '' : ' done') + '">' +
          (s.status === 'pending' ? '<input type="checkbox" class="sel" data-id="' + s.id + '">' : '') +
          '<div class="ai-main"><div class="ai-h"><b>' + esc(s.itemName) + '</b><span class="money">KES ' + kes0(s.reward) + '</span></div>' +
          '<div class="ai-meta"><span class="tag">' + esc(s.categoryName) + '</span> by <b>' + esc(s.username) + '</b> · ' + WW.ago(s.createdAt) + ' ' + statusPill(s.status) +
            (s.reviewedBy ? ' · by ' + esc(s.reviewedBy) : '') + '</div>' +
          '<div class="ai-answer">' + answerHtml(s) + '</div>' + (s.reason ? '<div class="ai-reason">Reason: ' + esc(s.reason) + '</div>' : '') +
          (s.status === 'pending' ? '<div class="ai-act"><button class="b-no" data-sub="' + s.id + '" data-a="reject"><i data-lucide="x"></i> Reject</button><button class="b-ok" data-sub="' + s.id + '" data-a="approve"><i data-lucide="check"></i> Approve · KES ' + kes0(s.reward) + '</button></div>' : '') +
          '</div></article>'; }).join('') + '</div>' : empty('inbox', state.subStatus === 'pending' ? 'No submissions waiting. Nice work!' : 'Nothing here.'));
    var sc = $('subCat'); if (sc) sc.onchange = function(){ state.subCat = sc.value; render(); };
    function updSel(){ var n = Object.keys(state.sel).length; $('selN').textContent = n + ' selected'; $('bulkOk').disabled = $('bulkNo').disabled = !n; }
    V.querySelectorAll('.sel').forEach(function(c){ c.onchange = function(){ if (c.checked) state.sel[c.dataset.id] = 1; else delete state.sel[c.dataset.id]; updSel(); }; });
    if ($('selAll')) {
      $('selAll').onchange = function(){ var on = this.checked; V.querySelectorAll('.sel').forEach(function(c){ c.checked = on; if (on) state.sel[c.dataset.id] = 1; else delete state.sel[c.dataset.id]; }); updSel(); };
      $('bulkOk').onclick = function(){ bulk('approve'); }; $('bulkNo').onclick = function(){ bulk('reject'); };
    }
  }
  async function bulk(action){
    var ids = Object.keys(state.sel), body = { ids: ids, action: action };
    if (action === 'reject') { var r = await ask({ title: 'Reject ' + ids.length + ' submissions?', input: { label: 'Reason (users will see this)', value: 'Please add more detail and try again.' }, ok: 'Reject', danger: true }); if (r === null) return; body.reason = r; }
    else if (!(await ask({ title: 'Approve ' + ids.length + ' submissions?', text: 'Each user is credited and referral commissions are paid.', ok: 'Approve all' }))) return;
    try { var x = await WW.api('/admin/submissions/bulk', { body: body }); toast(x.count + ' submission' + (x.count === 1 ? '' : 's') + ' ' + (action === 'approve' ? 'approved' : 'rejected'), '', 'check'); state.sel = {}; render(); } catch(e){ err(e); }
  }

  async function withdrawals(){
    var r = await WW.api('/admin/withdrawals?status=' + state.wdStatus);
    var total = r.withdrawals.filter(function(w){ return w.status === 'pending'; }).reduce(function(s, w){ return s + w.amount; }, 0);
    V.innerHTML = '<div class="a-bar">' + chips('wdStatus', [['pending', 'To pay'], ['paid', 'Paid'], ['rejected', 'Declined'], ['all', 'All']], state.wdStatus) +
        (total ? '<span class="a-total">Total to pay: <b>KES ' + kes0(total) + '</b></span>' : '') + '</div>' +
      '<p class="a-note"><i data-lucide="info"></i> Send the money by M-Pesa yourself, then tap <b>Mark as paid</b> and enter the M-Pesa code. Declining returns the money to the user\'s balance.</p>' +
      (r.withdrawals.length ? '<div class="a-list">' + r.withdrawals.map(function(w){
        return '<article class="a-item' + (w.status === 'pending' ? '' : ' done') + '"><div class="ai-main"><div class="ai-h"><b>KES ' + kes(w.amount) + '</b>' + statusPill(w.status) + '</div>' +
          '<div class="ai-meta"><b>' + esc(w.username) + '</b> · M-Pesa <b>' + esc(w.phone) + '</b> · ' + WW.ago(w.createdAt) + '</div>' +
          '<div class="ai-meta">Balance still available after this: KES ' + kes(w.available) + (w.mpesaRef ? ' · Ref <b>' + esc(w.mpesaRef) + '</b>' : '') + (w.paidBy ? ' · paid by ' + esc(w.paidBy) : '') + (w.reason ? ' · ' + esc(w.reason) : '') + '</div>' +
          (w.status === 'pending' ? '<div class="ai-act"><button class="b-no" data-wd="' + w.id + '" data-a="reject"><i data-lucide="x"></i> Decline</button><button class="b-ok" data-wd="' + w.id + '" data-a="paid"><i data-lucide="send"></i> Mark as paid</button></div>' : '') +
          '</div></article>'; }).join('') + '</div>' : empty('wallet', state.wdStatus === 'pending' ? 'No withdrawals waiting.' : 'Nothing here.'));
  }

  async function users(only){
    var status = only || state.userStatus;
    var r = await WW.api('/admin/users?status=' + status + '&q=' + encodeURIComponent(state.q));
    V.innerHTML = (only ? '<p class="a-note"><i data-lucide="info"></i> New accounts wait here when <b>Approve new accounts</b> is on in Settings. Approving lets them sign in.</p>' :
        '<div class="a-bar">' + chips('userStatus', [['all', 'All'], ['active', 'Active'], ['pending', 'Waiting'], ['blocked', 'Blocked']], state.userStatus) +
        '<div class="a-search"><i data-lucide="search"></i><input id="uq" placeholder="Search name or phone" value="' + esc(state.q) + '"></div></div>') +
      (r.users.length ? '<div class="a-list">' + r.users.map(function(u){
        var acts = u.isAdmin ? '<span class="tag">Admin</span>' :
          (u.status === 'pending' ? '<button class="b-ok" data-user="' + u.id + '" data-a="approve"><i data-lucide="user-check"></i> Approve account</button>' : '') +
          (u.status !== 'pending' ? (u.status === 'blocked' ? '<button class="b-ok" data-user="' + u.id + '" data-a="unblock">Unblock</button>' : '<button class="b-no" data-user="' + u.id + '" data-a="block"><i data-lucide="ban"></i> Block</button>') : '') +
          '<button class="b-plain" data-user="' + u.id + '" data-a="reset-password"><i data-lucide="key-round"></i> Reset password</button>';
        return '<article class="a-item"><span class="u-av">' + esc(u.username.slice(0, 2).toUpperCase()) + '</span><div class="ai-main"><div class="ai-h"><b>' + esc(u.username) + '</b>' + statusPill(u.status) + '</div>' +
          '<div class="ai-meta">' + esc(u.phone) + ' · joined ' + WW.ago(u.createdAt) + (u.invitedBy ? ' · invited by <b>' + esc(u.invitedBy) + '</b>' : '') + ' · code ' + esc(u.refCode) + '</div>' +
          '<div class="u-nums"><span><small>Available</small>KES ' + kes0(u.available) + '</span><span><small>Lifetime</small>KES ' + kes0(u.lifetime) + '</span><span><small>Withdrawn</small>KES ' + kes0(u.withdrawn) + '</span><span><small>Tasks</small>' + u.tasks + '</span><span><small>Team</small>' + u.team + '</span></div>' +
          '<div class="ai-act">' + acts + '</div></div></article>'; }).join('') + '</div>' : empty('users', only ? 'No accounts waiting for approval.' : 'No users found.'));
    var uq = $('uq'); if (uq) { var t; uq.oninput = function(){ clearTimeout(t); t = setTimeout(function(){ state.q = uq.value.trim(); render().then(function(){ var n = $('uq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }, 300); }; }
  }

  async function catalog(){
    var r = await WW.api('/admin/catalog');
    if (!state.catKey) state.catKey = r.categories[0].key;
    var c = r.categories.find(function(x){ return x.key === state.catKey; });
    V.innerHTML = '<div class="a-bar">' + chips('catKey', r.categories.map(function(x){ return [x.key, x.name]; }), state.catKey) + '</div>' +
      '<p class="a-note"><i data-lucide="info"></i> Change a reward and tap Save. Switch a task off to hide it from users. Changes apply to new submissions straight away.</p>' +
      '<div class="a-cat">' + c.items.map(function(it){
        return '<div class="cat-row' + (it.active ? '' : ' off') + '" data-item="' + it.id + '"><div class="cr-name"><b>' + esc(it.name) + '</b><small>' + it.done + ' approved' + (it.domain ? ' · ' + esc(it.domain) : '') + '</small></div>' +
          '<label class="cr-rw">KES<input type="number" min="0" value="' + it.reward + '" data-f="reward"></label>' +
          (state.catKey === 'videos' ? '<input class="cr-url" data-f="url" value="' + esc(it.url || '') + '" placeholder="https://www.youtube.com/embed/VIDEO_ID">' : '') +
          '<label class="switch"><input type="checkbox" data-f="active"' + (it.active ? ' checked' : '') + '><i></i></label><button class="b-ok sm" data-save="' + it.id + '">Save</button></div>'; }).join('') + '</div>';
  }

  async function community(){
    var r = await WW.api('/admin/community');
    V.innerHTML = '<p class="a-note"><i data-lucide="info"></i> Remove messages that are rude, spam, or share private details like PINs or phone numbers.</p>' +
      (r.messages.length ? '<div class="a-list">' + r.messages.map(function(m){
        return '<article class="a-item"><span class="u-av">' + esc(m.username.slice(0, 2).toUpperCase()) + '</span><div class="ai-main"><div class="ai-h"><b>' + esc(m.username) + '</b><em class="ago">' + WW.ago(m.createdAt) + '</em></div>' +
          '<div class="ai-answer"><p>' + esc(m.text) + '</p></div><div class="ai-act"><button class="b-no" data-msg="' + m.id + '"><i data-lucide="trash-2"></i> Delete</button></div></div></article>'; }).join('') + '</div>' : empty('messages-square', 'No chat messages yet.'));
  }


  async function loans(){
    var r = await WW.api('/admin/loans');
    V.innerHTML = '<p class="a-note"><i data-lucide="info"></i> Review loan requests here. Only an admin can approve or decline a request. Approval does not automatically disburse funds.</p>' +
      (r.requests.length ? '<div class="a-list">' + r.requests.map(function(x){ return '<article class="a-item"><div class="ai-main"><div class="ai-h"><b>KES '+kes0(x.amount)+'</b>'+statusPill(x.status)+'</div><div class="ai-meta"><b>'+esc(x.username)+'</b> · '+esc(x.phone)+' · '+x.months+' months · '+WW.ago(x.createdAt)+'</div><p>'+esc(x.purpose)+'</p>'+(x.status==='pending' ? '<div class="ai-act"><button class="b-no" data-loan="'+x.id+'" data-a="reject">Decline</button><button class="b-ok" data-loan="'+x.id+'" data-a="approve">Approve request</button></div>' : (x.reason ? '<small>'+esc(x.reason)+'</small>' : ''))+'</div></article>'; }).join('')+'</div>' : empty('hand-coins','No loan requests yet.'));
  }

  async function settings(){
    var s = (await WW.api('/admin/settings')).settings;
    V.innerHTML = '<section class="a-card set">' +
      setRow('Auto-approve tasks', 'Credit users the moment they submit a task, without your review. Useful for testing; keep it off for a live site.', '<label class="switch"><input type="checkbox" id="sAuto"' + (s.autoApprove ? ' checked' : '') + '><i></i></label>') +
      setRow('Approve new accounts', 'New sign-ups wait in "New accounts" until you approve them.', '<label class="switch"><input type="checkbox" id="sAcc"' + (s.requireAccountApproval ? ' checked' : '') + '><i></i></label>') +
      setRow('Referral commission', 'Share of each approved task paid to whoever invited the user.', '<label class="cr-rw"><input type="number" id="sCom" min="0" max="50" step="1" value="' + Math.round(s.commissionRate * 100) + '">%</label>') +
      setRow('Minimum withdrawal', 'Smallest amount a user can request.', '<label class="cr-rw">KES<input type="number" id="sMin" min="0" value="' + s.minWithdraw + '"></label>') +
      '<div class="set-foot"><button class="btn-primary" id="sSave">Save settings</button></div></section>';
    $('sSave').onclick = async function(){
      try { await WW.api('/admin/settings', { method: 'PUT', body: { autoApprove: $('sAuto').checked, requireAccountApproval: $('sAcc').checked,
        commissionRate: (+$('sCom').value || 0) / 100, minWithdraw: +$('sMin').value || 0 } }); toast('Settings saved', '', 'settings'); }
      catch(e){ err(e); }
    };
  }
  function setRow(t, d, ctl){ return '<div class="set-row"><div><b>' + t + '</b><small>' + d + '</small></div>' + ctl + '</div>'; }

  async function auditView(){
    var r = await WW.api('/admin/audit');
    V.innerHTML = '<section class="a-card">' + (r.audit.length ? r.audit.map(auditRow).join('') : empty('scroll-text', 'No admin actions yet.')) + '</section>';
  }

  async function render(){
    try {
      if (state.view !== 'overview') refreshCounts();
      var v = state.view;
      await (v === 'overview' ? overview() : v === 'tasks' ? tasks() : v === 'withdrawals' ? withdrawals() : v === 'accounts' ? users('pending') :
        v === 'users' ? users() : v === 'loans' ? loans() : v === 'catalog' ? catalog() : v === 'community' ? community() : v === 'settings' ? settings() : auditView());
      lucide.createIcons();
    } catch(e){ V.innerHTML = empty('wifi-off', esc(e.message)); lucide.createIcons(); }
  }

  /* ---------- actions ---------- */
  V.addEventListener('click', async function(e){
    var g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
    var ch = e.target.closest('[data-chips] [data-v]');
    if (ch) { state[ch.parentNode.dataset.chips] = ch.dataset.v; state.sel = {}; return render(); }
    var b = e.target.closest('button'); if (!b) return;
    try {
      if (b.dataset.sub) {
        var body = {};
        if (b.dataset.a === 'reject') { var r = await ask({ title: 'Reject this submission?', input: { label: 'Reason (the user will see this)', value: 'Please add more detail and try again.' }, ok: 'Reject', danger: true }); if (r === null) return; body.reason = r; }
        b.disabled = true; await WW.api('/admin/submissions/' + b.dataset.sub + '/' + b.dataset.a, { body: body });
        toast(b.dataset.a === 'approve' ? 'Approved · user credited' : 'Rejected', '', b.dataset.a === 'approve' ? 'badge-check' : 'x'); render();
      } else if (b.dataset.wd) {
        var body2 = {};
        if (b.dataset.a === 'paid') { var ref = await ask({ title: 'Mark as paid', text: 'Only do this after you have sent the money by M-Pesa.', input: { label: 'M-Pesa transaction code', placeholder: 'e.g. SLK4H7XQ2P' }, ok: 'Mark as paid' }); if (ref === null) return; body2.mpesaRef = ref; }
        else { var why = await ask({ title: 'Decline this withdrawal?', text: 'The money goes back to the user\'s balance.', input: { label: 'Reason (optional)', value: '' }, ok: 'Decline', danger: true }); if (why === null) return; body2.reason = why; }
        b.disabled = true; await WW.api('/admin/withdrawals/' + b.dataset.wd + '/' + b.dataset.a, { body: body2 }); toast(b.dataset.a === 'paid' ? 'Marked as paid' : 'Withdrawal declined', '', 'check'); render();
      } else if (b.dataset.user) {
        var a = b.dataset.a;
        if (a === 'block' && !(await ask({ title: 'Block this user?', text: 'They will not be able to sign in until you unblock them.', ok: 'Block', danger: true }))) return;
        if (a === 'reset-password' && !(await ask({ title: 'Reset password?', text: 'A new temporary password will be created. Send it to the user privately.', ok: 'Reset' }))) return;
        b.disabled = true; var x = await WW.api('/admin/users/' + b.dataset.user + '/' + a, { body: {} });
        if (x.tempPassword) await ask({ title: 'New temporary password', html: '<div class="temp-pw">' + esc(x.tempPassword) + '</div><p class="a-note">Send this to the user privately. They can change it in Profile &amp; security.</p>', ok: 'Done' });
        else toast({ approve: 'Account approved', block: 'User blocked', unblock: 'User unblocked' }[a], '', 'check');
        render();
      } else if (b.dataset.save) {
        var row = b.closest('[data-item]'), body3 = { reward: row.querySelector('[data-f=reward]').value, active: row.querySelector('[data-f=active]').checked };
        var u = row.querySelector('[data-f=url]'); if (u) body3.url = u.value;
        b.disabled = true; await WW.api('/admin/catalog/' + b.dataset.save, { method: 'PUT', body: body3 }); toast('Task saved', '', 'check'); b.disabled = false; row.classList.toggle('off', !body3.active);
      } else if (b.dataset.loan) {
        var reason = '';
        if (b.dataset.a === 'reject') { reason = await ask({ title: 'Decline loan request?', input: { label: 'Reason (user will see this)', value: 'Please contact support for more information.' }, ok: 'Decline', danger: true }); if (reason === null) return; }
        else if (!(await ask({ title: 'Approve loan request?', text: 'This records admin approval only. It does not send money automatically.', ok: 'Approve' }))) return;
        b.disabled = true; await WW.api('/admin/loans/' + b.dataset.loan + '/' + b.dataset.a, { body: { reason: reason } }); toast(b.dataset.a === 'approve' ? 'Loan request approved' : 'Loan request declined', '', 'check'); render();
      } else if (b.dataset.msg) {
        if (!(await ask({ title: 'Delete this message?', ok: 'Delete', danger: true }))) return;
        await WW.api('/community/' + b.dataset.msg, { method: 'DELETE' }); toast('Message deleted', '', 'trash-2'); render();
      }
    } catch(er){ err(er); b.disabled = false; }
  });

  /* ---------- start ---------- */
  (async function(){
    try {
      var me = (await WW.api('/me')).user;
      if (!me.isAdmin) { location.replace('/dashboard'); return; }
      $('meName').textContent = me.username; $('meAv').textContent = me.username.slice(0, 2).toUpperCase();
    } catch(e){ return; }
    var h = location.hash.slice(1); go(TITLES[h] ? h : 'overview');
    window.addEventListener('hashchange', function(){ var v = location.hash.slice(1); if (TITLES[v] && v !== state.view) go(v); });
    setInterval(function(){ if (!document.hidden) refreshCounts(); }, 20000);
  })();
  lucide.createIcons(); if (window.wwSyncThemeIcons) wwSyncThemeIcons();
})(window.WW);
