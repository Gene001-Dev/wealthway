/* WealthWay dashboard: loads real figures from /api/dashboard and renders them. */
(function(WW){
  var $ = function(id){ return document.getElementById(id); };
  var esc = WW.esc, kes = WW.kes;

  function card(cls, label, amount, sub, icon, badge){
    return '<article class="card ' + cls + '"><div class="lbl">' + esc(label) + '</div>' +
      '<div class="amt"><small>KES</small><b>' + kes(amount) + '</b></div>' +
      '<div class="sub' + (sub ? ' dot' : '') + '">' + (sub ? esc(sub) : '&nbsp;') + '</div>' +
      (badge ? '<span class="chip">' + esc(badge) + '</span>' : '') +
      '<span class="corner"><i data-lucide="' + icon + '"></i></span></article>';
  }

  function render(d){
    WW.fillShell(d);
    var s = d.stats;
    var availSub = s.pending ? 'KES ' + kes(s.pending) + ' withdrawal pending' : (s.referral ? 'Includes KES ' + kes(s.referral) + ' referral' : 'Ready to withdraw');
    $('stats').innerHTML =
      card('c-green', 'Available balance', s.available, availSub, 'arrow-up-right', s.pendingTasks ? '+' + WW.kes0(s.pendingTasks) + ' pending' : '') +
      card('c-orange', 'Today', s.today, s.pendingToday ? '+KES ' + kes(s.pendingToday) + ' waiting for approval' : 'Earned today', 'sparkles') +
      card('c-magenta', 'Withdrawn', s.withdrawn, s.payouts + ' payout' + (s.payouts === 1 ? '' : 's'), 'arrow-down-left') +
      card('c-indigo', 'Lifetime', s.lifetime, 'All-time approved', 'trophy');

    var byKey = {}; d.wallets.forEach(function(w){ byKey[w.key] = w; });
    var earningKeys = ['apps', 'hotels', 'surveys', 'videos', 'ai', 'writing', 'connect', 'walk', 'digital'];
    var live = WW.state.cats.filter(function(c){ return c.status === 'live' && earningKeys.indexOf(c.key) !== -1; });
    $('tasks').innerHTML = live.map(function(c){
      var w = byKey[c.key] || { amount: 0, today: 0, pending: 0 };
      return '<a href="/earn?cat=' + c.key + '" class="task" style="--accent:' + c.color + '"><span class="ti"><i data-lucide="' + c.icon + '"></i></span>' +
        '<div><div class="tag">' + (c.count ? c.count + ' tasks' : 'Member activity') + '</div><h4>' + esc(c.name) + '</h4><p>' + (w.pending ? '+KES ' + WW.kes0(w.pending) + ' pending' : 'Tap to start') + '</p></div>' +
        '<div class="earned"><small>TODAY</small><b><span>KES</span>' + kes(w.today) + '</b><small class="life">LIFETIME · KES ' + kes(w.amount) + '</small></div></a>';
    }).join('');

    $('refLink').textContent = WW.refLink();
    $('refEarnings').textContent = 'Referral earnings · Today KES ' + kes((byKey.team || {}).today || 0) + ' · Lifetime KES ' + kes((byKey.team || {}).amount || 0);

    $('activity').innerHTML = d.activity.length ? d.activity.map(function(a){
      var st = { pending: 'Waiting for review', approved: 'Approved', rejected: 'Not approved', paid: 'Paid' }[a.status] || a.status;
      var amt = a.kind === 'withdrawal' ? '-KES ' + kes(-a.amount) : (a.status === 'approved' ? '+KES ' + kes(a.amount) : 'KES ' + kes(a.reward));
      return '<div class="act-row"><span class="ar-ic ' + a.status + '"><i data-lucide="' + (a.kind === 'withdrawal' ? 'send' : 'check-circle-2') + '"></i></span>' +
        '<div><b>' + esc(a.title) + '</b><small>' + st + ' · ' + WW.ago(a.at) + '</small></div><span class="ar-amt ' + a.status + '">' + amt + '</span></div>';
    }).join('') : '<div class="empty"><div class="ei"><i data-lucide="inbox"></i></div>No activity yet. Complete a task to see it here.</div>';
    lucide.createIcons();
  }

  WW.refresh = async function(){
    try {
      if (!WW.state.cats.length) WW.state.cats = (await WW.api('/categories')).categories;
      render(await WW.loadShell());
    } catch(e){ WW.toast('Could not load your dashboard', e.message, 'circle-x', '#ef4444'); }
  };

  // share buttons
  var shares = [['WhatsApp','#25d366','https://wa.me/?text=','message-circle'],['Facebook','#1877f2','https://www.facebook.com/sharer/sharer.php?u=',''],
    ['Telegram','#2aabee','https://t.me/share/url?url=','send'],['X','#111','https://twitter.com/intent/tweet?url=','x'],['SMS','#38bdf8','sms:?body=','message-square'],['More','#1f8f70','','more-horizontal']];
  $('share').innerHTML = shares.map(function(s){
    var g = s[3] ? '<i data-lucide="' + s[3] + '"></i>' : '<b style="font:800 24px Plus Jakarta Sans,sans-serif">f</b>';
    return '<a href="#" data-share="' + s[2] + '"><span style="background:' + s[1] + '">' + g + '</span>' + s[0] + '</a>';
  }).join('');
  $('share').addEventListener('click', function(e){
    var a = e.target.closest('a'); if (!a) return; e.preventDefault();
    var base = a.dataset.share, link = WW.refLink(), text = 'Join me on WealthWay: ' + link;
    if (!base) { if (navigator.share) navigator.share({ title: 'WealthWay', text: text, url: link }).catch(function(){}); else WW.copyRef(); return; }
    window.open(base + encodeURIComponent(/text=|body=/.test(base) ? text : link), '_blank', 'noopener');
  });
  $('seeAll').onclick = $('qEarn').onclick = function(e){ e.preventDefault(); WW.openEarn(); };
  $('offerBtn').onclick = function(e){ e.preventDefault(); WW.toast('Offer winning is coming', 'Opens in ' + $('countdown').textContent, 'gift', '#f97316'); };

  // greeting
  function greet(){
    var now = new Date(), h = now.getHours();
    $('gHello').textContent = h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 17 ? 'Good afternoon' : h >= 17 && h < 21 ? 'Good evening' : 'Good night';
    $('gDate').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var u = WW.state.user; if (u) { $('gName').textContent = u.username; $('gAvatar').textContent = u.username[0].toUpperCase(); }
  }
  // countdown to 21:00
  function tick(){
    var now = new Date(), t = new Date(now); t.setHours(21, 0, 0, 0); if (t <= now) t.setDate(t.getDate() + 1);
    var s = Math.floor((t - now) / 1000);
    $('countdown').textContent = Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's';
  }
  tick(); setInterval(tick, 1000); greet(); setInterval(greet, 60000);
  WW.refresh().then(greet);
  setInterval(function(){ if (!document.hidden) WW.refresh(); }, 60000);
})(window.WW);
