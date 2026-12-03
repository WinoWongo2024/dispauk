/* DispaUK progressive Christmas theme — mid-November through Boxing Day */
(function () {
  function getXmasProgress() {
    var now = new Date();
    var y = now.getFullYear();
    var start = new Date(y, 10, 15, 0, 0, 0);
    var peak = new Date(y, 11, 25, 12, 0, 0);
    var end = new Date(y, 11, 27, 0, 0, 0);
    if (now < start || now >= end) return 0;
    var t = (now.getTime() - start.getTime()) / (peak.getTime() - start.getTime());
    return Math.max(0, Math.min(1, t));
  }

  /* Festive countdown — runs year-round, not only in the theme window.
     Christmas Day (25 Dec 00:00) while still ahead, then New Year's Day
     (1 Jan 00:00), then the next Christmas. Never breaks the page. */
  function getFestiveTarget(now) {
    var y = now.getFullYear();
    var xmas = new Date(y, 11, 25, 0, 0, 0);
    if (now < xmas) {
      return { target: xmas, label: 'Christmas Day', note: 'Until Christmas Day, 25 December ' + y };
    }
    var newYear = new Date(y + 1, 0, 1, 0, 0, 0);
    if (now < newYear) {
      return { target: newYear, label: "New Year's Day", note: "Until New Year's Day, 1 January " + (y + 1) };
    }
    return { target: new Date(y + 1, 11, 25, 0, 0, 0), label: 'Christmas Day', note: 'Until Christmas Day, 25 December ' + (y + 1) };
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + String(n);
  }

  function updateCountdown() {
    try {
      var card = document.getElementById('festive-countdown');
      if (!card) return;
      var t = getFestiveTarget(new Date());
      var diff = Math.max(0, t.target.getTime() - Date.now());
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor(diff / 3600000) % 24;
      var mins = Math.floor(diff / 60000) % 60;
      var secs = Math.floor(diff / 1000) % 60;
      var label = card.querySelector('[data-countdown-label]');
      var note = card.querySelector('[data-countdown-note]');
      var dEl = card.querySelector('[data-cd-days]');
      var hEl = card.querySelector('[data-cd-hours]');
      var mEl = card.querySelector('[data-cd-mins]');
      var sEl = card.querySelector('[data-cd-secs]');
      if (label) label.textContent = t.label;
      if (note) note.textContent = t.note;
      if (dEl) dEl.textContent = String(days);
      if (hEl) hEl.textContent = pad2(hours);
      if (mEl) mEl.textContent = pad2(mins);
      if (sEl) sEl.textContent = pad2(secs);
    } catch (e) { /* never break the dashboard */ }
  }

  function initCountdown() {
    try {
      if (!document.getElementById('festive-countdown')) return;
      /* Make sure the countdown styles are loaded even outside the festive window. */
      if (!document.getElementById('xmas-css')) {
        var link = document.createElement('link');
        link.id = 'xmas-css';
        link.rel = 'stylesheet';
        link.href = '/christmas.css';
        document.head.appendChild(link);
      }
      updateCountdown();
      setInterval(updateCountdown, 1000);
    } catch (e) { /* never break the dashboard */ }
  }

  function initChristmas() {
    try {
      if (!document.getElementById('xmas-css')) {
        var link = document.createElement('link');
        link.id = 'xmas-css';
        link.rel = 'stylesheet';
        link.href = '/christmas.css';
        document.head.appendChild(link);
      }
      var p = getXmasProgress();
      var root = document.documentElement;
      if (p <= 0) {
        root.removeAttribute('data-xmas');
        root.style.removeProperty('--xmas');
        var old = document.getElementById('xmas-snow');
        if (old) old.remove();
        return;
      }
      var tier = Math.min(5, Math.max(1, Math.ceil(p * 5)));
      root.setAttribute('data-xmas', String(tier));
      root.style.setProperty('--xmas', String(p.toFixed(3)));

      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var layer = document.getElementById('xmas-snow');
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'xmas-snow';
        layer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(layer);
      }
      layer.innerHTML = '';
      if (reduce) {
        for (var i = 0; i < 6; i++) {
          var s = document.createElement('span');
          s.textContent = '\u2744';
          s.style.left = (8 + i * 15) + '%';
          s.style.top = (10 + (i % 3) * 20) + '%';
          s.style.animation = 'none';
          s.style.opacity = '0.2';
          layer.appendChild(s);
        }
        return;
      }
      var count = Math.round(6 + p * 28);
      for (var j = 0; j < count; j++) {
        var flake = document.createElement('span');
        flake.textContent = j % 5 === 0 ? '\u2745' : '\u2744';
        flake.style.left = (Math.random() * 100) + '%';
        flake.style.fontSize = (0.45 + Math.random() * 0.7) + 'rem';
        flake.style.animationDuration = (9 + Math.random() * 16) + 's';
        flake.style.animationDelay = (-Math.random() * 18) + 's';
        flake.style.opacity = String(0.25 + Math.random() * 0.45);
        layer.appendChild(flake);
      }
    } catch (e) { /* never break the dashboard */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChristmas);
    document.addEventListener('DOMContentLoaded', initCountdown);
  } else {
    initChristmas();
    initCountdown();
  }
})();
