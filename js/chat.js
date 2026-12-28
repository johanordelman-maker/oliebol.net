/* Chatwidget voor oliebol.net – vaste FAQ, geen cookies, geen externe AI. */
(function () {
  "use strict";

  /* ===== Openingstijden: hier aanpassen ===== */
  var HOURS = {
    seasonEnd: "31 januari 2027",
    seasonStart: "2026-12-01",
    seasonEndDate: "2027-01-31",
    weekly: {
      december: { days: [1, 2, 3, 4, 5, 6], open: "11:00", close: "17:30" },
      january: { days: [2, 3, 4, 5, 6], open: "11:00", close: "17:30" }
    },
    specials: {
      "2026-12-24": { open: "11:00", close: "16:00" },
      "2026-12-25": null,
      "2026-12-26": null,
      "2026-12-27": null,
      "2026-12-31": { open: "07:30", close: "18:00" },
      "2027-01-01": null
    },
    lines: [
      { label: "December: maandag t/m zaterdag", value: "11:00–17:30" },
      { label: "Januari: dinsdag t/m zaterdag", value: "11:00–17:30" },
      { label: "Maandag in januari", value: "gesloten" },
      { label: "Zondag", value: "gesloten" },
      { label: "24 december", value: "11:00–16:00" },
      { label: "25, 26 en 27 december", value: "gesloten" },
      { label: "31 december (oudejaarsdag)", value: "07:30–18:00" },
      { label: "1 januari", value: "gesloten" }
    ]
  };

  var CONTACT = {
    name: "Oliebollenkraam Woonboulevard Veenendaal",
    phoneDisplay: "06 42 23 77 65",
    phoneTel: "+31642237765",
    email: "info@oliebol.net",
    address: "Woonboulevard Veenendaal, Groeneveldselaan 41, 3902 HA Veenendaal, bij de Praxis",
    whatsapp: "https://wa.me/31642237765?text=" + encodeURIComponent("Hallo, ik heb een vraag over de oliebollenkraam in Veenendaal.")
  };

  var QUICK = [
    { id: "hours", label: "Openingstijden" },
    { id: "location", label: "Waar staan jullie?" },
    { id: "parking", label: "Parkeren" },
    { id: "lactose", label: "Melk / lactose" },
    { id: "allergens", label: "Allergenen" },
    { id: "bulk", label: "Grote bestelling" },
    { id: "prices", label: "Prijzen" },
    { id: "contact", label: "Contact" }
  ];

  function hoursText() {
    var out = "Openingstijden van " + CONTACT.name + ":\n";
    for (var i = 0; i < HOURS.lines.length; i++) {
      out += "• " + HOURS.lines[i].label + ": " + HOURS.lines[i].value + "\n";
    }
    out += "We zijn open tot en met " + HOURS.seasonEnd + ".";
    return out;
  }

  function fallbackText() {
    return "Dat weet ik niet zeker. App ons via WhatsApp of bel " + CONTACT.phoneDisplay + ", dan helpen we je verder.";
  }

  function amsterdamNow() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Amsterdam",
      year: "numeric", month: "2-digit", day: "2-digit",
      weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    var map = {};
    for (var i = 0; i < parts.length; i++) map[parts[i].type] = parts[i].value;
    var week = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      date: map.year + "-" + map.month + "-" + map.day,
      month: Number(map.month),
      day: week[map.weekday],
      minutes: Number(map.hour) * 60 + Number(map.minute)
    };
  }

  function toMinutes(hhmm) {
    var bits = String(hhmm).split(":");
    return Number(bits[0]) * 60 + Number(bits[1]);
  }

  function isOpenNow() {
    var now = amsterdamNow();
    if (now.date < HOURS.seasonStart || now.date > HOURS.seasonEndDate) return false;
    var slot = Object.prototype.hasOwnProperty.call(HOURS.specials, now.date)
      ? HOURS.specials[now.date]
      : (now.month === 12 ? HOURS.weekly.december : now.month === 1 ? HOURS.weekly.january : null);
    if (!slot) return false;
    if (slot.days && slot.days.indexOf(now.day) === -1) return false;
    return now.minutes >= toMinutes(slot.open) && now.minutes < toMinutes(slot.close);
  }

  var CHAT_ICON =
    '<svg class="ob-chat-fab-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path fill="currentColor" d="M4.2 3.5h15.6A2.7 2.7 0 0 1 22.5 6.2v8.1a2.7 2.7 0 0 1-2.7 2.7H10.1L5 21.2v-4.2H4.2A2.7 2.7 0 0 1 1.5 14.3V6.2A2.7 2.7 0 0 1 4.2 3.5zm2.1 5.1a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3zm5.7 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3zm5.7 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3z"/>' +
    "</svg>";

  var FAQ = {
    hours: { answer: hoursText },
    location: {
      answer: function () {
        return "Je vindt ons op " + CONTACT.address + ". Parkeren is gratis, bijna voor de kraam.";
      }
    },
    parking: {
      answer: function () {
        return "Ja, parkeren is gratis. Er is genoeg plek op de woonboulevard, bijna voor de kraam.";
      }
    },
    lactose: {
      answer: function () {
        return "In het beslag van de gewone oliebollen zit geen melk. Het deeg is van bloem, water, gist, suiker, zout en een beetje kaneel. Voor specials: vraag het even via WhatsApp of bel " + CONTACT.phoneDisplay + ".";
      }
    },
    allergens: {
      answer: function () {
        return "We bakken in arachideolie (pinda-olie), dus let op bij een pinda-allergie. In het beslag van de gewone oliebollen zit geen melk. Voor andere allergenen of specials: vraag het via WhatsApp of bel " + CONTACT.phoneDisplay + ".";
      }
    },
    bulk: {
      answer: function () {
        return "Grote aantallen kun je aanvragen via WhatsApp, telefonisch op " + CONTACT.phoneDisplay + " of per mail naar " + CONTACT.email + ". Neem ruim van tevoren contact op. Online bestellen kan niet; verder koop je gewoon bij de kraam. Op 31 december is vooraf bestellen niet mogelijk; dan neem je bij de kraam een nummertje en wacht je op je beurt.";
      }
    },
    prices: {
      answer: function () {
        return "Prijzen staan niet in deze chat. App ons via WhatsApp of bel " + CONTACT.phoneDisplay + " voor de actuele prijzen.";
      }
    },
    contact: {
      answer: function () {
        return "Je kunt ons appen via WhatsApp, bellen op " + CONTACT.phoneDisplay + " of mailen naar " + CONTACT.email + ".";
      }
    },
    menu: {
      answer: function () {
        return "In de oudjaarsweek verkopen we oliebollen met of zonder krenten, appelbeignets en berlinerbollen met gele room. Op zaterdag in januari bakken we weer extra specials.";
      }
    }
  };

  var RULES = [
    { id: "hours", words: ["openingstijd", "openingstijden", "hoe laat", "wanneer open", "zijn jullie open", "wanneer zijn jullie", "open tot", "dicht", "gesloten", "oudejaars", "oud en nieuw", "oudejaarsdag", "31 december", "1 januari", "nieuwjaar", "kerst", "24 december", "25 december", "26 december", "27 december", "tijden"] },
    { id: "location", words: ["waar staan", "waar zitten", "waar zijn jullie", "waar is de kraam", "locatie", "adres", "route", "vinden", "praxis", "woonboulevard", "groeneveld", "veenendaal"] },
    { id: "parking", words: ["parkeren", "parkeer", "parkeerplaats"] },
    { id: "lactose", words: ["lactose", "melk", "lactosevrij", "zuivel", "melkvrij"] },
    { id: "allergens", words: ["allergeen", "allergenen", "allergie", "pinda", "arachide", "noten", "pindaolie", "pinda-olie"] },
    { id: "bulk", words: ["grote bestelling", "grote aantallen", "groot aantal", "bestellen", "bestelling", "reserveren", "voor een feest", "school", "vereniging"] },
    { id: "prices", words: ["prijs", "prijzen", "kosten", "kost het", "hoeveel kost", "euro", "tarief"] },
    { id: "contact", words: ["contact", "telefoon", "bellen", "bel ", "mail", "e-mail", "email", "whatsapp", "appen", "app ons"] },
    { id: "menu", words: ["verkopen", "assortiment", "specials", "appelbeignet", "krenten", "wat hebben jullie"] }
  ];

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function matchFaq(text) {
    var q = normalize(text);
    if (!q) return null;
    var best = null;
    var bestScore = 0;
    for (var i = 0; i < RULES.length; i++) {
      var score = 0;
      var words = RULES[i].words;
      for (var j = 0; j < words.length; j++) {
        var w = normalize(words[j]);
        if (w && q.indexOf(w) !== -1) score += w.length > 4 ? 3 : 2;
      }
      if (RULES[i].id === "hours" && /\bopen(t|en)?\b/.test(q)) score += 2;
      if (score > bestScore) {
        bestScore = score;
        best = RULES[i].id;
      }
    }
    if (bestScore < 2) return null;
    return best;
  }

  function answerFor(id) {
    var item = FAQ[id];
    if (!item) return fallbackText();
    return typeof item.answer === "function" ? item.answer() : item.answer;
  }

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  ready(function () {
    if (document.getElementById("ob-chat")) return;

    var root = document.createElement("div");
    root.id = "ob-chat";
    root.className = "ob-chat";
    root.innerHTML =
      '<div class="ob-chat-panel" id="ob-chat-panel" hidden role="dialog" aria-modal="true" aria-labelledby="ob-chat-title">' +
        '<div class="ob-chat-head">' +
          '<img src="/favicon.svg" alt="" width="32" height="32">' +
          '<div><h2 id="ob-chat-title">Vraag het ons</h2><p>' + CONTACT.name + "</p></div>" +
          '<button type="button" class="ob-chat-close" aria-label="Chat sluiten">×</button>' +
        "</div>" +
        '<div class="ob-chat-actions">' +
          '<a class="ob-chat-wa" href="' + CONTACT.whatsapp + '" target="_blank" rel="noopener">App ons via WhatsApp</a>' +
          '<a class="ob-chat-tel" href="tel:' + CONTACT.phoneTel + '">Bel ' + CONTACT.phoneDisplay + "</a>" +
        "</div>" +
        '<div class="ob-chat-log" id="ob-chat-log" aria-live="polite"></div>' +
        '<div class="ob-chat-chips" id="ob-chat-chips"></div>' +
        '<form class="ob-chat-form" id="ob-chat-form">' +
          '<label class="ob-chat-sr" for="ob-chat-input">Typ je vraag</label>' +
          '<input class="ob-chat-input" id="ob-chat-input" name="vraag" type="text" maxlength="240" autocomplete="off" placeholder="Typ je vraag…">' +
          '<button class="ob-chat-send" type="submit">Stuur</button>' +
        "</form>" +
      "</div>" +
      '<button type="button" class="ob-chat-fab" id="ob-chat-fab" aria-expanded="false" aria-controls="ob-chat-panel" aria-label="Chat openen">' +
        CHAT_ICON +
        '<span class="ob-chat-fab-label"><span class="ob-chat-fab-full">Vragen? Chat met ons</span><span class="ob-chat-fab-short">Chat met ons</span></span>' +
        '<span class="ob-chat-fab-x" aria-hidden="true">×</span>' +
        '<span class="ob-chat-online" hidden></span>' +
      "</button>";

    document.body.appendChild(root);

    var panel = document.getElementById("ob-chat-panel");
    var fab = document.getElementById("ob-chat-fab");
    var closeBtn = root.querySelector(".ob-chat-close");
    var log = document.getElementById("ob-chat-log");
    var chips = document.getElementById("ob-chat-chips");
    var form = document.getElementById("ob-chat-form");
    var input = document.getElementById("ob-chat-input");
    var greeted = false;

    QUICK.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ob-chat-chip";
      btn.textContent = item.label;
      btn.addEventListener("click", function () {
        ask(item.label, item.id);
      });
      chips.appendChild(btn);
    });

    function addMsg(text, who) {
      var el = document.createElement("div");
      el.className = "ob-chat-msg " + who;
      el.textContent = text;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
    }

    function greet() {
      if (greeted) return;
      greeted = true;
      addMsg("Hoi! Ik ben de chat van " + CONTACT.name + ". Kies een vraag hieronder, of app ons via WhatsApp.", "bot");
    }

    function ask(text, forcedId) {
      var q = String(text || "").trim();
      if (!q && !forcedId) return;
      if (q) addMsg(q, "user");
      var id = forcedId || matchFaq(q);
      addMsg(id ? answerFor(id) : fallbackText(), "bot");
    }

    function openChat() {
      panel.hidden = false;
      root.classList.add("is-open");
      fab.setAttribute("aria-expanded", "true");
      fab.setAttribute("aria-label", "Chat sluiten");
      greet();
      input.focus();
    }

    function closeChat() {
      panel.hidden = true;
      root.classList.remove("is-open");
      fab.setAttribute("aria-expanded", "false");
      fab.setAttribute("aria-label", "Chat openen");
      fab.focus();
    }

    if (isOpenNow()) {
      var online = fab.querySelector(".ob-chat-online");
      if (online) online.hidden = false;
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fab.classList.add("pulse");
      fab.addEventListener("animationend", function () {
        fab.classList.remove("pulse");
      });
    }

    fab.addEventListener("click", function () {
      if (panel.hidden) openChat();
      else closeChat();
    });
    closeBtn.addEventListener("click", closeChat);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value;
      input.value = "";
      ask(q);
    });
    document.addEventListener("keydown", function (e) {
      if (panel.hidden) return;
      if (e.key === "Escape") {
        closeChat();
        return;
      }
      if (e.key !== "Tab") return;
      var nodes = panel.querySelectorAll("a[href], button, input");
      if (!nodes.length) return;
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  });

  window.OliebolChat = { matchFaq: matchFaq, answerFor: answerFor, hoursText: hoursText, isOpenNow: isOpenNow };
})();
