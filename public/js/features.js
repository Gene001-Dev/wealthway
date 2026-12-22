/* WealthWay feature pages: Connect and Earn, Walk & Earn, Digital Products, Instant Loans,
   Y99 (Swahili lessons), Lucky Spin, Aviator (flight lab) and Forex (practice trading). */
(function(WW){
  var esc = WW.esc;
  var kv = {
    get: function(k){ return WW.api('/kv/' + k).then(function(r){ return r.value; }).catch(function(){ return null; }); },
    put: function(k, v){ return WW.api('/kv/' + k, { method: 'PUT', body: { value: v } }).catch(function(){}); },
  };
  var timers = [];
  function every(fn, ms){ timers.push(setInterval(fn, ms)); }
  function today(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function hero(c, eyebrow, text, extra){
    return '<section class="hero" style="--c:' + c.color + '"><div class="h-top"><span class="h-ic"><i data-lucide="' + c.icon + '"></i></span><div><div class="eyebrow">' + esc(eyebrow) + '</div><h1>' + esc(c.name) + '</h1></div></div>' +
      '<p>' + esc(text) + '</p>' + (extra || '') + '</section>';
  }
  function stat(label, sub, value){ return '<div class="h-row"><div><small>' + esc(label) + '</small><span>' + esc(sub) + '</span></div><b>' + value + '</b></div>'; }
  function done(){ lucide.createIcons(); }

  /* ======================= Connect and Earn: student directory ======================= */
  async function connect(c, P){
    var firstNames = ["James","Oliver","Emily","Charlotte","William","Amelia","Henry","Sophie","George","Grace","Thomas","Lucy","Jack","Hannah","Harry","Isabella","Daniel","Chloe","Samuel","Ella","Benjamin","Emma","Joseph","Olivia","Matthew","Abigail","Edward","Megan","Alexander","Lily","Michael","Rebecca","David","Jessica","Andrew","Victoria","Christopher","Rachel","Joshua","Laura","Ryan","Katie","Nathan","Holly","Luke","Zoe","Adam","Alice","Ethan","Ruby"];
    var female = new Set(["Emily","Charlotte","Amelia","Sophie","Grace","Lucy","Hannah","Isabella","Chloe","Ella","Emma","Olivia","Abigail","Megan","Lily","Rebecca","Jessica","Victoria","Rachel","Laura","Katie","Holly","Zoe","Alice","Ruby"]);
    var lastNames = ["Smith","Johnson","Brown","Taylor","Wilson","Davies","Evans","Thomas","Roberts","Walker","Wright","Thompson","White","Hughes","Edwards","Green","Hall","Wood","Harris","Clarke","Jackson","Turner","Hill","Moore","Cooper","Ward","Morris","King","Baker","Parker","Bennett","Collins","Carter","Mitchell","Phillips","Campbell","Anderson","Stewart","Murphy","Bell"];
    var countries = [["United Kingdom","🇬🇧"],["United States","🇺🇸"],["Canada","🇨🇦"],["Australia","🇦🇺"],["Ireland","🇮🇪"],["New Zealand","🇳🇿"],["South Africa","🇿🇦"],["Scotland","🏴󠁧󠁢󠁳󠁣󠁴󠁿"]];
    var levels = ["Beginner","Intermediate","Advanced"];
    var bios = ["Researching Swahili poetry for a master's degree.","Opening a small export business with partners in Mombasa.","Planning a volunteer year in Arusha and wants everyday phrases.","Backpacking across East Africa next summer.","Learning greetings before a wildlife photography trip.","Translating NGO reports from English to Swahili.","Moving to Nairobi for a new job in tech.","Wants to chat with in-laws in their own language.","Preparing for a safari guide training course.","Teaching primary school in Kisumu next term.","Writing a travel blog about the Kenyan coast.","Studying East African history at university."];
    var colors = ["#29ab87","#1f8a6b","#3cc79d","#17735a","#4fd1a5","#2e9c7c"];
    var gradients = ["linear-gradient(135deg,#29ab87,#1a6e56)","linear-gradient(135deg,#43cea2,#185a9d)","linear-gradient(135deg,#3cc79d,#0f4d3c)","linear-gradient(135deg,#56ab2f,#29ab87)","linear-gradient(135deg,#11998e,#38ef7d)","linear-gradient(135deg,#1f8a6b,#5fd3ad)"];
    var rates = { Beginner: 550, Intermediate: 550, Advanced: 570 };
    var students = Array.from({length:100}, function(_, i){
      var first = firstNames[i % firstNames.length], level = levels[i % 3], place = countries[(i * 7) % countries.length];
      return { id:String(i), name:first + ' ' + lastNames[(i * 3 + Math.floor(i / 50)) % lastNames.length], country:place[0], flag:place[1], level:level,
        price:rates[level] + ((i * 13) % 5) * 10, bio:bios[(i * 5) % bios.length], accent:colors[i % colors.length], grad:gradients[(i * 2) % gradients.length],
        photo:'https://randomuser.me/api/portraits/' + (female.has(first) ? 'women/' : 'men/') + (i % 99) + '.jpg', unlocked:false };
    });
    var filter = 'All', access = { unlockedStudentIds:[] }, wallet = { earned:0, sessions:0 };
    try { access = await WW.api('/connect/access'); } catch(e) {}
    students.forEach(function(s){ s.unlocked = access.unlockedStudentIds.indexOf(s.id) !== -1; });
    var fmt = function(n){ return 'KES ' + Number(n).toLocaleString('en-KE'); };
    function render(){
      var unlocked = students.filter(function(s){return s.unlocked;}).length;
      P.innerHTML = '<div class="ww-connect">' +
        '<section class="wwc-banner"><div class="wwc-banner-title"><span class="wwc-flag">🇰🇪</span><div><small>WEALTHWAY LEARNING</small><h2>Teach Swahili</h2><p>Connect with learners around the world</p></div></div><div class="wwc-stats"><div><b>100</b><span>STUDENTS</span></div><div><b>' + wallet.sessions + '</b><span>SESSIONS</span></div><div><b>' + fmt(wallet.earned) + '</b><span>EARNED</span></div></div></section>' +
        '<section class="wwc-wallet"><span class="wwc-wallet-icon"><i data-lucide="wallet"></i></span><div><small>CHAT &amp; EARN WALLET</small><b>' + fmt(wallet.earned) + '</b></div></section>' +
        '<section class="wwc-steps"><div><b>1</b><span>Pick a student</span></div><div><b>2</b><span>Teach for the whole session</span></div><div><b>3</b><span>Claim your payout</span></div></section>' +
        '<div class="wwc-heading"><div><h2>Available students</h2><p>Students are AI practice partners.</p></div><span>' + unlocked + ' ready today</span></div>' +
        '<nav class="wwc-filters">' + ['All','Beginner','Intermediate','Advanced'].map(function(x){return '<button class="wwc-chip ' + (filter===x?'active':'') + '" data-level="'+x+'">'+(x==='Beginner'?'Beginners':x)+'</button>';}).join('') + '</nav>' +
        '<div class="wwc-list">' + students.filter(function(s){return filter==='All'||s.level===filter;}).map(function(s){
          return '<article class="wwc-card" style="--accent:'+s.accent+';--grad:'+s.grad+'"><div class="wwc-card-top"><div class="wwc-photo"><img src="'+s.photo+'" alt="'+esc(s.name)+'" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'grid\'"><span class="wwc-fallback" style="display:none">'+esc(s.name.split(' ').map(function(x){return x[0];}).join('').slice(0,2))+'</span>'+(s.unlocked?'':'<i class="wwc-lockdot" data-lucide="lock"></i>')+'<span class="wwc-flag-small">'+s.flag+'</span></div><div class="wwc-student"><b>'+esc(s.name)+'</b><span>'+esc(s.country)+'</span><em class="'+s.level+'">'+s.level+'</em></div><div class="wwc-price"><b>'+fmt(s.price)+'</b><small>PER SESSION</small><span class="'+(s.unlocked?'ready':'locked')+'">'+(s.unlocked?'✓ Ready':'🔒 Locked')+'</span></div></div><p class="wwc-bio">'+esc(s.bio)+'</p><div class="wwc-card-foot"><span>◷ &nbsp;5 min session · teach 2+ words</span><button class="wwc-cta '+(s.unlocked?'start':'')+'" data-student="'+s.id+'">'+(s.unlocked?'▶ Start session':'🔓 Unlock for KES 200')+'</button></div></article>';
        }).join('') + '</div></div>';
      done();
      P.querySelectorAll('[data-level]').forEach(function(b){b.onclick=function(){filter=b.dataset.level;render();};});
      P.querySelectorAll('[data-student]').forEach(function(b){b.onclick=function(){var st=students.find(function(x){return x.id===b.dataset.student;}); if(st.unlocked){wallet.sessions++; WW.toast('Session ready', 'You selected '+st.name+'.', 'message-circle'); render();} else payment(st);};});
    }
    async function payment(st){
      var old=P.querySelector('.wwc-pay-overlay'); if(old) old.remove();
      var modal=document.createElement('div'); modal.className='wwc-pay-overlay';
      modal.innerHTML='<div class="wwc-pay-modal" role="dialog" aria-modal="true" aria-labelledby="wwcPayTitle"><button type="button" class="wwc-pay-close" aria-label="Close">×</button><span class="wwc-pay-mark"><i data-lucide="smartphone"></i></span><h3 id="wwcPayTitle">Unlock '+esc(st.name)+'</h3><p>Pay once to unlock this student and start a five-minute Swahili practice session.</p><div class="wwc-pay-amount"><small>ONE-TIME STUDENT UNLOCK</small><b>KES 200</b></div><label for="wwcPayPhone">M-Pesa phone number</label><input id="wwcPayPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XXXXXXXX" maxlength="13"><small class="wwc-pay-hint">The M-Pesa prompt includes a KES 6 transaction charge. Enter your M-Pesa PIN on your phone.</small><div class="wwc-pay-actions"><button type="button" class="wwc-pay-cancel">Cancel</button><button type="button" class="wwc-pay-submit">Pay KES 200</button></div><div class="wwc-pay-error" aria-live="polite"></div></div>';
      P.appendChild(modal); done();
      function close(){modal.remove();}
      modal.querySelector('.wwc-pay-close').onclick=close; modal.querySelector('.wwc-pay-cancel').onclick=close;
      modal.addEventListener('click',function(e){if(e.target===modal)close();});
      modal.querySelector('.wwc-pay-submit').onclick=async function(){
        var phone=modal.querySelector('#wwcPayPhone').value.trim(), submit=modal.querySelector('.wwc-pay-submit'), error=modal.querySelector('.wwc-pay-error');
        if(!phone){error.textContent='Enter your M-Pesa phone number.';return;}
        submit.disabled=true;submit.textContent='Sending request…';error.textContent='';
        try{
          var started=await WW.api('/payments/start',{body:{kind:'connect_student',itemId:st.id,itemName:st.name,phone:phone}});
          if(started.alreadyPaid){st.unlocked=true;close();render();return;}
          modal.querySelector('.wwc-pay-modal').innerHTML='<span class="wwc-pay-mark"><i data-lucide="smartphone"></i></span><h3>Check your phone</h3><p>'+(esc(started.displayText||'Enter your M-Pesa PIN to complete the payment.'))+'</p><div class="wwc-pay-amount"><small>PAYMENT REQUEST</small><b>KES 200</b></div><p class="wwc-pay-hint">The M-Pesa prompt requests KES 206 (KES 200 service price plus KES 6 transaction charge). Keep this page open; your student unlocks only after PayHero confirms payment.</p><button type="button" class="wwc-pay-cancel">Close</button><div class="wwc-pay-error" aria-live="polite"></div>';
          done();modal.querySelector('.wwc-pay-cancel').onclick=close;
          var attempts=0,timer=setInterval(async function(){
            attempts++;
            try{var status=await WW.api('/payments/'+encodeURIComponent(started.reference));
              if(status.status==='success'){clearInterval(timer);st.unlocked=true;close();render();WW.toast('Payment confirmed',st.name+' is now unlocked.','check-circle');}
              else if(status.status==='failed'){clearInterval(timer);var er=modal.querySelector('.wwc-pay-error');if(er)er.textContent=status.failureReason||'Payment was not completed. Please try again.';}
              else if(attempts>=36){clearInterval(timer);var er2=modal.querySelector('.wwc-pay-error');if(er2)er2.textContent='Still processing. You can close this window and check again shortly.';}
            }catch(e){if(attempts>=36)clearInterval(timer);}
          },5000);
        }catch(e){submit.disabled=false;submit.textContent='Pay KES 200';error.textContent=e.message||'Could not start payment. Please try again.';}
      };
    }
    render();
  }

  /* ======================= Walk & Earn: step tracker ======================= */
  async function walk(c, P){
    var st = (await kv.get('walk')) || { goal: 6000, days: {} };
    var tracking = false, lastPeak = 0, saveT = null;
    function steps(){ return st.days[today()] || 0; }
    function persist(){ clearTimeout(saveT); saveT = setTimeout(function(){ kv.put('walk', st); }, 1500); }
    function week(){
      var out = [], d = new Date();
      for (var i = 6; i >= 0; i--) { var x = new Date(d); x.setDate(d.getDate() - i);
        var k = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
        out.push({ label: x.toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2), v: st.days[k] || 0 }); }
      return out;
    }
    function render(){
      var s = steps(), pct = Math.min(100, Math.round(s / st.goal * 100)), w = week(), max = Math.max(st.goal, Math.max.apply(null, w.map(function(x){ return x.v; })));
      var total = Object.values(st.days).reduce(function(a, b){ return a + b; }, 0);
      P.innerHTML = hero(c, 'Health', 'Count your steps with your phone, hit your daily goal and build a walking streak.',
          '<div class="walk-ring" style="--p:' + pct + '"><div><b>' + s.toLocaleString() + '</b><small>of ' + st.goal.toLocaleString() + ' steps</small></div></div>' +
          '<button class="btn-primary" id="trackBtn"><i data-lucide="' + (tracking ? 'pause' : 'footprints') + '"></i> ' + (tracking ? 'Pause counting' : 'Start counting steps') + '</button>' +
          '<p class="f-note center">' + (tracking ? 'Counting… keep this page open while you walk.' : 'Works on phones with a motion sensor. You can also add steps by hand.') + '</p>') +
        '<div class="sec sm"><h3><i data-lucide="bar-chart-3"></i> This week</h3><span>' + Math.round(total / 1312 * 10) / 10 + ' km walked in total</span></div>' +
        '<section class="panel bars">' + w.map(function(x){ return '<div class="bar-col"><span style="height:' + Math.max(4, x.v / max * 100) + '%" class="' + (x.v >= st.goal ? 'hit' : '') + '"></span><small>' + x.label + '</small></div>'; }).join('') + '</section>' +
        '<section class="panel"><label class="f-lbl" style="margin-top:0">Add steps by hand</label><div class="row-2"><input class="inp" id="addSteps" type="number" min="1" placeholder="e.g. 1500"><button class="btn-primary sm" id="addBtn">Add</button></div>' +
        '<label class="f-lbl">Daily goal</label><div class="chips">' + [4000, 6000, 8000, 10000].map(function(g){ return '<button data-goal="' + g + '" class="' + (st.goal === g ? 'on' : '') + '">' + g.toLocaleString() + '</button>'; }).join('') + '</div>' +
        '<div class="badges">' + [[1000, 'First 1,000'], [st.goal, 'Goal reached'], [10000, '10K hero']].map(function(b){ return '<span class="badge-pill ' + (s >= b[0] ? 'on' : '') + '"><i data-lucide="award"></i> ' + b[1] + '</span>'; }).join('') + '</div></section>';
      done(); bind();
    }
    function onMotion(e){
      var a = e.accelerationIncludingGravity; if (!a) return;
      var m = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z), t = Date.now();
      if (m > 12.5 && t - lastPeak > 320) { lastPeak = t; st.days[today()] = steps() + 1; persist();
        var b = P.querySelector('.walk-ring b'); if (b) b.textContent = steps().toLocaleString();
        var r = P.querySelector('.walk-ring'); if (r) r.style.setProperty('--p', Math.min(100, Math.round(steps() / st.goal * 100))); }
    }
    function bind(){
      document.getElementById('trackBtn').onclick = async function(){
        if (!tracking) {
          if (typeof DeviceMotionEvent === 'undefined') return WW.toast('No motion sensor', 'Open this page on your phone, or add steps by hand.', 'smartphone', '#f97316');
          if (DeviceMotionEvent.requestPermission) { try { if (await DeviceMotionEvent.requestPermission() !== 'granted') return; } catch(e){ return; } }
          window.addEventListener('devicemotion', onMotion); tracking = true;
        } else { window.removeEventListener('devicemotion', onMotion); tracking = false; kv.put('walk', st); }
        render();
      };
      document.getElementById('addBtn').onclick = function(){
        var n = Math.floor(Number(document.getElementById('addSteps').value));
        if (!(n > 0 && n <= 50000)) return WW.toast('Enter a number of steps', 'Between 1 and 50,000', 'info', '#f97316');
        st.days[today()] = steps() + n; kv.put('walk', st); render(); WW.toast(n.toLocaleString() + ' steps added', 'Keep moving!', 'footprints');
      };
      P.querySelectorAll('[data-goal]').forEach(function(b){ b.onclick = function(){ st.goal = Number(b.dataset.goal); kv.put('walk', st); render(); }; });
    }
    render();
  }

  /* ======================= Digital Products: guide library ======================= */
  var GUIDES = [
    { id: 'budget', wiki: 'Kenyan_shilling', icon: 'wallet', color: '#1f8f70', title: 'The 50/30/20 budget', mins: 4, tag: 'Money', body: [
      'Split your take-home pay into three parts: 50% for needs (rent, food, transport, school fees), 30% for wants (eating out, data bundles for fun, clothes) and 20% for savings and paying off debt.',
      'Write down every shilling you spend for one month. Most people are surprised by small daily costs like snacks and airtime.',
      'Pay yourself first: the day you get paid, move your 20% into a savings account or M-Shwari lock savings before you spend anything else.',
      'If your needs take more than 50%, look for the biggest cost first. Moving to cheaper housing or sharing transport saves more than cutting many small things.'] },
    { id: 'cv', wiki: 'Résumé', icon: 'file-text', color: '#4f46e5', title: 'Write a CV that gets calls', mins: 5, tag: 'Jobs', body: [
      'Keep it to one or two pages. Put your name, phone, email and town at the top. No need for your ID number, age or a photo.',
      'Start with a three-line summary: who you are, what you are good at, and the job you want.',
      'Under each job, list results, not duties. "Served 80 customers a day with zero cash errors" beats "Handled customers".',
      'Change your CV for every job. Copy key words from the advert (for example "Excel", "customer service") into your skills section.',
      'Send it as a PDF named like "Jane-Wanjiku-CV.pdf".'] },
    { id: 'kitchen', wiki: 'Kitchen_garden', icon: 'sprout', color: '#15803d', title: 'Start a kitchen garden', mins: 5, tag: 'Farming', body: [
      'You do not need a farm. Sacks, buckets or a 2-metre bed near the house can feed a family with sukuma wiki, spinach, onions and dhania.',
      'Mix soil with well-rotted manure (two parts soil to one part manure). Make holes in the bottom of sacks so water drains.',
      'Plant sukuma and spinach seedlings 30 cm apart. Water in the morning or evening, not at midday.',
      'Harvest outer leaves only, so the plant keeps growing for months.',
      'Use ash or a mild soap-and-water spray against aphids instead of buying chemicals.'] },
    { id: 'business', wiki: 'Marketplace', icon: 'store', color: '#f97316', title: 'Start a small business', mins: 6, tag: 'Business', body: [
      'Start with what people around you already buy every day: food, airtime, cleaning products, phone repairs, laundry.',
      'Test before you invest: sell a small amount first and see if people come back.',
      'Keep business money separate from personal money. A separate M-Pesa line or till number makes this easy.',
      'Write down every sale and every cost in a notebook or a free app. Profit = sales minus all costs, including your transport.',
      'Register your business name on eCitizen when you are ready to grow.'] },
    { id: 'scams', wiki: 'Phishing', icon: 'shield-alert', color: '#111111', title: 'How to avoid online scams', mins: 4, tag: 'Safety', body: [
      'Real employers, lenders and platforms do not ask you to pay a fee before you get a job, a loan or your earnings.',
      'Be careful with offers that promise big, fast returns, especially if you must pay to "unlock" or "activate" something first.',
      'Never share your M-Pesa PIN, OTP codes or passwords, even with someone who says they work for Safaricom or a bank.',
      'Check that a lender is licensed by the Central Bank of Kenya before you borrow.',
      'If you are scammed, report it to Safaricom by forwarding the SMS to 333, and to the police.'] },
    { id: 'interview', wiki: 'Job_interview', icon: 'briefcase', color: '#0f5e49', title: 'Ace your job interview', mins: 4, tag: 'Jobs', body: [
      'Research the company: what they sell, who their customers are, and recent news.',
      'Prepare three short stories about times you solved a problem, worked in a team and learned something new.',
      'Arrive 10 minutes early, dress one level smarter than the staff, and bring a printed CV.',
      'At the end, ask a question such as "What does success look like in this role after three months?"',
      'Send a short thank-you message the same day.'] },
  ];
  async function digital(c, P){
    var st = (await kv.get('digital')) || { read: {} };
    var readN = Object.keys(st.read).length;
    P.innerHTML = hero(c, 'Library', 'Practical guides on money, jobs, farming and business. Read on your phone, anytime.',
        stat('Guides', 'Free for members', GUIDES.length) + stat('Read', 'Guides you finished', readN + ' / ' + GUIDES.length)) +
      '<div class="sec sm"><h3><i data-lucide="book-open"></i> All guides</h3></div><div class="guides">' + GUIDES.map(function(g){
        return '<button class="guide" data-g="' + g.id + '" style="--c:' + g.color + '"><span class="g-cover pic" data-wiki="' + g.wiki + '" data-credit="no"><i data-lucide="' + g.icon + '"></i><em>' + g.tag + '</em></span>' +
          '<b>' + esc(g.title) + '</b><small>' + g.mins + ' min read' + (st.read[g.id] ? ' · <span class="ok">Read ✓</span>' : '') + '</small></button>'; }).join('') + '</div>' +
      '<p class="f-note center">Cover photos: Wikimedia Commons</p>';
    done(); WWArt.loadPhotos(P);
    P.querySelectorAll('[data-g]').forEach(function(b){ b.onclick = function(){
      var g = GUIDES.find(function(x){ return x.id === b.dataset.g; });
      WW.sheet({ eyebrow: g.tag + ' · ' + g.mins + ' min read', title: g.title, icon: g.icon, color: g.color,
        html: '<div class="g-hero pic" data-wiki="' + g.wiki + '"></div><div class="reader">' + g.body.map(function(p, i){ return '<p><span>' + (i + 1) + '</span>' + esc(p) + '</p>'; }).join('') + '</div><button class="btn-primary" id="markRead">' + (st.read[g.id] ? 'Read again later' : 'Mark as read') + '</button>',
        onMount: function(body){ WWArt.loadPhotos(body); body.querySelector('#markRead').onclick = function(){ st.read[g.id] = st.read[g.id] ? undefined : today(); if (!st.read[g.id]) delete st.read[g.id]; kv.put('digital', st); WW.closeSheet(); digital(c, P); }; } });
    }; });
  }

  /* ======================= Instant Loans: amount grid + repayment planner ======================= */
  var TIERS = [
    { name: 'Starter', from: 5000, to: 5000, color: '#1f8f70', bg: '#e8f7f1' },
    { name: 'Growth', from: 6000, to: 10000, color: '#f97316', bg: '#fff1e6' },
    { name: 'Premium', from: 11000, to: 20000, color: '#4f46e5', bg: '#eef0ff' },
    { name: 'Gold', from: 21000, to: 30000, color: '#ca8a04', bg: '#fef7e0' },
  ];
  function tierOf(a){ return TIERS.find(function(t){ return a >= t.from && a <= t.to; }) || TIERS[0]; }
  function plan(A, ratePct, n, fees){
    var r = ratePct / 100 / 12, pay = r ? A * r / (1 - Math.pow(1 + r, -n)) : A / n, total = pay * n + (fees || 0);
    return { pay: pay, total: total, cost: total - A, r: r };
  }
  function loans(c, P){
    var RATE = 14, MONTHS = 6, amounts = [];
    for (var a = 5000; a <= 30000; a += 1000) amounts.push(a);
    P.innerHTML =
      '<section class="ln-head"><span class="ln-ic"><i data-lucide="hand-coins"></i></span><div><div class="eyebrow">Money</div><h1>Loans</h1>' +
        '<p>Pick an amount from KES 5,000 to 30,000 and see exactly what it would cost to repay, month by month, before you borrow from any lender.</p></div></section>' +
      '<section class="ln-card"><div class="ln-card-top"><span><i data-lucide="sparkles"></i> WealthWay loan planner</span><span class="ln-chip"></span></div>' +
        '<small>Plan loans of up to</small><b>KES 30,000</b><p>Compare repayments across ' + amounts.length + ' amounts at a typical ' + RATE + '% yearly rate.</p>' +
        '<div class="ln-card-foot"><span>Free to use</span><button id="lnJump"><i data-lucide="arrow-down"></i> Choose an amount</button></div></section>' +
      '<section class="ln-info">' + [
        ['mouse-pointer-click', '#1f8f70', 'Pick an amount', 'Tap any card below to open its repayment plan.'],
        ['calculator', '#f97316', 'See the true cost', 'Monthly payment, total repaid and interest in one view.'],
        ['scale', '#4f46e5', 'Compare lenders', 'Change the rate and months to match any offer you get.'],
        ['shield-check', '#ca8a04', 'Borrow safely', 'Licensed lenders never ask for a fee before you get a loan.'],
      ].map(function(x){ return '<div><span style="--c:' + x[1] + '"><i data-lucide="' + x[0] + '"></i></span><b>' + x[2] + '</b><small>' + x[3] + '</small></div>'; }).join('') + '</section>' +
      '<div class="sec sm" id="lnGridTop"><h3><i data-lucide="layout-grid"></i> Choose your amount</h3><span>Est. at ' + RATE + '% · ' + MONTHS + ' months</span></div>' +
      '<section class="ln-grid">' + amounts.map(function(a){
        var t = tierOf(a), p = plan(a, RATE, MONTHS, 0), fill = Math.round((a - 5000) / 25000 * 100);
        return '<article class="ln-amt" style="--c:' + t.color + ';--bg:' + t.bg + '"><div class="la-top"><em>' + t.name + '</em><i data-lucide="calculator"></i></div>' +
          '<small>Loan</small><b>KES ' + WW.kes0(a) + '</b><span class="la-bar"><i style="width:' + Math.max(6, fill) + '%"></i></span>' +
          '<small>About KES ' + WW.kes0(Math.round(p.pay)) + '/month</small><small class="ln-fee">Unlock fee (10%): KES ' + WW.kes0(Math.round(a * 0.10)) + '</small>' +
          '<button type="button" class="la-btn" data-unlock-amt="' + a + '"><i data-lucide="lock"></i> Unlock with M-Pesa</button>' +
          '<button type="button" class="la-plan" data-plan-amt="' + a + '">View repayment plan</button></article>';
      }).join('') + '</section>' +
      '';
    var LOAN_FEE_RATE = 0.10;
    var gate = document.createElement('section');
    gate.className = 'panel ln-apply-panel';
    gate.id = 'loanGate';
    gate.innerHTML = '<h3><i data-lucide="file-text"></i> Apply for a loan</h3>' +
      '<p class="f-note">Pay the 10% activation fee for the exact loan amount through M-Pesa STK Push. After payment is verified, that loan option unlocks. Loan applications still require admin approval.</p>' +
      '<div class="ln-selected" id="loanSelected">Select a loan amount from the cards above.</div>' +
      '<input type="hidden" id="loanAmount" value="">' +
      '<label class="f-lbl">Repayment period</label>' +
      '<select class="inp" id="loanMonths"><option value="3">3 months</option><option value="6" selected>6 months</option><option value="9">9 months</option><option value="12">12 months</option><option value="18">18 months</option><option value="24">24 months</option></select>' +
      '<label class="f-lbl">Purpose of the loan</label>' +
      '<textarea class="inp" id="loanPurpose" rows="3" placeholder="Briefly explain why you need the loan"></textarea>' +
      '<label class="f-lbl">M-Pesa phone number for activation</label><input class="inp" id="loanPhone" inputmode="tel" placeholder="07XXXXXXXX" value="' + esc((WW.state.user || {}).phone || '') + '">' +
      '<button class="btn-primary" id="loanRequestBtn" disabled>Submit loan request</button>' +
      '<div class="form-msg" id="loanRequestMsg"></div>' +
      '<h3 style="margin-top:20px">My loan requests</h3><div id="loanRequests"><p class="f-note">Loading your requests…</p></div>';
    P.appendChild(gate);
    done();

    var apply = gate;
    var selectedAmount = 0;
    async function refreshLoans(){
      var state = await WW.api('/loans');
      var unlockedAmounts = state.unlockedAmounts || [];
      P.querySelectorAll('[data-unlock-amt]').forEach(function(b){ var a=Number(b.dataset.unlockAmt); if(unlockedAmounts.indexOf(a)>=0){b.innerHTML='<i data-lucide="check-circle"></i> Unlocked';b.classList.add('is-unlocked');} });
      var list = apply.querySelector('#loanRequests');
      list.innerHTML = state.requests.length ? state.requests.map(function(x){
        var fee = Number(x.activationFee || (Number(x.amount) * LOAN_FEE_RATE));
        var net = Number(x.netDisbursement || Math.max(0, Number(x.amount) - fee));
        return '<div class="act-row"><div><b>KES ' + WW.kes0(x.amount) + '</b><small>' + x.months + ' months · Fee KES ' + WW.kes0(fee) + ' · Net if disbursed KES ' + WW.kes0(net) + '</small></div><span class="pill-s ' + esc(x.status) + '">' + esc(x.status) + '</span></div>';
      }).join('') : '<p class="f-note">You have not submitted a loan request yet.</p>';
    }
    async function chooseLoan(amount){
      selectedAmount = amount;
      apply.querySelector('#loanAmount').value = String(amount);
      apply.querySelector('#loanSelected').innerHTML = '<b>KES ' + WW.kes0(amount) + ' loan selected</b><span>Pay 10% activation fee: KES ' + WW.kes0(Math.round(amount * LOAN_FEE_RATE)) + ' via STK Push to unlock this amount.</span>'; 
      var state = await WW.api('/loans');
      apply.querySelector('#loanRequestBtn').disabled = !(state.unlockedAmounts || []).includes(amount);
      apply.scrollIntoView({behavior:'smooth', block:'nearest'});
    }
    apply.querySelector('#loanRequestBtn').onclick = async function(){
      var button = this, msg = apply.querySelector('#loanRequestMsg');
      if (!selectedAmount) { msg.textContent = 'Choose a loan amount first.'; return; }
      button.disabled = true; msg.textContent = 'Submitting your request…';
      try {
        await WW.api('/loans/request', {body:{amount:selectedAmount, months:apply.querySelector('#loanMonths').value, purpose:apply.querySelector('#loanPurpose').value}});
        msg.textContent = 'Your request has been sent to the admin for approval.';
        apply.querySelector('#loanPurpose').value = '';
        await refreshLoans();
      } catch(e) { msg.textContent = e.message; }
      finally { button.disabled = !selectedAmount; }
    };
    try { refreshLoans().catch(function(e){ apply.querySelector('#loanRequests').textContent = e.message; }); }
    catch(e) { apply.querySelector('#loanRequests').textContent = e.message; }
    document.getElementById('lnJump').onclick = function(){ document.getElementById('lnGridTop').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    P.querySelector('.ln-grid').onclick = async function(e){
      var unlockButton = e.target.closest('[data-unlock-amt]');
      var planButton = e.target.closest('[data-plan-amt]');
      if (unlockButton) {
        var amount = Number(unlockButton.dataset.unlockAmt);
        var fee = Math.round(amount * LOAN_FEE_RATE);
        var msg = apply.querySelector('#loanRequestMsg');
        var profilePhone = String((WW.state.user || {}).phone || '').trim();
        WW.sheet({
          eyebrow: 'Secure M-Pesa payment',
          title: 'Unlock KES ' + WW.kes0(amount) + ' loan',
          icon: 'smartphone',
          color: tierOf(amount).color,
          html: '<p class="f-note">Enter the M-Pesa number that should receive the STK Push.</p>' +
            '<div class="ln-selected"><b>Activation fee: KES ' + WW.kes0(fee) + '</b><span>Transaction charge: KES 6 · Total prompt: KES ' + WW.kes0(fee + 6) + '</span></div>' +
            '<label class="f-lbl" for="loanUnlockPhone">M-Pesa phone number</label>' +
            '<input class="inp" id="loanUnlockPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XXXXXXXX" value="' + esc(profilePhone) + '">' +
            '<p class="form-msg" id="loanUnlockMsg"></p>' +
            '<button type="button" class="btn-primary" id="loanUnlockContinue">Send STK Push</button>',
          onMount: function(sheet){
            var phoneInput = sheet.querySelector('#loanUnlockPhone');
            var sendButton = sheet.querySelector('#loanUnlockContinue');
            var popupMsg = sheet.querySelector('#loanUnlockMsg');
            sendButton.onclick = async function(){
              var phone = phoneInput.value.trim();
              var digits = phone.replace(/[^0-9]/g, '');
              if (!/^(?:2547|2541|07|01)\d{8}$/.test(digits)) {
                popupMsg.textContent = 'Enter a valid Kenyan number, for example 0712345678.';
                phoneInput.focus();
                return;
              }
              sendButton.disabled = true;
              popupMsg.textContent = 'Sending STK Push…';
              unlockButton.disabled = true;
              msg.textContent = 'Requesting loan activation payment…';
              try {
                var payment = await WW.api('/payments/start', {body:{kind:'loan', amount:amount, phone:phone}});
                if (payment.unlocked || payment.alreadyPaid) {
                  popupMsg.textContent = 'This loan amount is already unlocked.';
                  msg.textContent = 'This loan amount is already unlocked.';
                  await refreshLoans(); chooseLoan(amount); return;
                }
                popupMsg.textContent = payment.displayText || 'STK Push sent. Check your phone and enter your M-Pesa PIN.';
                msg.textContent = 'STK Push sent to ' + phone + '. Waiting for payment confirmation…';
                var tries = 0;
                async function poll(){
                  tries++;
                  try {
                    var status = await WW.api('/payments/' + encodeURIComponent(payment.reference));
                    if (status.status === 'success') {
                      popupMsg.textContent = 'Payment confirmed. This loan amount is now unlocked.';
                      msg.textContent = 'Payment confirmed. KES ' + WW.kes0(amount) + ' loan option unlocked.';
                      await refreshLoans(); chooseLoan(amount); return;
                    }
                    if (status.status === 'failed') {
                      popupMsg.textContent = status.failureReason || 'Payment failed. This loan remains locked.';
                      msg.textContent = popupMsg.textContent;
                      sendButton.disabled = false; unlockButton.disabled = false; return;
                    }
                  } catch(err) { popupMsg.textContent = err.message; }
                  if (tries < 24) setTimeout(poll, 5000);
                  else { popupMsg.textContent = 'Payment is still pending. Check the payment status before trying again.'; unlockButton.disabled = false; }
                }
                setTimeout(poll, 5000);
              } catch(err) {
                popupMsg.textContent = err.message || 'Could not start the M-Pesa payment.';
                msg.textContent = popupMsg.textContent;
                sendButton.disabled = false;
                unlockButton.disabled = false;
              }
            };
          }
        });
      }
      if (planButton) openPlan(+planButton.dataset.planAmt);
    };

    function openPlan(A){
      var t = tierOf(A);
      WW.sheet({ eyebrow: t.name + ' · repayment plan', title: 'KES ' + WW.kes0(A) + ' loan', icon: 'calculator', color: t.color,
        html: '<div class="row-2"><div><label class="f-lbl" style="margin-top:0">Interest per year (%)</label><input class="inp" id="pr" type="number" value="' + RATE + '" step="0.1"></div>' +
          '<div><label class="f-lbl" style="margin-top:0">Months</label><input class="inp" id="pm" type="number" value="' + MONTHS + '" min="1" max="60"></div></div>' +
          '<label class="f-lbl">One-off fees taken from the loan (KES)</label><input class="inp" id="pf" type="number" value="0" min="0">' +
          '<div class="calc-out" id="pout"></div><h5 class="sh-group">Month by month</h5><div id="prows"></div>',
        onMount: function(b){
          function calc(){
            var r = +b.querySelector('#pr').value || 0, n = Math.max(1, Math.min(60, Math.round(+b.querySelector('#pm').value || 1))), F = +b.querySelector('#pf').value || 0;
            var p = plan(A, r, n, F);
            b.querySelector('#pout').innerHTML = '<div class="big" style="background:linear-gradient(120deg,' + t.color + ',#0a0a0a)"><small>Monthly payment</small><b>KES ' + WW.kes(p.pay) + '</b></div>' +
              '<div><small>Total you repay</small><b>KES ' + WW.kes(p.total) + '</b></div><div><small>Cost of the loan</small><b>KES ' + WW.kes(p.cost) + '</b></div>' +
              '<p class="f-note">You receive <b>KES ' + WW.kes0(Math.max(0, A - F)) + '</b> and repay <b>KES ' + WW.kes0(Math.round(p.total)) + '</b> over ' + n + ' month' + (n === 1 ? '' : 's') + '.</p>';
            var bal = A, rows = '';
            for (var i = 1; i <= n; i++) { var int = bal * p.r, prin = p.pay - int; bal = Math.max(0, bal - prin);
              rows += '<div class="act-row"><span class="rank">' + i + '</span><div><b>KES ' + WW.kes(p.pay) + '</b><small>Interest ' + WW.kes(int) + ' · Principal ' + WW.kes(prin) + '</small></div><span class="ar-amt">Left ' + WW.kes0(Math.round(bal)) + '</span></div>'; }
            b.querySelector('#prows').innerHTML = rows;
          }
          b.querySelectorAll('input').forEach(function(i){ i.oninput = calc; }); calc();
        } });
    }
  }

  /* ======================= Y99: Swahili lessons ======================= */
  var LESSONS = [
    { id: 'greet', title: 'Greetings', icon: 'hand', words: [['Habari', 'Hello / How are you?'], ['Nzuri', 'Fine / Good'], ['Asante', 'Thank you'], ['Karibu', 'Welcome'], ['Tafadhali', 'Please'], ['Kwaheri', 'Goodbye']],
      quiz: [['How do you say "Thank you"?', ['Asante', 'Karibu', 'Kwaheri'], 0], ['"Karibu" means…', ['Goodbye', 'Welcome', 'Please'], 1], ['A reply to "Habari?" is…', ['Nzuri', 'Tafadhali', 'Kwaheri'], 0]] },
    { id: 'numbers', title: 'Numbers 1–10', icon: 'hash', words: [['Moja', 'One'], ['Mbili', 'Two'], ['Tatu', 'Three'], ['Nne', 'Four'], ['Tano', 'Five'], ['Kumi', 'Ten']],
      quiz: [['"Tatu" is…', ['Two', 'Three', 'Five'], 1], ['How do you say "Ten"?', ['Kumi', 'Tano', 'Nne'], 0], ['"Mbili" is…', ['One', 'Four', 'Two'], 2]] },
    { id: 'market', title: 'At the market', icon: 'shopping-basket', words: [['Bei gani?', 'How much?'], ['Ghali', 'Expensive'], ['Rahisi', 'Cheap'], ['Nataka', 'I want'], ['Punguza', 'Reduce (the price)'], ['Sawa', 'Okay']],
      quiz: [['How do you ask "How much?"', ['Bei gani?', 'Nataka', 'Sawa'], 0], ['"Ghali" means…', ['Cheap', 'Expensive', 'Okay'], 1], ['To ask for a lower price, say…', ['Punguza', 'Rahisi', 'Karibu'], 0]] },
    { id: 'travel', title: 'Getting around', icon: 'map', words: [['Wapi?', 'Where?'], ['Kulia', 'Right'], ['Kushoto', 'Left'], ['Moja kwa moja', 'Straight on'], ['Simama', 'Stop'], ['Polepole', 'Slowly']],
      quiz: [['"Kushoto" means…', ['Right', 'Left', 'Stop'], 1], ['How do you say "Where?"', ['Wapi?', 'Simama', 'Kulia'], 0], ['"Polepole" means…', ['Quickly', 'Slowly', 'Straight on'], 1]] },
  ];
  function speak(t){ try { var u = new SpeechSynthesisUtterance(t); u.lang = 'sw-KE'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e){} }
  async function y99(c, P){
    var st = (await kv.get('y99')) || { done: {} };
    var n = Object.keys(st.done).length;
    P.innerHTML = hero(c, 'Learning', 'Learn everyday Swahili in short lessons. Listen, practise and pass the quiz to finish each lesson.',
        '<div class="h-prog"><div class="ring" style="--p:' + Math.round(n / LESSONS.length * 100) + '"><b>' + n + '/' + LESSONS.length + '</b><small>lessons</small></div><div>Finish all four lessons to earn your <b>Swahili starter</b> badge.</div></div>') +
      '<div class="lessons">' + LESSONS.map(function(l, i){
        var s = st.done[l.id];
        return '<button class="lesson" data-l="' + l.id + '" style="--c:' + c.color + '"><span class="ls-ic"><i data-lucide="' + l.icon + '"></i></span><div><small>Lesson ' + (i + 1) + '</small><b>' + l.title + '</b><em>' + l.words.length + ' words · 3 questions</em></div>' +
          (s ? '<span class="ls-score">' + s + '/3</span>' : '<i data-lucide="chevron-right"></i>') + '</button>'; }).join('') + '</div>';
    done();
    P.querySelectorAll('[data-l]').forEach(function(b){ b.onclick = function(){ openLesson(LESSONS.find(function(x){ return x.id === b.dataset.l; })); }; });
    function openLesson(l){
      WW.sheet({ eyebrow: 'Swahili lesson', title: l.title, icon: l.icon, color: c.color,
        html: '<div class="words">' + l.words.map(function(w){ return '<button class="word" data-say="' + esc(w[0]) + '"><b>' + esc(w[0]) + '</b><small>' + esc(w[1]) + '</small><i data-lucide="volume-2"></i></button>'; }).join('') + '</div>' +
          '<h5 class="sh-group">Quiz</h5>' + l.quiz.map(function(q, qi){ return '<label class="f-lbl">' + (qi + 1) + '. ' + esc(q[0]) + '</label><div class="opts">' + q[1].map(function(o, oi){ return '<label class="opt"><input type="radio" name="q' + qi + '" value="' + oi + '"> ' + esc(o) + '</label>'; }).join('') + '</div>'; }).join('') +
          '<div class="form-msg" id="qMsg"></div><button class="btn-primary" id="qGo">Check answers</button>',
        onMount: function(body){
          body.querySelectorAll('[data-say]').forEach(function(w){ w.onclick = function(){ speak(w.dataset.say); }; });
          body.querySelector('#qGo').onclick = function(){
            var score = 0, missing = false;
            l.quiz.forEach(function(q, qi){ var r = body.querySelector('input[name=q' + qi + ']:checked'); if (!r) missing = true; else if (+r.value === q[2]) score++; });
            if (missing) { body.querySelector('#qMsg').textContent = 'Answer all three questions.'; return; }
            st.done[l.id] = Math.max(score, st.done[l.id] || 0); kv.put('y99', st); WW.closeSheet();
            WW.toast(score === 3 ? 'Perfect! 3/3' : 'You scored ' + score + '/3', score === 3 ? 'Lesson complete.' : 'Listen again and retry for full marks.', score === 3 ? 'award' : 'rotate-ccw', score === 3 ? '' : '#f97316');
            y99(c, P);
          };
        } });
    }
  }

  /* ======================= Lucky Spin: free daily bonus wheel ======================= */
  var PRIZES = [10, 50, 20, 100, 15, 30, 5, 25];
  var WHEEL_COLORS = ['#1f8f70', '#f97316', '#4f46e5', '#111111', '#29ab87', '#ea580c', '#3730a3', '#0f5e49'];
  async function spin(c, P){
    var st = (await kv.get('spin')) || { last: '', points: 0, history: [] };
    var can = st.last !== today(), rot = 0;
    var seg = 360 / PRIZES.length;
    var grad = PRIZES.map(function(p, i){ return WHEEL_COLORS[i] + ' ' + (i * seg) + 'deg ' + ((i + 1) * seg) + 'deg'; }).join(',');
    P.innerHTML = hero(c, 'Daily bonus', 'One free spin every day. Win bonus points and badges. Nothing to pay, nothing to stake.',
        stat('Your points', 'Collected from daily spins', '<span id="pts">' + st.points + '</span> pts') + stat('Next spin', can ? 'Ready now' : 'Come back tomorrow', can ? 'Today' : 'Tomorrow')) +
      '<section class="wheel-wrap"><div class="pointer"></div><div class="wheel" id="wheel" style="background:conic-gradient(' + grad + ')">' +
      PRIZES.map(function(p, i){ return '<span style="transform:rotate(' + (i * seg + seg / 2) + 'deg) translateY(-112px) rotate(' + -(i * seg + seg / 2) + 'deg)">' + p + '</span>'; }).join('') +
      '<button class="hub" id="spinBtn"' + (can ? '' : ' disabled') + '>' + (can ? 'SPIN' : '✓') + '</button></div></section>' +
      '<div class="sec sm"><h3><i data-lucide="history"></i> Recent spins</h3></div><section class="panel" id="spinHist">' +
      (st.history.length ? st.history.slice(0, 7).map(function(h){ return '<div class="act-row"><span class="ar-ic approved"><i data-lucide="gift"></i></span><div><b>+' + h.p + ' points</b><small>' + h.d + '</small></div></div>'; }).join('') : '<div class="empty">Spin the wheel to start collecting points.</div>') + '</section>';
    done();
    var btn = document.getElementById('spinBtn');
    btn.onclick = function(){
      if (!can) return; can = false; btn.disabled = true;
      var idx = Math.floor(Math.random() * PRIZES.length), wheel = document.getElementById('wheel');
      rot = 360 * 6 + (360 - (idx * seg + seg / 2));
      wheel.style.transition = 'transform 4.2s cubic-bezier(.17,.67,.2,1)'; wheel.style.transform = 'rotate(' + rot + 'deg)';
      setTimeout(function(){
        st.points += PRIZES[idx]; st.last = today(); st.history.unshift({ p: PRIZES[idx], d: today() }); st.history = st.history.slice(0, 30);
        kv.put('spin', st); WW.toast('You won ' + PRIZES[idx] + ' points!', 'Come back tomorrow for another free spin.', 'gift');
        setTimeout(function(){ spin(c, P); }, 1200);
      }, 4400);
    };
  }

  /* ======================= Sky Rush (Aviator tile): live flight rounds, no stakes ======================= */
  async function aviator(c, P){
    var st = (await kv.get('aviator')) || { rounds: [], picks: 0, hits: 0 };
    var TARGETS = [1.5, 2, 3, 5, 10], target = 2, phase = 'wait', crash = 1, t0 = 0, pts = [], raf = 0, waitEnd = 0;
    P.innerHTML =
      '<section class="sr">' +
        '<div class="sr-top"><div class="sr-brand"><span class="sr-logo"><i data-lucide="plane"></i></span><b>SKY RUSH</b><em>Flight lab</em></div><span class="sr-live"><i></i> LIVE</span></div>' +
        '<div class="sr-hist" id="srHist"></div>' +
        '<div class="sr-stage" id="srStage">' +
          '<div class="sr-rays"></div><div class="sr-grid"></div>' +
          '<svg viewBox="0 0 400 240" preserveAspectRatio="none" class="sr-svg"><defs>' +
            '<linearGradient id="srFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#29ab87" stop-opacity=".55"/><stop offset="1" stop-color="#29ab87" stop-opacity="0"/></linearGradient>' +
            '<linearGradient id="srLine" x1="0" x2="1"><stop offset="0" stop-color="#29ab87"/><stop offset="1" stop-color="#facc15"/></linearGradient></defs>' +
            '<path id="srArea" fill="url(#srFill)"/><path id="srPath" fill="none" stroke="url(#srLine)" stroke-width="4" stroke-linecap="round"/>' +
            '<g id="srJet"><circle r="16" fill="#facc15" opacity=".18"/><path d="M-14 4 L14 -2 L18 0 L14 2 L-14 -4 Z M-4 -1 L-10 -12 L-4 -12 L4 -1 Z M-4 1 L-10 12 L-4 12 L4 1 Z M-14 -4 L-18 -9 L-14 -9 L-10 -2 Z" fill="#f8fafc"/></g></svg>' +
          '<div class="sr-mult" id="srMult">1.00x</div><div class="sr-msg" id="srMsg">Next flight starting…</div>' +
          '<div class="sr-wait"><i id="srWaitBar"></i></div>' +
        '</div>' +
        '<div class="sr-panel"><div class="sr-ph"><b>Predict this flight</b><span>Pick where you think it will reach before it flies away. No money, just for fun.</span></div>' +
          '<div class="sr-targets" id="srTargets">' + TARGETS.map(function(x){ return '<button data-t="' + x + '" class="' + (x === target ? 'on' : '') + '">' + x + 'x</button>'; }).join('') + '</div>' +
          '<div class="sr-score"><div><small>Predictions</small><b id="srPicks">0</b></div><div><small>Correct</small><b id="srHits">0</b></div><div><small>Hit rate</small><b id="srRate">–</b></div></div></div>' +
      '</section>' +
      '<div class="sec sm"><h3><i data-lucide="bar-chart-3"></i> Flight statistics</h3><span id="srN"></span></div><section class="panel" id="srStats"></section>' +
      '<section class="feat" style="margin-top:14px">' + [['percent', 'The odds are fixed', 'Each flight is random, but set so that over time the house keeps about 3%.'],
        ['trending-down', 'High targets rarely land', 'Watch your hit rate: the higher you aim, the less often the jet gets there.'],
        ['shield', 'Play for fun only', 'Games like this are entertainment, never a way to earn money.']].map(function(x){
          return '<div class="ft"><span style="--c:#1f8f70"><i data-lucide="' + x[0] + '"></i></span><div><b>' + x[1] + '</b><small>' + x[2] + '</small></div></div>'; }).join('') + '</section>';
    done();
    var $ = function(id){ return document.getElementById(id); };
    function hist(){
      $('srHist').innerHTML = st.rounds.slice(0, 20).map(function(x){ return '<span class="' + (x >= 10 ? 'pk' : x >= 2 ? 'hi' : 'lo') + '">' + x.toFixed(2) + 'x</span>'; }).join('');
      $('srPicks').textContent = st.picks; $('srHits').textContent = st.hits; $('srRate').textContent = st.picks ? Math.round(st.hits / st.picks * 100) + '%' : '–';
      var r = st.rounds, n = r.length; $('srN').textContent = n + ' flights';
      if (!n) { $('srStats').innerHTML = '<div class="empty">Statistics appear after the first flights.</div>'; return; }
      var pct = function(k){ return Math.round(r.filter(function(x){ return x >= k; }).length / n * 100) + '%'; };
      var med = r.slice().sort(function(a, b){ return a - b; })[Math.floor(n / 2)];
      $('srStats').innerHTML = stat('Reached 2x', 'Share of flights', pct(2)) + stat('Reached 5x', 'Share of flights', pct(5)) + stat('Reached 10x', 'Share of flights', pct(10)) +
        stat('Typical flight', 'Median', med.toFixed(2) + 'x') + stat('Highest seen', 'Best flight', Math.max.apply(null, r).toFixed(2) + 'x');
    }
    $('srTargets').onclick = function(e){ var b = e.target.closest('[data-t]'); if (!b || phase === 'fly') return; target = +b.dataset.t;
      [].forEach.call(this.children, function(x){ x.classList.toggle('on', x === b); }); };
    function startWait(){
      phase = 'wait'; waitEnd = Date.now() + 5000; $('srStage').className = 'sr-stage is-wait'; $('srMult').textContent = '';
      $('srPath').setAttribute('d', ''); $('srArea').setAttribute('d', ''); $('srJet').setAttribute('transform', 'translate(24 214)');
    }
    function startFlight(){
      phase = 'fly'; crash = Math.max(1, Math.floor(97 / (100 * (1 - Math.random())) * 100) / 100); t0 = performance.now(); pts = [];
      $('srStage').className = 'sr-stage is-fly'; $('srMsg').textContent = 'Your prediction: ' + target + 'x';
    }
    function endFlight(){
      phase = 'end'; $('srStage').className = 'sr-stage is-crash';
      var hit = crash >= target; st.picks++; if (hit) st.hits++;
      $('srMsg').innerHTML = 'FLEW AWAY! <b>' + crash.toFixed(2) + 'x</b> · ' + (hit ? '✓ your ' + target + 'x landed' : '✗ ' + target + 'x not reached');
      st.rounds.unshift(crash); st.rounds = st.rounds.slice(0, 200); kv.put('aviator', st); hist();
      setTimeout(startWait, 2500);
    }
    function loop(now){
      if (!document.getElementById('srStage')) return;               // left the page
      if (phase === 'wait') {
        var left = Math.max(0, waitEnd - Date.now());
        $('srMsg').textContent = 'Next flight in ' + (left / 1000).toFixed(1) + 's · pick your prediction';
        $('srWaitBar').style.width = (100 - left / 50) + '%';
        if (!left) startFlight();
      } else if (phase === 'fly') {
        var t = (now - t0) / 1000, m = Math.min(crash, Math.pow(Math.E, 0.11 * t));
        var x = Math.min(370, 24 + t * 34), y = 214 - Math.min(180, Math.log(m) * 70);
        pts.push(x.toFixed(1) + ' ' + y.toFixed(1));
        $('srPath').setAttribute('d', 'M' + pts.join(' L')); $('srArea').setAttribute('d', 'M24 214 L' + pts.join(' L') + ' L' + x.toFixed(1) + ' 214Z');
        $('srJet').setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + (-12 - Math.min(18, t * 2)) + ')');
        $('srMult').textContent = m.toFixed(2) + 'x';
        $('srMult').classList.toggle('passed', m >= target);
        if (m >= crash) endFlight();
      }
      raf = requestAnimationFrame(loop);
    }
    hist(); startWait(); raf = requestAnimationFrame(loop);
  }

  /* ======================= Forex: simulated trading terminal + analysis ======================= */
  var PAIRS = [
    { s: 'EUR/USD', p: 1.0850, d: 5, vol: .00045, pip: .0001, unit: 'EUR' },
    { s: 'GBP/USD', p: 1.2710, d: 5, vol: .00055, pip: .0001, unit: 'GBP' },
    { s: 'USD/JPY', p: 151.20, d: 3, vol: .060, pip: .01, unit: 'USD' },
    { s: 'USD/KES', p: 129.40, d: 2, vol: .045, pip: .01, unit: 'USD' },
    { s: 'XAU/USD', p: 2350.0, d: 2, vol: 1.6, pip: .1, unit: 'oz' },
  ];
  function sma(a, n, i){ if (i < n - 1) return null; var s = 0; for (var k = i - n + 1; k <= i; k++) s += a[k]; return s / n; }
  function ema(a, n){ var k = 2 / (n + 1), out = [], prev = a[0]; a.forEach(function(v, i){ prev = i ? v * k + prev * (1 - k) : v; out.push(prev); }); return out; }
  function rsi(a, n){ var g = 0, l = 0, out = []; for (var i = 1; i < a.length; i++) { var d = a[i] - a[i - 1];
      if (i <= n) { g += Math.max(d, 0); l += Math.max(-d, 0); if (i === n) { g /= n; l /= n; } out[i] = i < n ? null : 100 - 100 / (1 + g / (l || 1e-9)); }
      else { g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; out[i] = 100 - 100 / (1 + g / (l || 1e-9)); } } return out; }
  async function forex(c, P){
    var st = (await kv.get('forex')) || {};
    if (!st.balance) st = { balance: 10000, positions: [], history: [] };
    var cur = 0, lots = 0.1, tab = 'chart', tick = 0;
    var feeds = PAIRS.map(function(pr){
      var candles = [], price = pr.p;
      for (var i = 0; i < 90; i++) { var o = price, h = o, l = o; for (var j = 0; j < 8; j++) { price += (Math.random() - .5 + Math.sin(i / 14) * .08) * pr.vol; h = Math.max(h, price); l = Math.min(l, price); } candles.push({ o: o, h: h, l: l, c: price }); }
      return { pr: pr, candles: candles, price: price, prev: price };
    });
    function F(){ return feeds[cur]; }
    function fmt(v, d){ return v.toFixed(d == null ? F().pr.d : d); }
    function spread(f){ return f.pr.pip * (f.pr.s === 'XAU/USD' ? 3 : 1.2); }
    function bid(f){ return f.price; } function ask(f){ return f.price + spread(f); }
    function units(l, f){ return f.pr.s === 'XAU/USD' ? l * 100 : l * 100000; }
    function usd(pl, f){ return /^USD\//.test(f.pr.s) ? pl / f.price : pl; }      // convert quote-currency P/L to USD
    function plOf(p){ var f = feeds[p.f], now = p.side === 'buy' ? bid(f) : ask(f); return usd((p.side === 'buy' ? now - p.open : p.open - now) * units(p.lots, f), f); }
    function equity(){ return st.balance + st.positions.reduce(function(s, p){ return s + plOf(p); }, 0); }
    function money(n){ return (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

    P.innerHTML =
      '<section class="tx">' +
        '<div class="tx-head"><div><small>PRACTICE ACCOUNT · SIMULATED MARKET</small><b id="txEq"></b></div><div class="tx-acc"><span>Balance <b id="txBal"></b></span><span>Open P/L <b id="txPl"></b></span><span>Free margin <b id="txFree"></b></span></div></div>' +
        '<div class="tx-pairs" id="txPairs"></div>' +
        '<div class="tx-quote"><div><b id="txSym"></b><small id="txChg"></small></div><div class="tx-ba"><span>BID <b id="txBid"></b></span><span>ASK <b id="txAsk"></b></span></div></div>' +
        '<div class="tabs tx-tabs" id="txTabs"><button data-tab="chart" class="on">Chart</button><button data-tab="analysis">Analysis</button><button data-tab="trades">Trades <em id="txOpenN">0</em></button></div>' +
        '<div id="txBody"></div>' +
      '</section>' +
      '<section class="tx-order"><div class="tx-lots"><button id="lotMinus">−</button><div><small>Volume (lots)</small><b id="txLots"></b><em id="txUnits"></em></div><button id="lotPlus">+</button></div>' +
        '<div class="tx-sltp"><label>Stop loss (pips)<input id="txSL" type="number" min="0" value="30"></label><label>Take profit (pips)<input id="txTP" type="number" min="0" value="60"></label></div>' +
        '<div class="tx-btns"><button class="sell" id="txSell"><small>SELL</small><b id="txSellPx"></b></button><button class="buy" id="txBuy"><small>BUY</small><b id="txBuyPx"></b></button></div>' +
        '<button class="tx-reset" id="txReset">Reset practice account</button></section>';
    done();
    var $ = function(id){ return document.getElementById(id); };

    function chartSVG(f){
      var cs = f.candles.slice(-60), W = 400, H = 230, hi = -Infinity, lo = Infinity;
      cs.forEach(function(k){ hi = Math.max(hi, k.h); lo = Math.min(lo, k.l); }); var pad = (hi - lo) * .08; hi += pad; lo -= pad;
      var y = function(v){ return ((hi - v) / (hi - lo) * H).toFixed(1); }, cw = W / cs.length;
      var closes = f.candles.map(function(k){ return k.c; }), off = f.candles.length - cs.length;
      var line = function(n, col){ var d = ''; cs.forEach(function(k, i){ var v = sma(closes, n, off + i); if (v != null) d += (d ? ' L' : 'M') + (i * cw + cw / 2).toFixed(1) + ' ' + y(v); }); return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.6"/>'; };
      var grid = ''; for (var g = 1; g < 5; g++) { var gv = hi - (hi - lo) * g / 5; grid += '<line x1="0" x2="' + W + '" y1="' + y(gv) + '" y2="' + y(gv) + '" class="gl"/><text x="' + (W - 2) + '" y="' + (y(gv) - 3) + '" class="gt">' + fmt(gv) + '</text>'; }
      var bodies = cs.map(function(k, i){ var up = k.c >= k.o, x = i * cw + cw / 2, col = up ? '#16a34a' : '#dc2626';
        return '<line x1="' + x + '" x2="' + x + '" y1="' + y(k.h) + '" y2="' + y(k.l) + '" stroke="' + col + '"/><rect x="' + (x - cw * .32).toFixed(1) + '" width="' + (cw * .64).toFixed(1) + '" y="' + y(Math.max(k.o, k.c)) + '" height="' + Math.max(1, Math.abs(y(k.o) - y(k.c))).toFixed(1) + '" fill="' + col + '"/>'; }).join('');
      var py = y(f.price);
      var posLines = st.positions.filter(function(p){ return p.f === cur; }).map(function(p){ var o = '<line x1="0" x2="' + W + '" y1="' + y(p.open) + '" y2="' + y(p.open) + '" class="pl-open"/>';
        if (p.sl) o += '<line x1="0" x2="' + W + '" y1="' + y(p.sl) + '" y2="' + y(p.sl) + '" class="pl-sl"/>'; if (p.tp) o += '<line x1="0" x2="' + W + '" y1="' + y(p.tp) + '" y2="' + y(p.tp) + '" class="pl-tp"/>'; return o; }).join('');
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" class="tx-chart">' + grid + bodies + line(20, '#f59e0b') + line(50, '#6366f1') + posLines +
        '<line x1="0" x2="' + W + '" y1="' + py + '" y2="' + py + '" class="pl-now"/><rect x="' + (W - 62) + '" y="' + (py - 9) + '" width="62" height="18" rx="4" fill="#1f8f70"/><text x="' + (W - 31) + '" y="' + (+py + 4) + '" class="px-tag">' + fmt(f.price) + '</text></svg>';
    }
    function rsiSVG(r){ var v = r.slice(-60), W = 400, H = 60, d = ''; v.forEach(function(x, i){ if (x != null) d += (d ? ' L' : 'M') + (i / 59 * W).toFixed(1) + ' ' + (H - x / 100 * H).toFixed(1); });
      return '<svg viewBox="0 0 400 60" preserveAspectRatio="none" class="tx-rsi"><rect y="' + (H * .3) + '" width="400" height="' + (H * .4) + '" fill="rgba(99,102,241,.08)"/><line x1="0" x2="400" y1="18" y2="18" class="gl"/><line x1="0" x2="400" y1="42" y2="42" class="gl"/><path d="' + d + '" fill="none" stroke="#6366f1" stroke-width="1.6"/></svg>'; }

    function analysis(f){
      var closes = f.candles.map(function(k){ return k.c; }), i = closes.length - 1;
      var s20 = sma(closes, 20, i), s50 = sma(closes, 50, i), s20p = sma(closes, 20, i - 1), s50p = sma(closes, 50, i - 1);
      var R = rsi(closes, 14), r = R[i];
      var e12 = ema(closes, 12), e26 = ema(closes, 26), macd = closes.map(function(_, k){ return e12[k] - e26[k]; }), sig = ema(macd, 9), hist = macd[i] - sig[i];
      var sd = Math.sqrt(closes.slice(-20).reduce(function(a, v){ return a + Math.pow(v - s20, 2); }, 0) / 20), bbU = s20 + 2 * sd, bbL = s20 - 2 * sd;
      var recent = f.candles.slice(-30), res = Math.max.apply(null, recent.map(function(k){ return k.h; })), sup = Math.min.apply(null, recent.map(function(k){ return k.l; }));
      var atr = recent.slice(-14).reduce(function(a, k){ return a + (k.h - k.l); }, 0) / 14;
      var votes = [];
      votes.push(['Moving averages', s20 > s50 ? 1 : -1, 'SMA20 ' + (s20 > s50 ? 'above' : 'below') + ' SMA50' + ((s20p <= s50p && s20 > s50) ? ' · fresh golden cross' : (s20p >= s50p && s20 < s50) ? ' · fresh death cross' : '')]);
      votes.push(['Price vs SMA20', f.price > s20 ? 1 : -1, 'Price ' + (f.price > s20 ? 'above' : 'below') + ' its 20-period average']);
      votes.push(['RSI (14)', r > 70 ? -1 : r < 30 ? 1 : r > 55 ? .5 : r < 45 ? -.5 : 0, r.toFixed(1) + (r > 70 ? ' · overbought' : r < 30 ? ' · oversold' : ' · neutral zone')]);
      votes.push(['MACD (12,26,9)', hist > 0 ? 1 : -1, 'Histogram ' + (hist > 0 ? 'positive' : 'negative') + ' (' + hist.toExponential(1) + ')']);
      votes.push(['Bollinger bands', f.price > bbU ? -1 : f.price < bbL ? 1 : 0, f.price > bbU ? 'Price above upper band' : f.price < bbL ? 'Price below lower band' : 'Price inside the bands']);
      var score = votes.reduce(function(a, v){ return a + v[1]; }, 0) / votes.length;
      var label = score > .5 ? 'STRONG BUY' : score > .15 ? 'BUY' : score < -.5 ? 'STRONG SELL' : score < -.15 ? 'SELL' : 'NEUTRAL';
      var cls = score > .15 ? 'buy' : score < -.15 ? 'sell' : 'neu';
      return '<div class="an-gauge ' + cls + '"><div class="an-arc"><i style="transform:rotate(' + (score * 90) + 'deg)"></i></div><b>' + label + '</b><small>Signal from 5 indicators on the simulated ' + esc(f.pr.s) + ' market</small></div>' +
        '<div class="an-rows">' + votes.map(function(v){ return '<div class="an-row"><span class="dot ' + (v[1] > 0 ? 'buy' : v[1] < 0 ? 'sell' : 'neu') + '"></span><div><b>' + v[0] + '</b><small>' + v[2] + '</small></div><em class="' + (v[1] > 0 ? 'buy' : v[1] < 0 ? 'sell' : 'neu') + '">' + (v[1] > 0 ? 'Buy' : v[1] < 0 ? 'Sell' : 'Neutral') + '</em></div>'; }).join('') + '</div>' +
        '<div class="an-levels"><div><small>Resistance</small><b>' + fmt(res) + '</b></div><div><small>Support</small><b>' + fmt(sup) + '</b></div><div><small>Volatility (ATR)</small><b>' + fmt(atr) + '</b></div><div><small>Bollinger</small><b>' + fmt(bbL) + '–' + fmt(bbU) + '</b></div></div>' +
        '<div class="an-rsi"><small>RSI (14)</small>' + rsiSVG(R) + '</div>' +
        '<p class="f-note">For learning only. These signals come from a simulated market and are not advice for real trading.</p>';
    }
    function trades(){
      var open = st.positions.map(function(p, i){ var f = feeds[p.f], v = plOf(p);
        return '<div class="tr-row"><span class="side ' + p.side + '">' + p.side.toUpperCase() + '</span><div><b>' + f.pr.s + ' · ' + p.lots + ' lots</b><small>Open ' + fmt(p.open, f.pr.d) + (p.sl ? ' · SL ' + fmt(p.sl, f.pr.d) : '') + (p.tp ? ' · TP ' + fmt(p.tp, f.pr.d) : '') + '</small></div><em class="' + (v >= 0 ? 'up' : 'down') + '">' + money(v) + '</em><button data-close="' + i + '">Close</button></div>'; }).join('');
      var hist = st.history.slice(0, 10).map(function(h){ return '<div class="tr-row done"><span class="side ' + h.side + '">' + h.side.toUpperCase() + '</span><div><b>' + h.s + ' · ' + h.lots + ' lots</b><small>' + h.open + ' → ' + h.close + (h.why ? ' · ' + h.why : '') + '</small></div><em class="' + (h.pl >= 0 ? 'up' : 'down') + '">' + money(h.pl) + '</em></div>'; }).join('');
      return '<h5 class="sh-group">Open positions</h5>' + (open || '<div class="empty">No open positions. Choose a volume below and tap BUY or SELL.</div>') + '<h5 class="sh-group">History</h5>' + (hist || '<div class="empty">Closed trades appear here.</div>');
    }
    function closePos(i, why){
      var p = st.positions.splice(i, 1)[0], f = feeds[p.f], v = plOf(p); st.balance += v;
      st.history.unshift({ side: p.side, s: f.pr.s, lots: p.lots, open: fmt(p.open, f.pr.d), close: fmt(p.side === 'buy' ? bid(f) : ask(f), f.pr.d), pl: v, why: why || '' });
      st.history = st.history.slice(0, 60); kv.put('forex', st);
      WW.toast((why ? why + ': ' : '') + (v >= 0 ? 'profit ' : 'loss ') + money(v), f.pr.s + ' · practice trade closed', v >= 0 ? 'trending-up' : 'trending-down', v >= 0 ? '' : '#ef4444');
    }
    function render(){
      var f = F(), e = equity(), used = st.positions.reduce(function(s, p){ return s + units(p.lots, feeds[p.f]) * (/^USD\//.test(feeds[p.f].pr.s) ? 1 : feeds[p.f].price) / 30; }, 0);
      $('txEq').textContent = money(e); $('txBal').textContent = money(st.balance);
      var opl = e - st.balance; $('txPl').textContent = money(opl); $('txPl').className = opl >= 0 ? 'up' : 'down'; $('txFree').textContent = money(e - used);
      $('txPairs').innerHTML = feeds.map(function(x, i){ var ch = (x.price - x.candles[0].o) / x.candles[0].o * 100;
        return '<button data-pair="' + i + '" class="' + (i === cur ? 'on' : '') + '"><b>' + x.pr.s + '</b><span>' + x.price.toFixed(x.pr.d) + '</span><em class="' + (ch >= 0 ? 'up' : 'down') + '">' + (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%</em></button>'; }).join('');
      var ch0 = (f.price - f.candles[0].o) / f.candles[0].o * 100;
      $('txSym').textContent = f.pr.s; $('txChg').innerHTML = '<span class="' + (ch0 >= 0 ? 'up' : 'down') + '">' + (ch0 >= 0 ? '▲ +' : '▼ ') + ch0.toFixed(2) + '%</span> today · simulated';
      $('txBid').textContent = fmt(bid(f)); $('txAsk').textContent = fmt(ask(f)); $('txBid').className = f.price >= f.prev ? 'up' : 'down';
      $('txSellPx').textContent = fmt(bid(f)); $('txBuyPx').textContent = fmt(ask(f));
      $('txLots').textContent = lots.toFixed(2); $('txUnits').textContent = units(lots, f).toLocaleString() + ' ' + f.pr.unit;
      $('txOpenN').textContent = st.positions.length;
      if (tab === 'chart') $('txBody').innerHTML = '<div class="tx-legend"><span><i style="background:#f59e0b"></i>SMA 20</span><span><i style="background:#6366f1"></i>SMA 50</span><span>Candles: 5s</span></div>' + chartSVG(f);
      else if (tab === 'analysis') $('txBody').innerHTML = analysis(f);
      else $('txBody').innerHTML = trades();
    }
    function step(){
      tick++;
      feeds.forEach(function(f, i){
        f.prev = f.price; f.price += (Math.random() - .5 + Math.sin((f.candles.length + i * 7) / 14) * .08) * f.pr.vol;
        var k = f.candles[f.candles.length - 1]; k.c = f.price; k.h = Math.max(k.h, f.price); k.l = Math.min(k.l, f.price);
        if (tick % 10 === 0) { f.candles.push({ o: f.price, h: f.price, l: f.price, c: f.price }); if (f.candles.length > 200) f.candles.shift(); }
      });
      for (var i = st.positions.length - 1; i >= 0; i--) { var p = st.positions[i], f = feeds[p.f], now = p.side === 'buy' ? bid(f) : ask(f);
        if (p.sl && (p.side === 'buy' ? now <= p.sl : now >= p.sl)) closePos(i, 'Stop loss');
        else if (p.tp && (p.side === 'buy' ? now >= p.tp : now <= p.tp)) closePos(i, 'Take profit'); }
      if (equity() <= 0) { st = { balance: 10000, positions: [], history: st.history }; kv.put('forex', st); WW.toast('Account stopped out', 'Practice balance reset to $10,000', 'alert-triangle', '#ef4444'); }
      render(); if (tab !== 'chart') lucide.createIcons();
    }
    function order(side){
      var f = F(), px = side === 'buy' ? ask(f) : bid(f), sl = +$('txSL').value || 0, tp = +$('txTP').value || 0, pip = f.pr.pip;
      var margin = units(lots, f) * (/^USD\//.test(f.pr.s) ? 1 : f.price) / 30;
      if (margin > equity() - st.positions.reduce(function(s, p){ return s + units(p.lots, feeds[p.f]) * (/^USD\//.test(feeds[p.f].pr.s) ? 1 : feeds[p.f].price) / 30; }, 0)) return WW.toast('Not enough free margin', 'Lower the volume or close a position.', 'info', '#f97316');
      st.positions.push({ f: cur, side: side, lots: lots, open: px, sl: sl ? (side === 'buy' ? px - sl * pip : px + sl * pip) : 0, tp: tp ? (side === 'buy' ? px + tp * pip : px - tp * pip) : 0 });
      kv.put('forex', st); render();
      WW.toast((side === 'buy' ? 'Bought ' : 'Sold ') + lots.toFixed(2) + ' lots ' + f.pr.s, 'at ' + fmt(px) + ' · practice', side === 'buy' ? 'trending-up' : 'trending-down');
    }
    $('txPairs').onclick = function(e){ var b = e.target.closest('[data-pair]'); if (!b) return; cur = +b.dataset.pair; render(); };
    $('txTabs').onclick = function(e){ var b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; [].forEach.call(this.children, function(x){ x.classList.toggle('on', x === b); }); render(); lucide.createIcons(); };
    $('txBody').onclick = function(e){ var b = e.target.closest('[data-close]'); if (!b) return; closePos(+b.dataset.close, ''); render(); };
    $('lotMinus').onclick = function(){ lots = Math.max(.01, Math.round((lots - (lots > .1 ? .1 : .01)) * 100) / 100); render(); };
    $('lotPlus').onclick = function(){ lots = Math.min(5, Math.round((lots + (lots >= .1 ? .1 : .01)) * 100) / 100); render(); };
    $('txBuy').onclick = function(){ order('buy'); }; $('txSell').onclick = function(){ order('sell'); };
    $('txReset').onclick = function(){ if (!confirm('Reset your practice account to $10,000?')) return; st = { balance: 10000, positions: [], history: [] }; kv.put('forex', st); render(); };
    render(); every(step, 500);
  }

  var PAGES = { connect: connect, walk: walk, digital: digital, loans: loans, y99: y99, spin: spin, aviator: aviator, forex: forex };
  window.WWFeat = { render: function(c, P){ timers.forEach(clearInterval); timers = []; return (PAGES[c.key] || function(){})(c, P); } };
})(window.WW);

