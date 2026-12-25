/* DispaUK seasonal theme — snow fade after Christmas, fireworks from New Year */
(function () {
  function now() { return new Date(); }

  function getSnowIntensity() {
    var n = now();
    var y = n.getFullYear();
    var peak = new Date(y, 11, 25, 12, 0, 0);
    var fadeEnd = new Date(y, 11, 31, 0, 0, 0);
    if (n >= fadeEnd) return 0;
    if (n <= peak) {
      var start = new Date(y, 10, 15, 0, 0, 0);
      if (n < start) return 0;
      return Math.max(0, Math.min(1, (n - start) / (peak - start)));
    }
    return Math.max(0, 1 - (n - peak) / (fadeEnd - peak));
  }

  function fireworksActive() {
    var n = now();
    var y = n.getFullYear();
    var start = new Date(y, 0, 1, 0, 0, 0);
    var end = new Date(y, 0, 5, 0, 0, 0);
    return n >= start && n < end;
  }

  function getFestiveTarget(n) {
    var y = n.getFullYear();
    var newYear = new Date(y + 1, 0, 1, 0, 0, 0);
    if (n < newYear) {
      return { target: newYear, label: "New Year's Day", note: "Until 1 January " + (y + 1) };
    }
    var xmas = new Date(y + 1, 11, 25, 0, 0, 0);
    return { target: xmas, label: "Christmas Day", note: "Until 25 December " + (y + 1) };
  }

  function pad2(n) { return (n < 10 ? "0" : "") + String(n); }

  function updateCountdown() {
    try {
      var card = document.getElementById("festive-countdown");
      if (!card) return;
      var t = getFestiveTarget(now());
      var diff = Math.max(0, t.target.getTime() - Date.now());
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor(diff / 3600000) % 24;
      var mins = Math.floor(diff / 60000) % 60;
      var secs = Math.floor(diff / 1000) % 60;
      var label = card.querySelector("[data-countdown-label]");
      var note = card.querySelector("[data-countdown-note]");
      var dEl = card.querySelector("[data-cd-days]");
      var hEl = card.querySelector("[data-cd-hours]");
      var mEl = card.querySelector("[data-cd-mins]");
      var sEl = card.querySelector("[data-cd-secs]");
      if (label) label.textContent = t.label;
      if (note) note.textContent = t.note;
      if (dEl) dEl.textContent = String(days);
      if (hEl) hEl.textContent = pad2(hours);
      if (mEl) mEl.textContent = pad2(mins);
      if (sEl) sEl.textContent = pad2(secs);
    } catch (e) {}
  }

  function initCountdown() {
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  function initSnow(intensity) {
    var root = document.documentElement;
    var layer = document.getElementById("xmas-snow");
    if (intensity <= 0.01) {
      root.removeAttribute("data-xmas");
      root.style.removeProperty("--xmas");
      if (layer) layer.remove();
      return;
    }
    var tier = Math.min(5, Math.max(1, Math.ceil(intensity * 5)));
    root.setAttribute("data-xmas", String(tier));
    root.style.setProperty("--xmas", String(intensity.toFixed(3)));
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "xmas-snow";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    layer.innerHTML = "";
    var count = reduce ? 4 : Math.round(4 + intensity * 22);
    for (var i = 0; i < count; i++) {
      var s = document.createElement("span");
      s.textContent = i % 5 === 0 ? "\u2745" : "\u2744";
      s.style.left = (Math.random() * 100) + "%";
      s.style.fontSize = (0.4 + Math.random() * 0.6) + "rem";
      s.style.animationDuration = (10 + Math.random() * 14) + "s";
      s.style.animationDelay = (-Math.random() * 16) + "s";
      s.style.opacity = String(0.15 + Math.random() * 0.35);
      if (reduce) s.style.animation = "none";
      layer.appendChild(s);
    }
  }

  function initFireworks() {
    if (!fireworksActive()) return;
    if (document.getElementById("ny-fireworks")) return;
    var canvas = document.createElement("canvas");
    canvas.id = "ny-fireworks";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var particles = [];
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);
    function burst() {
      if (reduce) return;
      var x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
      var y = Math.random() * canvas.height * 0.4 + canvas.height * 0.1;
      var colors = ["#ff4d4d", "#ffd700", "#4da6ff", "#ff66cc", "#66ff99", "#ffffff"];
      var color = colors[Math.floor(Math.random() * colors.length)];
      var count = 40 + Math.floor(Math.random() * 30);
      for (var i = 0; i < count; i++) {
        var angle = (Math.PI * 2 * i) / count;
        var speed = 1.2 + Math.random() * 2.8;
        particles.push({ x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color: color, size: 1.2 + Math.random() * 1.5 });
      }
    }
    var lastBurst = 0;
    function frame(t) {
      if (!document.getElementById("ny-fireworks")) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!reduce && t - lastBurst > 900 + Math.random() * 1200) { burst(); lastBurst = t; }
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.life -= 0.012;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    if (!reduce) setTimeout(burst, 400);
  }

  var MAINT_START = new Date(2026, 11, 26, 0, 0, 0);
  var MAINT_END = new Date(2027, 0, 7, 23, 59, 59);

  function updateMaintenance() {
    try {
      var card = document.getElementById("maintenance-countdown");
      var notice = document.getElementById("maintenance-notice");
      if (!card || !notice) return;
      var n = now();
      var note = card.querySelector("[data-mt-note]");
      var dEl = card.querySelector("[data-mt-days]");
      var hEl = card.querySelector("[data-mt-hours]");
      var mEl = card.querySelector("[data-mt-mins]");
      var sEl = card.querySelector("[data-mt-secs]");
      var label = card.querySelector(".countdown-label");
      if (n >= MAINT_END) { notice.hidden = true; return; }
      notice.hidden = false;
      var diff;
      if (n < MAINT_START) {
        diff = MAINT_START.getTime() - n.getTime();
        if (label) label.textContent = "Until site closes";
        if (note) note.textContent = "Closes 26 December 2026 at 00:00";
      } else {
        diff = MAINT_END.getTime() - n.getTime();
        if (label) label.textContent = "Until site reopens";
        if (note) note.textContent = "Reopens 8 January 2027";
      }
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor(diff / 3600000) % 24;
      var mins = Math.floor(diff / 60000) % 60;
      var secs = Math.floor(diff / 1000) % 60;
      if (dEl) dEl.textContent = String(days);
      if (hEl) hEl.textContent = pad2(hours);
      if (mEl) mEl.textContent = pad2(mins);
      if (sEl) sEl.textContent = pad2(secs);
    } catch (e) {}
  }

  function initMaintenance() {
    updateMaintenance();
    setInterval(updateMaintenance, 1000);
  }

  function init() {
    try {
      if (!document.getElementById("xmas-css")) {
        var link = document.createElement("link");
        link.id = "xmas-css";
        link.rel = "stylesheet";
        link.href = "/christmas.css";
        document.head.appendChild(link);
      }
      initSnow(getSnowIntensity());
      initFireworks();
      initCountdown();
      initMaintenance();
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
