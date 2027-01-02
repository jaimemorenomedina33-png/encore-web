/* The links the app shares: a league (join.html), a plan (plan.html) and a
   group of friends (grupo.html). Says what it is, and opens the app on it. */
(function () {
  var API = "https://hitmates-backend.onrender.com/api";
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body, kind = body.dataset.kind;
  var params = new URLSearchParams(location.search);

  // Spanish by default. English when the link asks for it (`?lang=en`) or when
  // the browser's language is none of the ones spoken in Spain.
  var asked = params.get("lang");
  var english = asked === "en" || (asked !== "es" && !/^(es|ca|gl|eu)\b/i.test(navigator.language || "es"));
  function say(es, en) { return english ? en : es; }
  if (english) {
    document.documentElement.lang = "en";
    document.title = body.dataset.titleEn;
    document.querySelectorAll("[data-en]").forEach(function (el) { el.textContent = el.getAttribute("data-en"); });
    document.querySelectorAll("[data-en-href]").forEach(function (el) { el.href = el.getAttribute("data-en-href"); });
  }
  var lang = $("switch-lang");
  params.set("lang", say("en", "es"));
  lang.href = "?" + params.toString();
  lang.lang = say("en", "es");
  lang.textContent = say("English", "Español");

  function shown() { $("what").className = ""; }
  function stop(title, text) {
    $("from").hidden = true;
    $("name").textContent = title;
    $("sub").textContent = text;
    $("open-app").hidden = $("no-app").hidden = $("soon").hidden = true;
    shown();
  }

  var code = (params.get(body.dataset.key) || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4,16}$/.test(code)) {
    stop(say("A este enlace le falta un trozo", "This link is incomplete"), say("Pide a quien te lo mandó que te lo mande otra vez.", "Ask whoever sent it to send it again."));
    return;
  }

  // `abrir` only comes from a copy of the app being tried out in Expo Go,
  // which does not answer to ties://. Nothing else is let through.
  var dev = params.get("abrir") || "";
  var ours = new RegExp("^exp://(10\\.|192\\.168\\.|172\\.(1[6-9]|2\\d|3[01])\\.)[\\d.]+:\\d{2,5}/--/" + kind + "/" + code + "$");
  $("open-app").href = ours.test(dev) ? dev : "ties://" + kind + "/" + code;

  // One line per thing worth knowing, in the dark box.
  function facts(lines) {
    lines.filter(Boolean).forEach(function (text) {
      var p = document.createElement("p");
      p.textContent = text;
      $("facts").appendChild(p);
    });
    $("facts").hidden = false;
  }
  var people = function (n) { return n + (n === 1 ? say(" persona", " person") : say(" personas", " people")); };
  var show = {
    j: function (d) {
      if (d.inviter) $("from").textContent = say(d.inviter + " te invita a su liga", d.inviter + " invites you to their league");
      $("name").textContent = d.league_name;
      facts([people(d.member_count), say("Código: ", "Code: ") + code]);
    },
    g: function (d) {
      if (d.maker) $("from").textContent = say(d.maker + " te invita a su grupo", d.maker + " invites you to their group");
      $("name").textContent = d.name;
      facts([people(d.count)]);
    },
    p: function (d) {
      // The day is the night's, as in the app: 00:30 on Saturday is Friday.
      var when = new Date(d.starts_at), night = new Date(when.getTime() - 6 * 3600000);
      var zone = "Europe/Madrid", tongue = say("es-ES", "en-GB");
      var day = night.toLocaleDateString(tongue, { weekday: "long", day: "numeric", month: "long", timeZone: zone });
      $("from").textContent = say("Plan de " + d.maker, d.maker + "’s plan");
      $("name").textContent = d.name || d.event;
      facts([
        d.name ? d.event : "",
        day.charAt(0).toUpperCase() + day.slice(1) + " · " + when.toLocaleTimeString(tongue, { hour: "2-digit", minute: "2-digit", timeZone: zone }),
        [d.venue, d.city].filter(Boolean).join(", "),
        say("Van " + d.count + " de " + d.max_people, d.count + " of " + d.max_people + " going")
      ]);
    }
  };
  var gone = {
    j: [say("Esta liga ya no está", "This league is gone"), say("Puede que la hayan eliminado. Pide a quien te lo mandó que te lo mande otra vez.", "It may have been deleted. Ask whoever sent it to send it again.")],
    g: [say("Este enlace ya no funciona", "This link no longer works"), say("Pide a quien te lo mandó que te lo mande otra vez.", "Ask whoever sent it to send it again.")],
    p: [say("Este plan ya no está", "This plan is gone"), say("Puede que ya haya pasado o que lo hayan cancelado.", "It may be over, or it was cancelled.")]
  };

  // If the server is slow or down the page still says what kind of thing it
  // is, and the button still works.
  setTimeout(shown, 2500);
  fetch(API + { j: "/invite/", g: "/crew-link/", p: "/plan-link/" }[kind] + encodeURIComponent(code))
    .then(function (r) { return r.status === 404 ? "gone" : r.ok ? r.json() : null; })
    .then(function (d) {
      if (d === "gone") stop(gone[kind][0], gone[kind][1]);
      else if (d) show[kind](d);
      shown();
    })
    .catch(shown);
})();
