/* WealthWay sign in / register — talks to the Node.js API. */
(function(WW){
  function $(id){ return document.getElementById(id); }
  function msg(text, ok){ var m = $('msg'); m.textContent = text || ''; m.classList.toggle('ok', !!ok); }
  function busy(on, label){ var b = $('submitBtn'); b.disabled = on; if (label) b.textContent = label; }

  // Already signed in? Go straight to the dashboard.
  if (WW.token()) WW.api('/me', { noRedirect: true }).then(function(r){ location.replace(r.user.activated ? '/dashboard' : '/activation'); }).catch(function(){ WW.setToken(null); });

  document.querySelectorAll('[data-eye]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var inp = $(btn.dataset.eye), show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.innerHTML = '<i data-lucide="' + (show ? 'eye-off' : 'eye') + '"></i>'; lucide.createIcons();
    });
  });

  var ref = new URLSearchParams(location.search).get('ref');
  if (ref && $('ref')) $('ref').value = ref;

  var lf = $('loginForm');
  if (lf) lf.addEventListener('submit', async function(e){
    e.preventDefault(); msg('');
    var id = $('username').value.trim(), pw = $('password').value;
    if (!id || !pw) return msg('Enter your username and password.');
    busy(true, 'Signing in…');
    try {
      var r = await WW.api('/auth/login', { body: { username: id, password: pw }, noRedirect: true });
      WW.setToken(r.token, $('remember').checked);
      sessionStorage.removeItem('ww_welcome');
      msg('Signed in. Opening your account…', true);
      location.href = r.user.isAdmin ? '/admin' : (r.user.activated ? '/dashboard' : '/activation');
    } catch(err){ busy(false, 'Sign in'); msg(err.message); }
  });

  var fg = $('forgot');
  if (fg) fg.addEventListener('click', function(e){ e.preventDefault(); msg('Forgot your password? Contact support and the admin will reset it for you.', true); });

  var rf = $('registerForm');
  if (rf) rf.addEventListener('submit', async function(e){
    e.preventDefault(); msg('');
    if ($('password').value !== $('confirm').value) return msg('Passwords do not match.');
    if (!$('terms').checked) return msg('Please accept the terms.');
    busy(true, 'Creating…');
    try {
      var r = await WW.api('/auth/register', { body: { username: $('username').value.trim(), phone: $('phone').value,
        password: $('password').value, ref: $('ref').value.trim() }, noRedirect: true });
      if (r.pending) { busy(true, 'Waiting for approval'); msg(r.message, true); setTimeout(function(){ location.href = '/login'; }, 3500); return; }
      WW.setToken(r.token, true); sessionStorage.removeItem('ww_welcome');
      msg('Account created. Continue to activation…', true);
      location.href = '/activation';
    } catch(err){ busy(false, 'Create account'); msg(err.message); }
  });

  lucide.createIcons();
})(window.WW);
