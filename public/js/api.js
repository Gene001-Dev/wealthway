/* WealthWay API client. All pages talk to the Node.js backend through WW.api(). */
window.WW = window.WW || {};
(function(WW){
  WW.token = function(){ try { return localStorage.getItem('ww_token') || sessionStorage.getItem('ww_token'); } catch(e){ return null; } };
  WW.setToken = function(t, remember){
    localStorage.removeItem('ww_token'); sessionStorage.removeItem('ww_token');
    if (t) (remember === false ? sessionStorage : localStorage).setItem('ww_token', t);
  };
  WW.logout = function(){ WW.setToken(null); location.href = '/login'; };

  WW.api = async function(path, opts){
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    var t = WW.token(); if (t) headers.Authorization = 'Bearer ' + t;
    var res;
    try {
      res = await fetch('/api' + path, { method: opts.method || (opts.body ? 'POST' : 'GET'), headers: headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined });
    } catch (e) { throw new Error('Cannot reach the server. Check your connection.'); }
    var data = {}; try { data = await res.json(); } catch(e){}
    if (res.status === 401 && !opts.noRedirect) { WW.setToken(null); location.replace('/login'); }
    if (res.status === 403 && data.code === 'ACTIVATION_REQUIRED' && !location.pathname.endsWith('/activation')) { location.replace('/activation'); }
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    return data;
  };

  WW.kes = function(n){ return Number(n || 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  WW.kes0 = function(n){ return Number(n || 0).toLocaleString('en-KE'); };
  WW.esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  WW.ago = function(iso){
    var s = (Date.now() - new Date(iso)) / 1000;
    if (s < 60) return 'Just now'; if (s < 3600) return Math.floor(s/60) + 'm ago';
    if (s < 86400) return Math.floor(s/3600) + 'h ago';
    return new Date(iso).toLocaleDateString('en-GB', { day:'numeric', month:'short' });
  };
})(window.WW);
