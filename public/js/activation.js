(function(WW){
  var phone = document.getElementById('payPhone');
  var msg = document.getElementById('payMsg');
  var payBtn = document.getElementById('payBtn');
  var checkBtn = document.getElementById('checkBtn');
  var lastReference = null;
  function message(text, ok){ msg.textContent = text || ''; msg.classList.toggle('ok', !!ok); }
  async function init(){
    if (!WW.token()) { location.replace('/login'); return; }
    try {
      var me = await WW.api('/me', { noRedirect: true });
      if (me.user.isAdmin || me.user.activated) { location.replace(me.user.isAdmin ? '/admin' : '/dashboard'); return; }
      phone.value = me.user.phone || '';
    } catch(e){ message(e.message); }
  }
  async function poll(reference){
    lastReference = reference;
    message('STK Push sent. Check your phone and enter your M-Pesa PIN to approve the KES 100 payment.');
    payBtn.disabled = true; payBtn.textContent = 'Waiting for M-Pesa…';
    for (var i=0; i<60; i++) {
      await new Promise(function(resolve){ setTimeout(resolve, 3000); });
      var result = await WW.api('/payments/' + encodeURIComponent(reference));
      if (result.status === 'success') {
        message('Payment confirmed. Your account is activated. Redirecting to your dashboard…', true);
        payBtn.textContent = 'Payment confirmed';
        setTimeout(function(){ location.replace('/dashboard'); }, 900);
        return true;
      }
      if (result.status === 'failed' || result.status === 'abandoned') throw new Error(result.failureReason || 'Payment was not completed. Try again.');
    }
    throw new Error('Payment is still pending. If you approved the prompt, use Check payment status in a moment.');
  }
  payBtn.addEventListener('click', async function(){
    payBtn.disabled = true; payBtn.textContent = 'Sending STK Push…'; message('');
    try {
      var started = await WW.api('/payments/start', { body: { kind: 'registration', phone: phone.value } });
      if (started.alreadyPaid) { location.replace('/dashboard'); return; }
      await poll(started.reference);
    } catch(e){ message(e.message); payBtn.disabled = false; payBtn.textContent = 'Try payment again'; }
  });
  checkBtn.addEventListener('click', async function(){
    if (!lastReference) return message('No payment reference in this session. Start a payment first.');
    try { await poll(lastReference); } catch(e){ message(e.message); payBtn.disabled = false; payBtn.textContent = 'Pay KES 100 and activate'; }
  });
  document.getElementById('logoutLink').addEventListener('click', function(e){ e.preventDefault(); WW.logout(); });
  lucide.createIcons(); init();
})(window.WW);
