// Masonry for .gallery: places each image (in order) into the currently
// shortest column, using width/height attributes so no image load is needed.
(function () {
  var COLUMNS = 2;
  var desktop = window.matchMedia('(min-width: 601px)');

  function media(el) { return el.matches('img, video') ? el : el.querySelector('img, video'); }
  function ratio(el) {
    var img = media(el) || el;
    var w = +img.getAttribute('width') || img.naturalWidth || 1;
    var h = +img.getAttribute('height') || img.naturalHeight || 1;
    return h / w;
  }

  // Videos with data-sound start muted (autoplay rule) and get a "🔊 Tap for sound" button in the middle
  function addSoundButtons(g) {
    g.querySelectorAll('video[data-sound]').forEach(function (v) {
      if (v.parentNode.classList.contains('sound-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'sound-wrap';
      v.parentNode.insertBefore(wrap, v);
      wrap.appendChild(v);
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sound-btn'; b.textContent = '🔊 Tap for sound';
      wrap.appendChild(b);
      b.addEventListener('click', function () {
        if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;
        v.muted = false; v.currentTime = 0; v.play();
        wrap.classList.add('sound-on');
      });
      v.addEventListener('click', function () {          // tap the video again to mute
        if (!wrap.classList.contains('sound-on')) return;
        v.muted = true; wrap.classList.remove('sound-on');
      });
    });
  }

  function layout(g) {
    if (!g._imgs) addSoundButtons(g);
    var imgs = g._imgs || (g._imgs = Array.prototype.filter.call(g.children, function (el) { return media(el); }));
    g.innerHTML = '';
    if (!desktop.matches || imgs.length < 2) {
      g.classList.remove('is-masonry');
      imgs.forEach(function (img) { g.appendChild(img); });
      return;
    }
    g.classList.add('is-masonry');
    var cols = [], heights = [];
    for (var i = 0; i < COLUMNS; i++) {
      var c = document.createElement('div');
      c.className = 'gallery-col';
      g.appendChild(c);
      cols.push(c);
      heights.push(0);
    }
    imgs.forEach(function (img) {
      var k = heights.indexOf(Math.min.apply(null, heights));
      cols[k].appendChild(img);
      heights[k] += ratio(img) + 0.02; // 0.02 ≈ gap
    });
  }

  function layoutAll() {
    document.querySelectorAll('.gallery').forEach(layout);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', layoutAll);
  else layoutAll();
  if (desktop.addEventListener) desktop.addEventListener('change', layoutAll);
  else desktop.addListener(layoutAll);
})();

// Header title on a project page goes back to the main page, scrolled to this project's spot
(function () {
  var slug = decodeURIComponent(location.pathname.replace(/^\/|\.html$/g, ''));
  var t = document.querySelector('.gh-title');
  if (t && slug) t.setAttribute('href', '/#' + encodeURIComponent(slug));
})();

// Project-page videos load and play only while on screen (data-src → src), so a page with several
// videos doesn't download all of them up front. Off screen they pause.
(function () {
  var vids = document.querySelectorAll('.gallery video[data-src]');
  if (!vids.length) return;
  function start(v) {
    if (!v.getAttribute('src')) { v.src = v.dataset.src; v.preload = 'auto'; }
    var p = v.play(); if (p) p.catch(function () {});
  }
  if (!('IntersectionObserver' in window)) { vids.forEach(start); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) start(e.target);
      else if (e.target.getAttribute('src')) e.target.pause();
    });
  }, { rootMargin: '300px 0px', threshold: 0.01 });
  vids.forEach(function (v) { v.muted = true; io.observe(v); });
})();
