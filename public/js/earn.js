/* WealthWay task pages: /earn?cat=apps | hotels | videos | surveys | ai | writing
   plus affiliate, leaderboard, history and "coming soon" pages. */
(function(WW){
  var esc = WW.esc, kes = WW.kes, kes0 = WW.kes0;
  var P = document.getElementById('page');
  var cat = new URLSearchParams(location.search).get('cat') || 'apps';
  if (cat === 'history') document.body.dataset.page = 'history';
  var data = null, tab = 'all', chip = 'all', q = '';

  var PALETTE = ['#1f8f70','#4f46e5','#f97316','#111111','#0f5e49','#3730a3','#ea580c','#29ab87'];
  function hue(s){ var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PALETTE[h % PALETTE.length]; }
  function initials(s){ return s.replace(/[^A-Za-z0-9 &]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(function(w){ return w[0]; }).join('').toUpperCase(); }

  var VERB = { apps: 'Rate this app', hotels: 'Write a review', videos: 'Watch & claim', surveys: 'Start survey', ai: 'Start task', writing: 'Start writing' };
  function btn(it){
    if (it.status === 'pending') return '<button class="t-btn wait" disabled><i data-lucide="clock"></i> Waiting for review</button>';
    if (it.status === 'approved') return '<button class="t-btn done" disabled><i data-lucide="badge-check"></i> Approved · KES ' + kes0(it.reward) + ' paid</button>';
    if (it.status === 'rejected') return '<button class="t-btn" data-open="' + it.id + '"><i data-lucide="rotate-ccw"></i> Try again</button>';
    return it.unlocked ? '<button class="t-btn lock" data-open="' + it.id + '"><i data-lucide="play"></i> Start task</button>' : '<button class="t-btn lock" data-open="' + it.id + '"><i data-lucide="lock"></i> Pay KES 100 to unlock</button>'; 
  }
  var reward = function(it){ return '<span class="rw">+KES ' + kes0(it.reward) + '</span>'; };

  /* ---------- item cards per type ---------- */
  var CARD = {
    apps: function(it){
      return '<article class="item"><div class="it-top">' + WWArt.appLogo(it, '<span class="app-ic" style="background:' + hue(it.name) + '">' + esc(initials(it.name)) + '</span>') + reward(it) + '</div>' +
        '<h4>' + esc(it.name) + '</h4><div class="meta">' + esc(it.category) + ' · ' + esc(it.publisher) + '</div><p>' + esc(it.desc) + '</p>' + btn(it) + '</article>';
    },
    hotels: function(it){
      return '<article class="item media"><div class="thumb pic"' + (it.wiki && !it.image ? ' data-wiki="' + esc(it.wiki) + '"' : '') + '>' + WWArt.hotel(it) +
        '<span class="rate"><i data-lucide="star"></i> ' + it.rating + '</span>' + reward(it) + '</div>' +
        '<div class="ib"><h4>' + esc(it.name) + '</h4><div class="meta"><i data-lucide="map-pin"></i> ' + esc(it.address) + '</div>' +
        '<span class="tagchip">' + esc(it.tag) + '</span><p>' + esc(it.desc) + '</p>' + btn(it) + '</div></article>';
    },
    videos: function(it){
      return '<article class="item media"><div class="thumb pic vid">' + WWArt.video(it) + '<div class="vtxt"><span class="play"><i data-lucide="play"></i></span>' + (it.url ? '' : '<strong>' + esc(it.title) + '</strong>') + '</div>' +
        '<span class="rate"><i data-lucide="clock"></i> Watch ' + it.seconds + 's</span>' + reward(it) + '</div>' +
        '<div class="ib"><h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + ' <span class="meta">— ' + esc(it.by) + '</span></p>' + btn(it) + '</div></article>';
    },
    generic: function(it){
      var ic = '<span class="app-ic" style="background:' + data.category.color + '"><i data-lucide="' + data.category.icon + '"></i></span>';
      var bfb = it.brand ? '<span class="app-ic" style="background:' + hue(it.brand) + '">' + esc(initials(it.brand)) + '</span>' : ic;
      return '<article class="item"><div class="it-top">' + (it.domain ? '<div class="brand-row">' + WWArt.appLogo(it, bfb) + '<span>' + esc(it.brand) + '</span></div>' : ic) + reward(it) + '</div>' +
        '<h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + '</p>' + (it.questions ? '<div class="meta">' + it.questions.length + ' questions</div>' : '') +
        (it.minWords ? '<div class="meta">At least ' + it.minWords + ' words</div>' : '') + btn(it) + '</article>';
    },
  };
  var cardFor = function(it){ return (CARD[cat] || CARD.generic)(it); };
  var chipOf = function(it){ return cat === 'apps' ? it.category : cat === 'hotels' ? it.city : null; };

  /* ---------- main task page ---------- */
  function hero(){
    var c = data.category, s = data.summary, pct = s.total ? Math.round(s.done / s.total * 100) : 0;
    return '<section class="hero" style="--c:' + c.color + '"><div class="h-top"><span class="h-ic"><i data-lucide="' + c.icon + '"></i></span><div><div class="eyebrow">Earn</div><h1>' + esc(c.name) + '</h1></div></div>' +
      '<p>' + esc(c.blurb) + '</p><div class="h-prog"><div class="ring" style="--p:' + pct + '"><b>' + s.done + '/' + s.total + '</b><small>' + esc(c.unit) + '</small></div>' +
      '<div>KES <b>' + kes0(s.left) + '</b> left to earn</div></div>' +
      '<div class="h-row"><div><small>Earned</small><span>Added to your ' + esc(c.name) + ' wallet</span></div><b>KES ' + kes(s.earned) + '</b></div>' +
      (s.waiting ? '<div class="h-row"><div><small>Waiting for approval</small><span>Added once reviewed</span></div><b class="wait">+KES ' + kes(s.waiting) + '</b></div>' : '') +
      '<div class="h-row"><div><small>' + esc(c.payLabel) + '</small><span>' + esc(c.payNote) + '</span></div><b>KES ' + kes0(c.payMin) + (c.payMax !== c.payMin ? '–' + kes0(c.payMax) : '') + '</b></div>' +
      '<div class="h-row"><div><small>Task activation</small><span>Each individual task requires its own one-time unlock payment</span></div><b class="free">KES 100 / task</b></div></section>';
  }
  function topPaying(){
    var open = data.items.filter(function(i){ return i.status === 'open'; }).sort(function(a, b){ return b.reward - a.reward; }).slice(0, 8);
    if (!open.length) return '';
    return '<div class="sec sm"><h3><i data-lucide="trending-up"></i> Top paying</h3><span>Highest rewards you haven\'t done yet</span></div><div class="hscroll">' +
      open.map(function(it){
        var nm = it.name || it.title;
        var art = cat === 'hotels' || cat === 'videos' ? '<span class="tp-img pic"' + (cat === 'hotels' && it.wiki && !it.image ? ' data-wiki="' + esc(it.wiki) + '"' : '') + '>' + (cat === 'hotels' ? WWArt.hotel(it) : WWArt.video(it)) + '</span>'
          : cat === 'apps' || it.domain ? WWArt.appLogo(it, '<span class="app-ic" style="background:' + hue(nm) + '">' + esc(initials(nm)) + '</span>')
          : '<span class="app-ic" style="background:' + data.category.color + '"><i data-lucide="' + data.category.icon + '"></i></span>';
        return '<button class="tp" data-open="' + it.id + '">' + art + '<b>' + esc(it.brand ? it.brand : nm) + '</b><small>KES ' + kes0(it.reward) + '</small></button>';
      }).join('') + '</div>';
  }
  function list(){
    var items = data.items, done = items.filter(function(i){ return i.status === 'pending' || i.status === 'approved'; });
    var todo = items.length - done.length;
    var chips = {}; items.forEach(function(i){ var k = chipOf(i); if (k) chips[k] = (chips[k] || 0) + 1; });
    var shown = items.filter(function(i){
      var isDone = i.status === 'pending' || i.status === 'approved';
      if (tab === 'todo' && isDone) return false; if (tab === 'done' && !isDone) return false;
      if (chip !== 'all' && chipOf(i) !== chip) return false;
      var hay = [i.name, i.title, i.category, i.publisher, i.city, i.address, i.desc].join(' ').toLowerCase();
      return !q || hay.indexOf(q) > -1;
    });
    var verbDone = data.category.unit.charAt(0).toUpperCase() + data.category.unit.slice(1);
    return '<div class="tabs">' + [['all', 'All', items.length], ['todo', 'To ' + data.category.verb.toLowerCase(), todo], ['done', verbDone, done.length]].map(function(t){
        return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + ' <em>' + t[2] + '</em></button>'; }).join('') + '</div>' +
      '<div class="search"><i data-lucide="search"></i><input id="q" placeholder="Search ' + esc(data.category.name.toLowerCase()) + '…" value="' + esc(q) + '"></div>' +
      (Object.keys(chips).length ? '<div class="chips"><button data-chip="all" class="' + (chip === 'all' ? 'on' : '') + '">All' + (cat === 'apps' ? ' categories' : '') + '</button>' +
        Object.keys(chips).sort().map(function(k){ return '<button data-chip="' + esc(k) + '" class="' + (chip === k ? 'on' : '') + '">' + esc(k) + ' <em>' + chips[k] + '</em></button>'; }).join('') + '</div>' : '') +
      '<div class="items ' + cat + '" id="items">' + (shown.length ? shown.map(cardFor).join('') : '<div class="empty"><div class="ei"><i data-lucide="search-x"></i></div>Nothing here yet.</div>') + '</div>';
  }
  function draw(){
    P.innerHTML = hero() + topPaying() + '<div id="listWrap">' + list() + '</div>';
    lucide.createIcons(); bind(); WWArt.loadPhotos(P);
  }
  function redrawList(){ document.getElementById('listWrap').innerHTML = list(); lucide.createIcons(); bindList(); WWArt.loadPhotos(P); }
  function bind(){
    P.addEventListener('click', function(e){
      var o = e.target.closest('[data-open]'); if (o) return openTask(o.dataset.open);
      var t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; return redrawList(); }
      var c = e.target.closest('[data-chip]'); if (c) { chip = c.dataset.chip; return redrawList(); }
    });
    bindList();
  }
  function bindList(){
    var inp = document.getElementById('q'); if (!inp) return;
    inp.oninput = function(){ q = inp.value.trim().toLowerCase(); var pos = inp.selectionStart; redrawList(); var n = document.getElementById('q'); n.focus(); n.setSelectionRange(pos, pos); };
  }

  /* ---------- task forms ---------- */
  function stars(){ return '<div class="stars" id="stars">' + [1,2,3,4,5].map(function(n){ return '<button type="button" data-s="' + n + '" aria-label="' + n + ' stars"><i data-lucide="star"></i></button>'; }).join('') + '</div>'; }
  function submitBtn(it){ return '<div class="form-msg" id="tMsg"></div><button class="btn-primary" id="tGo">Submit · earn KES ' + kes0(it.reward) + '</button>'; }

  async function openTask(id){
    var it = data.items.find(function(i){ return i.id === id; }); if (!it || it.status === 'pending' || it.status === 'approved') return;
    if (!it.unlocked) {
      var payHtml = '<p class="f-note">Pay a one-time KES 100 activation fee to unlock this task. This payment does not unlock other tasks.</p><label class="f-lbl">M-Pesa phone number</label><input class="inp" id="taskPayPhone" value="" placeholder="07XX XXX XXX"><div class="form-msg" id="taskPayMsg"></div><button class="btn-primary" id="taskPayBtn">Send KES 100 STK Push</button>';
      WW.sheet({ eyebrow: 'Task activation · KES 100', title: 'Unlock this task', icon: 'lock', color: data.category.color, html: payHtml, onMount: function(box){
        box.querySelector('#taskPayPhone').value = (WW.state.user && WW.state.user.phone) || '';
        box.querySelector('#taskPayBtn').onclick = async function(){
          var b = this, msg = box.querySelector('#taskPayMsg'); b.disabled = true; b.textContent = 'Sending STK Push…'; msg.textContent = '';
          try {
            var start = await WW.api('/payments/start', { body: { kind: 'task', itemId: id, phone: box.querySelector('#taskPayPhone').value } });
            if (start.alreadyPaid) { it.unlocked = true; WW.closeSheet(); return openTaskForm(id); }
            msg.textContent = start.displayText || 'Check your phone and enter your M-Pesa PIN.'; b.textContent = 'Waiting for payment…';
            for (var attempt = 0; attempt < 36; attempt++) {
              await new Promise(function(resolve){ setTimeout(resolve, 5000); });
              var status = await WW.api('/payments/' + encodeURIComponent(start.reference));
              if (status.status === 'success') { it.unlocked = true; WW.closeSheet(); WW.toast('Task unlocked', 'Your KES 100 payment was confirmed.', 'badge-check'); return openTaskForm(id); }
              if (status.status === 'failed' || status.status === 'abandoned') throw new Error(status.failureReason || 'Payment was not completed. Please try again.');
            }
            throw new Error('Payment is still pending. If you approved the prompt, wait a moment and refresh the task list.');
          } catch(e){ msg.textContent = e.message; b.disabled = false; b.textContent = 'Try payment again'; }
        };
      }}); return;
    }
    return openTaskForm(id);
  }

  function openTaskForm(id){
    var it = data.items.find(function(i){ return i.id === id; }); if (!it || it.status === 'pending' || it.status === 'approved') return;
    var nm = it.name || it.title, html = '', collect;
    if (cat === 'apps' || cat === 'hotels') {
      html = '<p class="f-note">' + esc(it.desc) + '</p><label class="f-lbl">Your rating</label>' + stars() +
        '<label class="f-lbl">' + (cat === 'apps' ? 'What do you like or dislike about this app?' : 'Describe what makes this hotel stand out') + '</label>' +
        '<textarea id="tText" rows="4" placeholder="Be honest and specific (at least 20 characters)"></textarea>' + submitBtn(it);
      collect = function(b){ return { stars: Number(b.dataset.stars || 0), text: b.querySelector('#tText').value }; };
    } else if (cat === 'videos') {
      var vid = (/embed\/([A-Za-z0-9_-]{11})/.exec(it.url || '') || [])[1];
      var player = it.url ? '<div class="player"><iframe src="' + esc(it.url) + '" title="' + esc(nm) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>' +
          (vid ? '<a class="yt-link" href="https://www.youtube.com/watch?v=' + vid + '" target="_blank" rel="noopener"><i data-lucide="external-link"></i> Video not playing? Open on YouTube</a>' : '')
        : '<div class="player ph pic">' + WWArt.video(it) + '<div class="vtxt"><span class="play"><i data-lucide="play"></i></span><strong>' + esc(nm) + '</strong></div></div>';
      html = player + '<div class="watch"><div class="bar"><i id="wBar"></i></div><span id="wTxt">0 / ' + it.seconds + 's</span></div>' +
        '<label class="f-lbl">' + esc(it.question) + '</label><div class="opts">' + it.options.map(function(o, i){ return '<label class="opt"><input type="radio" name="vq" value="' + i + '"> ' + esc(o) + '</label>'; }).join('') + '</div>' +
        submitBtn(it);
      collect = function(b){ var r = b.querySelector('input[name=vq]:checked'); return { watched: Number(b.dataset.watched || 0), choice: r ? Number(r.value) : -1 }; };
    } else if (cat === 'surveys') {
      html = it.questions.map(function(qq, i){ return '<label class="f-lbl">' + (i + 1) + '. ' + esc(qq) + '</label><input class="inp" data-qa="' + i + '" placeholder="Your answer">'; }).join('') + submitBtn(it);
      collect = function(b){ return { answers: [].map.call(b.querySelectorAll('[data-qa]'), function(x){ return x.value; }) }; };
    } else if (cat === 'ai') {
      html = '<p class="f-note">' + esc(it.desc) + '</p><div class="opts">' + it.options.map(function(o, i){ return '<label class="opt big"><input type="radio" name="ai" value="' + i + '"> ' + esc(o) + '</label>'; }).join('') + '</div>' +
        '<label class="f-lbl">Why is it better?</label><textarea id="tText" rows="3" placeholder="One or two sentences"></textarea>' + submitBtn(it);
      collect = function(b){ var r = b.querySelector('input[name=ai]:checked'); return { choice: r ? Number(r.value) : -1, text: b.querySelector('#tText').value }; };
    } else if (cat === 'writing') {
      html = '<p class="f-note"><b>Brief:</b> ' + esc(it.desc) + '</p><textarea id="tText" rows="8" placeholder="Write your original piece here"></textarea><div class="wc" id="wc">0 / ' + it.minWords + ' words</div>' + submitBtn(it);
      collect = function(b){ return { text: b.querySelector('#tText').value }; };
    }
    var timer = null;
    WW.sheet({ eyebrow: data.category.name + ' · KES ' + kes0(it.reward), title: nm, icon: data.category.icon, color: data.category.color, html: html,
      onMount: function(b){
        var st = b.querySelector('#stars');
        if (st) st.onclick = function(e){ var s = e.target.closest('[data-s]'); if (!s) return; b.dataset.stars = s.dataset.s;
          [].forEach.call(st.children, function(x){ x.classList.toggle('on', Number(x.dataset.s) <= Number(s.dataset.s)); }); };
        var wc = b.querySelector('#wc');
        if (wc) b.querySelector('#tText').oninput = function(){ var n = this.value.split(/\s+/).filter(Boolean).length; wc.textContent = n + ' / ' + it.minWords + ' words'; wc.classList.toggle('ok', n >= it.minWords); };
        if (cat === 'videos') {
          var sec = 0; b.dataset.watched = 0;
          timer = setInterval(function(){
            if (document.hidden) return; sec = Math.min(it.seconds, sec + 1); b.dataset.watched = sec;
            b.querySelector('#wBar').style.width = (sec / it.seconds * 100) + '%'; b.querySelector('#wTxt').textContent = sec + ' / ' + it.seconds + 's';
            if (sec >= it.seconds) { clearInterval(timer); b.querySelector('#wTxt').textContent = 'Watched ✓'; }
          }, 1000);
          WW.onSheetClose = function(){ clearInterval(timer); };
        }
        b.querySelector('#tGo').onclick = async function(){
          var go = this, msg = b.querySelector('#tMsg'); go.disabled = true; msg.textContent = '';
          try {
            var r = await WW.api('/tasks/' + cat + '/' + it.id + '/submit', { body: collect(b) });
            it.status = r.submission.status; WW.closeSheet();
            if (it.status === 'approved') WW.toast('KES ' + kes0(it.reward) + ' added', 'Credited to your ' + data.category.name + ' wallet and today\'s earnings.', 'badge-check');
            else WW.toast('Submitted for review', nm + ' · KES ' + kes0(it.reward) + ' once approved', 'clock');
            load(true);
          } catch(e){ msg.textContent = e.message; go.disabled = false; }
        };
      } });
  }

  /* ---------- special pages ---------- */
  function simpleHero(icon, color, eyebrow, title, text){
    return '<section class="hero" style="--c:' + color + '"><div class="h-top"><span class="h-ic"><i data-lucide="' + icon + '"></i></span><div><div class="eyebrow">' + esc(eyebrow) + '</div><h1>' + esc(title) + '</h1></div></div><p>' + esc(text) + '</p></section>';
  }
  async function affiliate(){
    var t = await WW.api('/team');
    P.innerHTML = simpleHero('users', '#1f8f70', 'Invite & compete', 'Affiliate Network', 'Earn ' + Math.round(t.rate * 100) + '% of every approved task completed by people you invite.') +
      '<section class="panel"><div class="h-row"><div><small>Team members</small></div><b>' + t.team.length + '</b></div>' +
      '<div class="h-row"><div><small>Commission earned</small></div><b>KES ' + kes(t.commission) + '</b></div>' +
      '<div class="ref-box"><code>' + esc(WW.refLink()) + '</code><button class="copy" data-action="copy-ref"><i data-lucide="copy"></i> Copy</button></div></section>' +
      '<div class="sec sm"><h3><i data-lucide="users"></i> My team</h3></div><section class="panel">' +
      (t.team.length ? t.team.map(function(m){ return '<div class="act-row"><span class="ar-ic ' + (m.active ? 'approved' : 'pending') + '"><i data-lucide="user"></i></span><div><b>' + esc(m.username) + '</b><small>Joined ' + WW.ago(m.joined) + '</small></div><span class="ar-amt ' + (m.active ? 'approved' : '') + '">' + (m.active ? 'Active' : 'Not active yet') + '</span></div>'; }).join('')
        : '<div class="empty"><div class="ei"><i data-lucide="user-plus"></i></div>No team members yet. Share your link to invite friends.</div>') + '</section>';
  }
  async function leaderboard(){
    var r = await WW.api('/leaderboard');
    P.innerHTML = simpleHero('trophy', '#f97316', 'Invite & compete', 'Leaderboard', 'Top earners by approved tasks. Names are hidden for privacy.') +
      '<section class="panel">' + (r.rows.length ? r.rows.map(function(x){
        return '<div class="act-row' + (x.me ? ' me' : '') + '"><span class="rank r' + x.rank + '">' + x.rank + '</span><div><b>' + esc(x.name) + (x.me ? ' (you)' : '') + '</b></div><span class="ar-amt approved">KES ' + kes(x.amount) + '</span></div>'; }).join('')
        : '<div class="empty"><div class="ei"><i data-lucide="trophy"></i></div>No approved tasks yet. Be the first on the board.</div>') + '</section>';
  }
  async function history(){
    var d = WW.state.dash || await WW.loadShell(), w = (await WW.api('/withdrawals')).withdrawals;
    P.innerHTML = simpleHero('history', '#111111', 'Wallet', 'Activity & payouts', 'Your task submissions and M-Pesa withdrawals.') +
      '<div class="sec sm"><h3><i data-lucide="send"></i> Withdrawals</h3><button class="pill" data-action="withdraw">Withdraw <i data-lucide="arrow-right"></i></button></div><section class="panel">' +
      (w.length ? w.map(function(x){ return '<div class="act-row"><span class="ar-ic ' + x.status + '"><i data-lucide="send"></i></span><div><b>KES ' + kes(x.amount) + ' to M-Pesa</b><small>' + x.status + ' · ' + WW.ago(x.createdAt) + (x.mpesaRef ? ' · ref ' + esc(x.mpesaRef) : '') + '</small></div><span class="ar-amt ' + x.status + '">' + x.status + '</span></div>'; }).join('')
        : '<div class="empty"><div class="ei"><i data-lucide="wallet"></i></div>No withdrawals yet.</div>') + '</section>' +
      '<div class="sec sm"><h3><i data-lucide="list-checks"></i> Recent tasks</h3></div><section class="panel">' +
      (d.activity.filter(function(a){ return a.kind === 'task'; }).map(function(a){ return '<div class="act-row"><span class="ar-ic ' + a.status + '"><i data-lucide="check-circle-2"></i></span><div><b>' + esc(a.title) + '</b><small>' + a.status + ' · ' + WW.ago(a.at) + '</small></div><span class="ar-amt ' + a.status + '">KES ' + kes(a.reward) + '</span></div>'; }).join('')
        || '<div class="empty"><div class="ei"><i data-lucide="inbox"></i></div>No tasks yet.</div>') + '</section>';
  }
  var SOON = {
    connect: { tag: 'Community', text: 'Meet other WealthWay members, swap tips and team up on tasks.', features: [['messages-square','Member chat','Talk to people on the platform in one place'],['users','Study groups','Work through tasks together and share ideas'],['shield-check','Safe by design','Report and block tools from day one']] },
    walk: { tag: 'Health', text: 'Track your daily steps and reach weekly walking goals.', features: [['footprints','Step goals','Set a daily target that suits you'],['trophy','Weekly challenges','Friendly step challenges with your team'],['activity','Progress charts','See your week at a glance']] },
    digital: { tag: 'Shop', text: 'Guides and templates to grow your skills, from budgeting to CV writing.', features: [['book-open','Practical guides','Money, farming, jobs and business'],['file-text','Templates','CVs, budgets and business plans'],['download','Read on your phone','Download and keep forever']] },
    loans: { tag: 'Money', text: 'Learn how loans work, compare offers and plan repayments before you borrow.', features: [['calculator','Repayment calculator','See the true cost before you borrow'],['scale','Compare lenders','Licensed lenders side by side'],['alert-triangle','Spot loan scams','Real lenders never ask for an upfront fee']] },
    y99: { tag: 'Learning', text: 'Short Swahili lessons for people around the world, taught by members.', features: [['languages','Bite-size lessons','Five minutes a day'],['mic','Pronunciation','Listen and repeat with native speakers'],['award','Certificates','Show off your progress']] },
    spin: { tag: 'Rewards', text: 'A daily bonus wheel for active members.', features: [['calendar-check','Daily bonus','One free spin when you complete tasks'],['gift','Prizes','Bonus points and badges'],['sparkles','No stake','Nothing to pay, ever']] },
    aviator: { tag: 'Learning', text: 'Learn the maths of risk and probability with interactive lessons.', features: [['graduation-cap','Probability basics','Why the house always wins'],['line-chart','Simulations','See how luck plays out over time'],['shield','Money safety','Protect your savings']] },
    forex: { tag: 'Learning', text: 'Learn how currency markets work with a practice account.', features: [['candlestick-chart','Charts explained','Read price charts step by step'],['wallet','Practice account','Virtual money only, no real risk'],['book-open','Daily lessons','Short lessons for beginners']] },
  };
  async function soon(c){
    var s = SOON[c.key] || { tag: 'Coming soon', text: 'This feature is being prepared.', features: [] };
    var info = { count: 0, subscribed: false }; try { info = await WW.api('/notify/' + c.key); } catch(e){}
    P.innerHTML = '<section class="soon-hero" style="--c:' + c.color + '"><div class="sh-art"><span class="big-ic"><i data-lucide="' + c.icon + '"></i></span><span class="lock-badge"><i data-lucide="hourglass"></i></span></div>' +
      '<div class="eyebrow">' + esc(s.tag) + ' · Coming soon</div><h1>' + esc(c.name) + '</h1><p>' + esc(s.text) + '</p>' +
      '<div class="waiting"><i data-lucide="users"></i> <span id="wCount"></span></div>' +
      '<button class="btn-primary" id="notifyBtn"></button></section>' +
      (s.features.length ? '<div class="sec sm"><h3><i data-lucide="sparkles"></i> What\'s coming</h3></div><section class="feat">' + s.features.map(function(f){
        return '<div class="ft"><span style="--c:' + c.color + '"><i data-lucide="' + f[0] + '"></i></span><div><b>' + esc(f[1]) + '</b><small>' + esc(f[2]) + '</small></div></div>'; }).join('') + '</section>' : '') +
      '<section class="panel center-pad"><p>While you wait, try one of the open ways to earn.</p><button class="btn-ghost wide" id="openSheet">See open tasks</button></section>';
    var nb = document.getElementById('notifyBtn');
    function setCount(n){ document.getElementById('wCount').innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'person is' : 'people are') + ' waiting'; }
    setCount(info.count);
    function setBtn(on){ nb.innerHTML = on ? '<i data-lucide="bell-ring"></i> You\'ll be notified' : '<i data-lucide="bell"></i> Notify me when it opens'; nb.classList.toggle('on', on); lucide.createIcons(); }
    setBtn(info.subscribed);
    nb.onclick = async function(){
      try { var r = await WW.api('/notify/' + c.key, { body: {} }); setBtn(r.subscribed); setCount(r.count);
            WW.toast(r.subscribed ? 'We\'ll let you know' : 'Notification turned off', c.name, r.subscribed ? 'bell-ring' : 'bell-off'); }
      catch(e){ WW.toast('Error', e.message, 'circle-x', '#ef4444'); }
    };
    document.getElementById('openSheet').onclick = WW.openEarn;
  }

  /* ---------- load ---------- */
  async function load(keepUi){
    try {
      if (!WW.state.cats.length) WW.state.cats = (await WW.api('/categories')).categories;
      if (!keepUi) WW.loadShell().catch(function(){});
      var c = WW.state.cats.find(function(x){ return x.key === cat; });
      if (cat === 'history') { document.title = 'Activity · WealthWay'; await history(); }
      else if (!c) { P.innerHTML = simpleHero('circle-help', '#111', 'Oops', 'Page not found', 'That task type does not exist.'); }
      else {
        document.title = c.name + ' · WealthWay';
        if (c.page === 'affiliate') await affiliate();
        else if (c.page === 'leaderboard') await leaderboard();
        else if (c.page === 'feature') await WWFeat.render(c, P);
        else if (c.status === 'soon') await soon(c);
        else { data = await WW.api('/tasks/' + cat); if (keepUi && document.getElementById('listWrap')) { P.querySelector('.hero').outerHTML = hero(); redrawList(); } else draw(); }
      }
      lucide.createIcons();
    } catch(e){ P.innerHTML = '<div class="empty"><div class="ei"><i data-lucide="wifi-off"></i></div>' + esc(e.message) + '</div>'; lucide.createIcons(); }
  }
  load();
})(window.WW);
