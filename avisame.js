// Leave your email: every `.alta` on the page (see `alta` in web.css).
(function () {
  // The list lives in PostHog (EU), CEO 2026-12-30: one person per email, no
  // server of ours needed. No SDK, no cookies: two plain requests. The key
  // is write-only, made to be public.
  var KEY = "phc_qq29WYrqVykXtD2zgYtr8iLjPYmHX8SUzwQhrEvykDVr";
  // Where they come from, so the bio link can be a bare hitmates.com: both
  // apps open it in their own browser, which says its name. `?de=` wins.
  function origin() {
    var de = new URLSearchParams(location.search).get("de");
    if (de) return de.slice(0, 40);
    var hint = navigator.userAgent + " " + document.referrer;
    if (/instagram/i.test(hint)) return "instagram";
    if (/tiktok|musical_ly|bytedance|trill/i.test(hint)) return "tiktok";
    return "directo";
  }
  var from = origin();
  function track(event, id, props) {
    props.de = from;
    props.$geoip_disable = true;
    return fetch("https://eu.i.posthog.com/i/v0/e/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: KEY, event: event, distinct_id: id, properties: props })
    }).then(function (r) { if (!r.ok) throw r.status; });
  }

  // A visit, with an id that is new each time: it counts, it does not follow.
  if (document.querySelector(".cities") && /(^|\.)hitmates\.com$/.test(location.hostname)) {
    track("visita", "v-" + Date.now() + "-" + Math.random().toString(36).slice(2), { $process_person_profile: false }).catch(function () {});
  }

  document.querySelectorAll(".alta").forEach(function (box) {
    var form = box.querySelector("form"), input = form.querySelector("input");
    var send = form.querySelector("button"), err = form.querySelector(".err"), said = box.querySelector(".said");

    function fail(text, mark) {
      err.textContent = text;
      err.hidden = false;
      if (mark) { input.setAttribute("aria-invalid", "true"); input.focus(); }
    }
    input.addEventListener("input", function () {
      err.hidden = true;
      input.removeAttribute("aria-invalid");
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (send.disabled) return;
      err.hidden = true;
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        fail(email ? "Revisa el correo: parece que falta algo." : "Escribe tu correo.", true);
        return;
      }
      send.disabled = true;
      send.textContent = "Apuntándote…";
      email = email.toLowerCase();
      track("apuntado", email, { $set: { email: email }, $set_once: { de: from, apuntado_el: new Date().toISOString() } }).then(function () {
        box.querySelector(".ask").hidden = true;
        box.querySelector(".done").hidden = false;
        box.querySelector(".done h2").focus();
      }).catch(function (status) {
        send.disabled = false;
        send.textContent = "Avísame";
        if (status === 429) fail("Se está apuntando mucha gente desde tu red. Prueba en unos minutos.");
        else fail("No hemos podido apuntarte. Mira tu conexión y prueba otra vez.");
      });
    });
    box.querySelector("[data-share]").addEventListener("click", function () {
      var url = new URL("./", location.href).href + "?de=amigo";
      if (navigator.share) {
        navigator.share({ title: "Hitmates", text: "Dónde salir. Y con quién.", url: url }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(
          function () { said.textContent = "Enlace copiado."; },
          function () { said.textContent = url; }
        );
      } else {
        said.textContent = url;
      }
    });
  });
})();
