// Applies saved theme before paint (loaded in <head>)
(function(){
  var t = 'light';
  try { t = localStorage.getItem('ww_theme') || 'light'; } catch(e){}
  document.documentElement.setAttribute('data-theme', t);
})();

function wwToggleTheme(){
  var html = document.documentElement;
  var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  try { localStorage.setItem('ww_theme', next); } catch(e){}
  wwSyncThemeIcons();
}
function wwSyncThemeIcons(){
  var dark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach(function(b){
    b.innerHTML = '<i data-lucide="' + (dark ? 'sun' : 'moon') + '"></i>';
  });
  if (window.lucide) lucide.createIcons();
}
document.addEventListener('DOMContentLoaded', function(){
  document.querySelectorAll('[data-theme-toggle]').forEach(function(b){ b.addEventListener('click', wwToggleTheme); });
  wwSyncThemeIcons();
});
