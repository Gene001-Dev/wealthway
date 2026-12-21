/* WealthWay artwork: draws a scenic picture for each hotel and a thumbnail for each video.
   If a hotel has an `image` (a photo you own) or a video has a YouTube `url`, that is used instead. */
(function(){
  function rng(seed){ var h = 2166136261; for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function(){ h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var SKIES = [
    { top:'#1e3a8a', mid:'#f97316', low:'#fde68a', sun:'#fff7ed', sea:'#0e7490', name:'sunset' },
    { top:'#0ea5e9', mid:'#7dd3fc', low:'#e0f2fe', sun:'#fffbeb', sea:'#0284c7', name:'day' },
    { top:'#0b1026', mid:'#312e81', low:'#7c3aed', sun:'#fef3c7', sea:'#1e1b4b', name:'night' },
    { top:'#7c2d12', mid:'#fb923c', low:'#fef3c7', sun:'#fffbeb', sea:'#155e75', name:'golden' },
    { top:'#6d28d9', mid:'#f9a8d4', low:'#fde68a', sun:'#fff7ed', sea:'#0e7490', name:'dawn' },
    { top:'#0369a1', mid:'#38bdf8', low:'#fef3c7', sun:'#fffbeb', sea:'#0891b2', name:'bright' },
  ];
  function sky(r, id){
    var s = SKIES[Math.floor(r() * SKIES.length)];
    var sunX = 60 + r() * 280, sunY = 40 + r() * 40;
    var stars = s.name === 'night' ? Array.from({ length: 24 }, function(){ return '<circle cx="' + (r() * 400).toFixed(0) + '" cy="' + (r() * 90).toFixed(0) + '" r="' + (r() * 1.2 + .3).toFixed(1) + '" fill="#fff" opacity="' + (r() * .6 + .3).toFixed(2) + '"/>'; }).join('') : '';
    return { s: s, svg: '<defs><linearGradient id="sk' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s.top + '"/><stop offset=".6" stop-color="' + s.mid + '"/><stop offset="1" stop-color="' + s.low + '"/></linearGradient>' +
      '<radialGradient id="sn' + id + '"><stop offset="0" stop-color="' + s.sun + '"/><stop offset="1" stop-color="' + s.sun + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="220" fill="url(#sk' + id + ')"/>' + stars +
      '<circle cx="' + sunX + '" cy="' + sunY + '" r="46" fill="url(#sn' + id + ')"/><circle cx="' + sunX + '" cy="' + sunY + '" r="' + (s.name === 'night' ? 12 : 16) + '" fill="' + s.sun + '"/>' +
      (s.name !== 'night' ? '<path d="M' + (r()*200) + ' 50q20-12 40 0t40 0" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>' : '') };
  }
  function windows(x, y, w, h, cols, rows, lit, r){
    var out = '', cw = w / cols, rh = h / rows;
    for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++)
      out += '<rect x="' + (x + i * cw + cw * .22).toFixed(1) + '" y="' + (y + j * rh + rh * .25).toFixed(1) + '" width="' + (cw * .56).toFixed(1) + '" height="' + (rh * .5).toFixed(1) + '" rx="1" fill="' + (r() < lit ? '#fde68a' : 'rgba(255,255,255,.35)') + '"/>';
    return out;
  }
  function palm(x, y, s, c){
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + c + '"><path d="M0 0q4-40 2-70" stroke="' + c + '" stroke-width="4" fill="none"/>' +
      '<path d="M2-70q-26-6-38 10q20-8 38-8z"/><path d="M2-70q26-6 38 10q-20-8-38-8z"/><path d="M2-70q-14-20-34-18q18 4 34 20z"/><path d="M2-70q14-20 34-18q-18 4-34 20z"/></g>';
  }
  function acacia(x, y, s, c){
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + c + '"><path d="M0 0l2-34l-12-10M2-34l14-10" stroke="' + c + '" stroke-width="3" fill="none"/><ellipse cx="0" cy="-48" rx="38" ry="9"/></g>';
  }
  function building(tag, r, s){
    var night = s.name === 'night', lit = night ? .8 : .15;
    var tones = [['#f8fafc','#e2e8f0'],['#fef3c7','#fde68a'],['#fed7aa','#fdba74'],['#e7e5e4','#d6d3d1'],['#fce7f3','#fbcfe8']], tn = tones[Math.floor(r() * tones.length)];
    var body = night ? '#1f2937' : tn[0], shade = night ? '#111827' : tn[1];
    tag = (tag || '').toLowerCase();
    if (/iconic/.test(tag)) // sail-shaped tower on the water
      return '<path d="M200 190V30q60 40 62 160z" fill="' + body + '"/><path d="M200 190V30q-10 70-4 160z" fill="' + shade + '"/><path d="M200 30v160" stroke="#94a3b8" stroke-width="3"/>' +
        '<path d="M214 70h30M216 100h38M218 130h42M220 160h44" stroke="' + (night ? '#fde68a' : '#cbd5e1') + '" stroke-width="2"/><rect x="186" y="186" width="90" height="8" fill="#64748b"/>';
    if (/resort|integrated/.test(tag)) { // towers + rooftop deck
      var t = ''; [120, 185, 250].forEach(function(x, i){ var h = 120 + i * 6 + r() * 10; t += '<rect x="' + x + '" y="' + (200 - h) + '" width="44" height="' + h + '" rx="4" fill="' + (i % 2 ? shade : body) + '"/>' + windows(x, 200 - h, 44, h - 10, 4, 9, lit, r); });
      return t + '<path d="M104 78q100-22 206 0v10H104z" fill="' + (night ? '#374151' : '#0f766e') + '"/>';
    }
    if (/palace|classic|historic|colonial|grand/.test(tag)) { // grand facade
      var w = 220, x = 90, y = 100;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="100" fill="' + body + '"/><path d="M' + (x - 10) + ' ' + y + 'h' + (w + 20) + 'l-' + (w / 2 + 10) + '-36z" fill="' + shade + '"/>' +
        '<rect x="180" y="40" width="40" height="28" fill="' + shade + '"/><path d="M176 40h48l-24-22z" fill="' + (night ? '#4b5563' : '#94a3b8') + '"/>' +
        windows(x + 6, y + 6, w - 12, 60, 10, 3, lit, r) + '<rect x="186" y="160" width="28" height="40" rx="14" fill="' + (night ? '#fde68a' : '#475569') + '"/>' +
        Array.from({ length: 8 }, function(_, i){ return '<rect x="' + (x + 8 + i * 28) + '" y="' + (y + 66) + '" width="6" height="34" fill="' + shade + '"/>'; }).join('');
    }
    if (/safari|lodge|manor|boutique/.test(tag)) // lodge in the savannah
      return '<path d="M0 170q100-40 200-10t200-14v74H0z" fill="' + (night ? '#14532d' : '#a3e635') + '" opacity=".9"/>' +
        '<path d="M120 170l60-44l60 44z" fill="' + (night ? '#78350f' : '#b45309') + '"/><rect x="132" y="168" width="96" height="30" fill="' + body + '"/>' + windows(136, 172, 88, 22, 5, 1, lit + .3, r) +
        '<path d="M240 176l40-28l40 28z" fill="' + (night ? '#78350f' : '#92400e') + '"/><rect x="250" y="174" width="60" height="24" fill="' + shade + '"/>' + acacia(70, 180, 1, night ? '#052e16' : '#365314') + acacia(352, 178, .8, night ? '#052e16' : '#365314');
    // villa / cliffside default
    return '<path d="M0 150q80-60 160-30t240-30v130H0z" fill="' + (night ? '#1e293b' : '#a8a29e') + '"/>' +
      '<rect x="150" y="112" width="110" height="50" fill="' + body + '"/><path d="M144 112h122l-12-16h-98z" fill="#c2410c"/>' + windows(154, 118, 102, 30, 6, 1, lit + .2, r) +
      '<rect x="262" y="128" width="60" height="34" fill="' + shade + '"/><path d="M258 128h68l-8-12h-52z" fill="#9a3412"/>';
  }
  window.WWArt = {
    hotel: function(it){
      if (it.image) return '<img src="' + it.image + '" alt="" loading="lazy">';
      // Do not display illustrated/cartoon hotel artwork. The Wikimedia Commons photo loader
      // adds a real photograph to this container when the corresponding article has one.
      return '<div class="hotel-photo-placeholder" aria-label="Hotel photograph loading"><span><i data-lucide="image"></i></span></div>';
    },
    video: function(it){
      var m = /(?:embed\/|v=|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(it.url || '');
      if (m) return '<img src="https://img.youtube.com/vi/' + m[1] + '/hqdefault.jpg" alt="" loading="lazy">';
      var r = rng(it.title), pal = [['#0f766e','#022c22'],['#4338ca','#0b1026'],['#c2410c','#1c0a03'],['#111827','#000'],['#15803d','#052e16']][Math.floor(r() * 5)];
      var id = Math.floor(r() * 1e9), shapes = '';
      for (var i = 0; i < 6; i++) shapes += '<circle cx="' + (r() * 400).toFixed(0) + '" cy="' + (r() * 220).toFixed(0) + '" r="' + (20 + r() * 60).toFixed(0) + '" fill="#fff" opacity="' + (r() * .06 + .02).toFixed(3) + '"/>';
      return '<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="v' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + pal[0] + '"/><stop offset="1" stop-color="' + pal[1] + '"/></linearGradient></defs>' +
        '<rect width="400" height="220" fill="url(#v' + id + ')"/>' + shapes +
        '<g opacity=".9"><circle cx="330" cy="110" r="38" fill="#fff" opacity=".12"/><circle cx="330" cy="96" r="16" fill="#fde68a"/><path d="M302 150q28-40 56 0z" fill="#fde68a"/></g>' +
        '<rect x="24" y="166" width="120" height="6" rx="3" fill="#fff" opacity=".3"/><rect x="24" y="166" width="' + (30 + r() * 80).toFixed(0) + '" height="6" rx="3" fill="#f97316"/></svg>';
    },
  };
})();

/* ---------- real app logos and hotel photos ---------- */
(function(){
  // App logo from the app's website (falls back to coloured initials if it can't load)
  WWArt.appLogo = function(it, fallbackHtml){
    if (!it.domain) return fallbackHtml;
    var src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(it.domain) + '&sz=128';
    var fb = fallbackHtml.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    return '<span class="app-ic logo" data-fb="' + fb + '"><img src="' + src + '" alt="" loading="lazy" onerror="this.parentNode.outerHTML=this.parentNode.dataset.fb"></span>';
  };

  // Real photos from Wikipedia / Wikimedia Commons, fetched in batches and cached in the browser.
  var CACHE = 'ww_wiki_v2_', pending = {}, queued = {}, flushT = null;
  function cached(t){ try { return JSON.parse(localStorage.getItem(CACHE + t)); } catch(e){ return null; } }
  function save(t, v){ try { localStorage.setItem(CACHE + t, JSON.stringify(v)); } catch(e){} }
  function flush(){
    var titles = Object.keys(queued); queued = {}; flushT = null;
    for (var i = 0; i < titles.length; i += 20) (function(batch){
      var url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages|info&inprop=url&piprop=thumbnail&pithumbsize=900&titles=' + encodeURIComponent(batch.join('|'));
      fetch(url).then(function(r){ return r.json(); }).then(function(d){
        var q = d.query || {}, map = {};
        batch.forEach(function(t){ map[t.replace(/_/g, ' ')] = t; });
        (q.normalized || []).forEach(function(n){ if (map[n.from]) map[n.to] = map[n.from]; });
        (q.redirects || []).forEach(function(n){ if (map[n.from]) map[n.to] = map[n.from]; });
        var found = {};
        Object.values(q.pages || {}).forEach(function(p){
          var orig = map[p.title]; if (!orig) return;
          found[orig] = { src: p.thumbnail ? p.thumbnail.source : '', page: p.fullurl || '' };
        });
        batch.forEach(function(t){
          var v = found[t] || { src: '' };
          if (v.src) { save(t, v); (pending[t] || []).forEach(function(cb){ cb(v); }); delete pending[t]; return; }
          // Some real hotel articles have no page thumbnail. Search Commons by
          // the exact hotel name so those cards can still show a real photo.
          var title = t.replace(/_/g, ' ');
          var fallback = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=' + encodeURIComponent('"' + title + '" hotel') + '&prop=imageinfo&iiprop=url&iiurlwidth=900';
          fetch(fallback).then(function(r){ return r.json(); }).then(function(c){
            var pages = Object.values((c.query || {}).pages || {}), exact = pages.find(function(p){ return p.title.toLowerCase().indexOf(title.toLowerCase()) >= 0; }), p = exact || pages[0];
            var info = p && p.imageinfo && p.imageinfo[0];
            var photo = info ? { src: info.thumburl || info.url, page: 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')) } : { src: '' };
            if (photo.src) save(t, photo);
            (pending[t] || []).forEach(function(cb){ cb(photo); }); delete pending[t];
          }).catch(function(){ (pending[t] || []).forEach(function(cb){ cb({ src: '' }); }); delete pending[t]; });
        });
      }).catch(function(){ batch.forEach(function(t){ (pending[t] || []).forEach(function(cb){ cb({ src: '' }); }); delete pending[t]; }); });
    })(titles.slice(i, i + 20));
  }
  function lookup(title, cb){
    var c = cached(title); if (c) return cb(c);
    (pending[title] = pending[title] || []).push(cb); queued[title] = 1;
    if (!flushT) flushT = setTimeout(flush, 30);
  }
  WWArt.loadPhotos = function(root){
    (root || document).querySelectorAll('[data-wiki]:not([data-done])').forEach(function(el){
      el.dataset.done = '1';
      lookup(el.dataset.wiki, function(v){
        if (!v || !v.src) return;
        var img = new Image(); img.alt = ''; img.className = 'real'; img.referrerPolicy = 'no-referrer';
        img.onload = function(){ el.appendChild(img); el.classList.add('has-photo');
          if (el.dataset.credit !== 'no' && !el.querySelector('.credit')) el.insertAdjacentHTML('beforeend', '<a class="credit" href="' + v.page + '" target="_blank" rel="noopener">Photo: Wikimedia Commons</a>'); };
        img.src = v.src;
      });
    });
  };
})();
