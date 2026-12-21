
/* Dashboard pop-ups: welcome window once per sign-in,
   rotating top notices and withdrawal notifications. */

(function(WW){

  var $ = function(id){ return document.getElementById(id); };

  var paused = false, onOk = null;

  function openModal(o){

    $('mIcon').textContent = o.icon;
    $('mTitle').textContent = o.title;
    $('mText').textContent = o.text;

    $('mSteps').innerHTML = (o.steps || []).map(function(s, i){
      return '<div><span>' + (i + 1) + '</span>' + s + '</div>';
    }).join('');

    $('mSteps').style.display = o.steps ? '' : 'none';

    $('mOk').textContent = o.ok || 'Got it';
    onOk = o.onOk || null;

    $('modalScrim').classList.add('open');
    paused = true;
    lucide.createIcons();

  }

  function closeModal(){
    $('modalScrim').classList.remove('open');
    paused = false;
  }

  $('modalX').onclick = $('mLater').onclick = closeModal;

  $('mOk').onclick = function(){
    var f = onOk;
    closeModal();
    if (f) f();
  };

  $('modalScrim').addEventListener('click', function(e){
    if (e.target === this) closeModal();
  });

  /* TOP NOTIFICATIONS */

  var NOTICES = [

    function(){

      var live = WW.state.cats.filter(function(c){
        return c.status === 'live' && !c.page;
      });

      if (!live.length) return null;

      var c = live[Math.floor(Math.random() * live.length)];

      return {
        icon: c.icon,
        title: c.name + ' · ' + c.count + ' tasks open',
        sub: 'Tap to start earning',
        go: '/earn?cat=' + c.key,
        color: c.color
      };

    },

    function(){
      return {
        icon: 'gift',
        title: 'Offer winning coming in ' + $('countdown').textContent,
        sub: 'Stay tuned',
        color: '#f97316'
      };
    },

  ];

  var i = 0;

  function next(){

    if (
      paused ||
      document.hidden ||
      document.getElementById('sheetScrim').classList.contains('open')
    ) return;

    var n = NOTICES[i++ % NOTICES.length]();

    if (!n) return;

    var t = WW.toast(n.title, n.sub, n.icon, n.color);

    t.style.cursor = 'pointer';

    t.addEventListener('click', function(e){

      if (e.target.closest('.x')) return;

      t.remove();

      if (n.go) location.href = n.go;
      if (n.act) n.act();

    });

  }

  /* WELCOME POPUP */

  var seen = false;

  try {
    seen = sessionStorage.getItem('ww_welcome') === '1';
  } catch(e){}

  setTimeout(function(){

    if (seen) return;

    try {
      sessionStorage.setItem('ww_welcome', '1');
    } catch(e){}

    var name = (WW.state.user || {}).username || 'there';

    openModal({

      icon: '👋',
      title: 'Welcome, ' + name + '!',
      text: 'Here is how WealthWay works:',

      steps: [
        'Pick a task from Start earning',
        'Submit it, and we review it',
        'Approved tasks add to your balance'
      ],

      ok: 'Explore tasks',
      onOk: WW.openEarn

    });

  }, 1200);

  setTimeout(next, seen ? 3000 : 6000);

  setInterval(next, 10000);


  /* WITHDRAWAL NOTIFICATIONS */

  var MEMBERS = [

    'Brian Mwangi',
    'Faith Wanjiku',
    'Kevin Otieno',
    'Mary Achieng',
    'David Kiptoo',
    'Grace Njeri',
    'Samuel Kamau',
    'Mercy Atieno',
    'Peter Maina',
    'Sharon Chebet',
    'Daniel Mutua',
    'Ann Muthoni',
    'Joseph Ouma',
    'Esther Wairimu',
    'Collins Barasa'

  ];

  var lastMember = -1;

  function showWithdrawal(){

    if (
      document.hidden ||
      paused ||
      document.getElementById('sheetScrim').classList.contains('open')
    ) return;

    var memberIndex = Math.floor(Math.random() * MEMBERS.length);

    if (memberIndex === lastMember){
      memberIndex = (memberIndex + 1) % MEMBERS.length;
    }

    lastMember = memberIndex;

    var member = MEMBERS[memberIndex];

    var phone = '+2547***' +
      String(Math.floor(100000 + Math.random() * 900000));

    var amount = Math.floor(
      1500 + Math.random() * (20000 - 1500 + 1)
    );

    var old = document.getElementById('wwDemoWithdrawal');

    if (old) old.remove();

    var toast = document.createElement('aside');

    toast.id = 'wwDemoWithdrawal';
    toast.className = 'ww-demo-withdrawal';

    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    toast.innerHTML =

      '<button type="button" class="ww-demo-close" aria-label="Close notification">×</button>' +

      '<div class="ww-demo-row">' +
      '<span class="ww-demo-icon">↗</span>' +
      '<div class="ww-demo-copy">' +

      '<b class="ww-demo-name"></b>' +
      '<small class="ww-demo-phone"></small>' +
      '<p class="ww-demo-message"></p>' +

      '</div></div>';

    toast.querySelector('.ww-demo-name').textContent = member;

    toast.querySelector('.ww-demo-phone').textContent = phone;

    toast.querySelector('.ww-demo-message').textContent =
      'has successfully withdrawn KES ' +
      amount.toLocaleString('en-KE') + '.';

    toast.querySelector('.ww-demo-close').addEventListener('click', function(){
      toast.remove();
    });

    /* WITHDRAWAL POPUP STYLING */

    var style = document.getElementById('wwDemoWithdrawalStyles');

    if (!style){

      style = document.createElement('style');

      style.id = 'wwDemoWithdrawalStyles';

      style.textContent =

        '.ww-demo-withdrawal{' +
        'position:fixed;' +
        'z-index:120;' +
        'left:16px;' +
        'bottom:96px;' +
        'width:min(360px,calc(100vw - 32px));' +
        'box-sizing:border-box;' +
        'padding:13px 15px 14px;' +
        'border:1px solid rgba(31,143,112,.35);' +
        'border-radius:16px;' +
        'background:var(--surface,#fff);' +
        'color:var(--text,#14231d);' +
        'box-shadow:0 12px 36px rgba(0,0,0,.2);' +
        'animation:wwDemoIn .35s ease both' +
        '}' +

        '.ww-demo-close{' +
        'position:absolute;' +
        'right:9px;' +
        'top:8px;' +
        'width:28px;' +
        'height:28px;' +
        'border-radius:50%;' +
        'background:var(--surface-2,#f1f5f3);' +
        'color:var(--text,#14231d);' +
        'font-size:20px;' +
        'line-height:1' +
        '}' +

        '.ww-demo-row{' +
        'display:flex;' +
        'align-items:flex-start;' +
        'gap:10px' +
        '}' +

        '.ww-demo-icon{' +
        'width:36px;' +
        'height:36px;' +
        'flex:none;' +
        'border-radius:11px;' +
        'display:grid;' +
        'place-items:center;' +
        'background:#dcfce7;' +
        'color:#15803d;' +
        'font-size:20px;' +
        'font-weight:900' +
        '}' +

        '.ww-demo-copy{' +
        'min-width:0' +
        '}' +

        '.ww-demo-name{' +
        'display:block;' +
        'font-size:13px;' +
        'font-weight:800' +
        '}' +

        '.ww-demo-phone{' +
        'display:block;' +
        'color:var(--muted,#66736d);' +
        'font-size:11px;' +
        'margin-top:1px' +
        '}' +

        '.ww-demo-message{' +
        'font-size:12px;' +
        'line-height:1.45;' +
        'margin:5px 0 4px' +
        '}' +

        '@keyframes wwDemoIn{' +
        'from{opacity:0;transform:translateY(12px)}' +
        'to{opacity:1;transform:translateY(0)}' +
        '}' +

        '@media(max-width:480px){' +
        '.ww-demo-withdrawal{' +
        'left:12px;' +
        'bottom:88px;' +
        'width:calc(100vw - 24px)' +
        '}' +
        '}';

      document.head.appendChild(style);

    }

    document.body.appendChild(toast);

    setTimeout(function(){

      if (toast.isConnected){
        toast.remove();
      }

    }, 7000);

  }

  setInterval(showWithdrawal, 15000);

})(window.WW);
