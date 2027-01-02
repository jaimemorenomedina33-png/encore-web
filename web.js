// The phone menu: a full screen of links. Escape or a link closes it.
(function () {
  var fold = document.querySelector(".fold");
  if (!fold) return;
  fold.addEventListener("toggle", function () { document.documentElement.style.overflow = fold.open ? "hidden" : ""; });
  fold.addEventListener("click", function (e) { if (e.target.closest("a")) fold.open = false; });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !fold.open) return;
    fold.open = false;
    fold.querySelector("summary").focus();
  });
  // Wider than a phone: no menu to keep open, and the foot's lists always open.
  var phone = matchMedia("(max-width: 734px)");
  function fit() {
    if (!phone.matches) fold.open = false;
    document.querySelectorAll(".cols details").forEach(function (d) {
      d.open = !phone.matches;
      d.querySelector("summary").tabIndex = phone.matches ? 0 : -1;
    });
  }
  phone.addEventListener("change", fit);
  fit();
})();

// One turn of the wheel, or one push on a trackpad, is one screen. The snapping in
// web.css does this for fingers and keys, but on a wheel it pulls the page back.
(function () {
  var root = document.documentElement, main = document.querySelector("main.units");
  if (!main) return;
  var moved = 0, last = 0, size = 0, sum = 0;
  function stops() {
    var bar = document.querySelector(".nav").offsetHeight, end = root.scrollHeight - innerHeight, list = [];
    var blocks = matchMedia("(max-width: 734px)").matches ? ":scope > section, .grid > .unit" : ":scope > section, :scope > .grid";
    main.querySelectorAll(blocks).forEach(function (b) {
      var r = b.getBoundingClientRect(), top = r.top + scrollY - bar;
      list.push(Math.min(top, end));
      // Taller than the window (an open question): its end is a stop too.
      if (r.height > innerHeight - bar + 4) list.push(Math.min(top + r.height + bar - innerHeight, end));
    });
    return list.concat(end);
  }
  addEventListener("wheel", function (e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || root.classList.contains("free") || innerHeight < 514) return;
    e.preventDefault();
    var d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), now = Date.now(), pause = now - last > 120;
    // A trackpad goes on sending smaller and smaller steps after the push: not a new one.
    var fresh = pause || Math.abs(d) > size + 2 || (Math.abs(d) >= 80 && Math.abs(d) >= size);
    last = now;
    size = Math.abs(d);
    if (now - moved < 600) return;
    if (pause || sum * d < 0) sum = 0;
    if (!fresh && !sum) return;
    sum += d;
    if (Math.abs(sum) < 24) return;
    var y = scrollY, way = sum > 0, list = stops().filter(function (s) { return way ? s > y + 4 : s < y - 4; });
    sum = 0;
    if (!list.length) return;
    moved = now;
    scrollTo({ top: way ? Math.min.apply(null, list) : Math.max.apply(null, list), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, { passive: false });
})();

// The shelves' arrows, only where there is something to slide to.
document.querySelectorAll(".shelf .track").forEach(function (track) {
  var arrows = track.parentNode.querySelector(".arrows"), b = arrows.querySelectorAll("button");
  function fit() {
    var max = track.scrollWidth - track.clientWidth;
    arrows.hidden = max < 8;
    b[0].disabled = track.scrollLeft < 8;
    b[1].disabled = track.scrollLeft > max - 8;
  }
  [-1, 1].forEach(function (way, i) {
    b[i].addEventListener("click", function () { track.scrollBy({ left: way * (track.firstElementChild.offsetWidth + 20) }); });
  });
  track.addEventListener("scroll", fit, { passive: true });
  addEventListener("resize", fit);
  fit();
});

// «Copiar el correo». Without the clipboard API (old browsers), the old way.
document.querySelectorAll("[data-copy]").forEach(function (b) {
  var label = b.textContent;
  b.addEventListener("click", function () {
    function done(ok) {
      b.textContent = ok ? "Copiado" : b.dataset.copy;
      setTimeout(function () { b.textContent = label; }, 2500);
    }
    function old() {
      var t = document.createElement("textarea");
      t.value = b.dataset.copy;
      t.readOnly = true;
      t.style.cssText = "position:fixed;top:0;opacity:0;font-size:16px";
      document.body.appendChild(t);
      t.select();
      t.setSelectionRange(0, t.value.length);
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove();
      b.focus({ preventScroll: true });
      done(ok);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { done(true); }, old);
    else old();
  });
});
