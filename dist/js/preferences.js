/**
 * ncss - <ncss-preferences>: Darstellungs-Einstellungen für Besucher (siehe
 * components/preferences.css für Markup). Light-DOM-Custom-Element.
 *
 * KEIN "Barrierefreiheits-Overlay": macht keine Seite barrierefrei und repariert nichts.
 * Es lässt Besucher eine bereits barrierefreie Seite an persönliche Bedürfnisse anpassen.
 * Betriebssystem-/Browser-Einstellungen sind der Default ("System") und werden nie
 * stillschweigend überschrieben - jede Abweichung ist eine ausdrückliche Wahl.
 *
 * Schreibt dieselben <html>-Attribute wie js/preferences-early.js (Wirkung in colors.css
 * und reset.css, keine Komponente muss davon wissen) und speichert in localStorage:
 * "ncss-theme" (gemeinsam mit js/theme-toggle.js - EIN Mechanismus) und "ncss-prefs" (JSON).
 *
 * Attribute am Element:
 *   inline                     Bedienfeld direkt anzeigen statt Button + Popover
 *   settings="theme contrast motion text font spacing links focus"   Auswahl/Reihenfolge
 *                              ("font" nur mit components/preferences-fonts.css)
 *   profiles="none"            ohne Profile: alle Einstellungen untereinander (Darstellung bis 1.7)
 *   tone="formal|informal"     Anrede der Profil-Texte im Deutschen (Default neutral, ohne du/Sie)
 *   data-label-<schlüssel>="…"  jeden Text überschreiben (Schlüssel siehe TEXTS unten,
 *                              camelCase als kebab-case: motionHint -> data-label-motion-hint)
 * Event (am document): ncss-preferences-change, detail { key, value, prefs }
 *
 * Profile (Default): "Wie mein Gerät", "Besser sehen", "Leichter lesen", "Ruhige Seite",
 * "Mit Tastatur" - eine Radiogruppe, ein Profil setzt mehrere Einstellungen (nur die unter
 * settings angebotenen). Unter "Selbst einstellen" (<details>) stehen die Einzelwerte in drei
 * Gruppen (Farbe, Text, Bedienung); weicht ein Wert vom Profil ab, heißt es "angepasst".
 * Gespeichert wird der Profilname als "profile" in "ncss-prefs".
 *
 * Bedienung: native Radiogruppen (fieldset/legend, Pfeiltasten) und Checkboxen (Leertaste),
 * Änderungen wirken sofort (Live-Vorschau) und werden höflich angesagt (role="status").
 * Popover: Esc/Klick daneben schließt, Fokus geht beim Öffnen auf das erste Feld und beim
 * Schließen zurück auf den Button. Ohne Anchor Positioning rechnet das Script die Position.
 *
 * Abhängigkeiten: keine anderen ncss-Scripts. Ohne customElements wird nichts registriert -
 * das Element bleibt verborgen (CSS :not(:defined)), es gelten die Systemeinstellungen.
 */
(function () {
  "use strict";

  if (!window.customElements || customElements.get("ncss-preferences")) {
    return;
  }

  var root = document.documentElement;
  var THEME_KEY = "ncss-theme";
  var PREFS_KEY = "ncss-prefs";
  var ALL = ["theme", "contrast", "motion", "text", "font", "spacing", "links", "focus"];
  var TEXTS = {
    de: {
      button: "Darstellung", title: "Darstellung anpassen",
      intro: "Die Darstellung lässt sich hier anpassen. Ohne Änderung gelten die Einstellungen des Geräts.",
      system: "System",
      theme: "Farbschema", light: "Hell", dark: "Dunkel",
      contrast: "Kontrast", normal: "Normal", more: "Erhöht",
      motion: "Bewegung", reduce: "Reduziert", full: "Voll",
      motionHint: "Das Gerät wünscht reduzierte Bewegung - „Voll“ hebt das nur für diese Website auf.",
      text: "Schriftgröße",
      font: "Schrift", fontDefault: "Standard", hyperlegible: "Atkinson Hyperlegible", lexend: "Lexend", opendyslexic: "OpenDyslexic",
      spacing: "Größere Text- und Zeilenabstände", links: "Links immer unterstreichen", focus: "Fokus-Rahmen verstärken",
      reset: "Zurücksetzen", resetDone: "Alle Einstellungen zurückgesetzt, es gelten die Einstellungen des Geräts.",
      on: "an", off: "aus", close: "Schließen",
      profilesTitle: "Was hilft beim Lesen?",
      profilesIntro: "Ein Profil wählen – alles bleibt jederzeit änderbar. Ohne Wahl gelten die Einstellungen des Geräts.",
      profile: "Profil", profileDevice: "Wie mein Gerät", profileSee: "Besser sehen", profileRead: "Leichter lesen",
      profileCalm: "Ruhige Seite", profileKeyboard: "Mit Tastatur",
      profileDeviceInfo: "Farbe, Kontrast und Bewegung vom System",
      adjusted: "angepasst", custom: "Selbst einstellen", changeProfile: "Profil wechseln",
      groupColor: "Farbe", groupText: "Text", groupControl: "Bedienung",
      textShort: "Größe", themeShort: "Schema", resetAll: "Alles zurücksetzen",
      infoContrast: "Kontrast erhöht", infoMotion: "Bewegung reduziert", infoSpacing: "größere Abstände",
      infoLinks: "Links unterstrichen", infoFocus: "Fokus-Rahmen verstärkt"
    },
    en: {
      button: "Display", title: "Adjust display",
      intro: "Adapt the display to your needs. As long as you change nothing, your device settings apply.",
      system: "System",
      theme: "Colour scheme", light: "Light", dark: "Dark",
      contrast: "Contrast", normal: "Normal", more: "Increased",
      motion: "Motion", reduce: "Reduced", full: "Full",
      motionHint: "Your device asks for reduced motion - “Full” overrides that for this website only.",
      text: "Text size",
      font: "Font", fontDefault: "Default", hyperlegible: "Atkinson Hyperlegible", lexend: "Lexend", opendyslexic: "OpenDyslexic",
      spacing: "Larger text and line spacing", links: "Always underline links", focus: "Stronger focus outline",
      reset: "Reset", resetDone: "All settings reset, your device settings apply.",
      on: "on", off: "off", close: "Close",
      profilesTitle: "What helps you read?",
      profilesIntro: "Pick a profile – you can change everything at any time. Without a choice, your device settings apply.",
      profile: "Profile", profileDevice: "Like my device", profileSee: "See better", profileRead: "Read more easily",
      profileCalm: "Calm page", profileKeyboard: "Using a keyboard",
      profileDeviceInfo: "Colour, contrast and motion from the system",
      adjusted: "adjusted", custom: "Adjust yourself", changeProfile: "Change profile",
      groupColor: "Colour", groupText: "Text", groupControl: "Controls",
      textShort: "Size", themeShort: "Scheme", resetAll: "Reset everything",
      infoContrast: "increased contrast", infoMotion: "reduced motion", infoSpacing: "larger spacing",
      infoLinks: "underlined links", infoFocus: "stronger focus outline"
    }
  };
  // Anrede im Deutschen (tone="formal" / "informal"); neutral ist der Default oben.
  var TONES = {
    formal: { profilesTitle: "Wie lesen Sie am besten?", profilesIntro: "Wählen Sie, was Ihnen hilft. Sie können alles jederzeit ändern." },
    informal: { profilesTitle: "Wie liest du am besten?", profilesIntro: "Wähl, was dir hilft. Du kannst alles jederzeit ändern." }
  };
  // Profile: Schlüssel -> Einstellungen (nur die unter settings angebotenen werden gesetzt).
  var PROFILES = {
    device: {},
    see: { contrast: "more", text: "115", links: true },
    read: { font: "hyperlegible", spacing: true },
    calm: { motion: "reduce" },
    keyboard: { focus: true, links: true }
  };
  var PROFILE_ICONS = {
    device: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    see: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    read: '<path d="M4 19 9 5l5 14M6 14h6M15 19v-5.5a2.5 2.5 0 0 1 5 0V19M20 16h-3"/>',
    calm: '<path d="M3 9c3-2 6 2 9 0s6-2 9 0M3 15c3-2 6 2 9 0s6-2 9 0"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'
  };
  // Gruppen unter "Selbst einstellen"
  var SECTIONS = [["groupColor", ["theme", "contrast"]], ["groupText", ["text", "font", "spacing"]], ["groupControl", ["motion", "links", "focus"]]];
  // Radiogruppen: Schlüssel -> Optionen ("" = System/Standard)
  var GROUPS = {
    theme: ["", "light", "dark"],
    contrast: ["", "normal", "more"],
    motion: ["", "reduce", "full"],
    text: ["", "115", "130"],
    font: ["", "hyperlegible", "lexend", "opendyslexic"]
  };
  var SWITCHES = ["spacing", "links", "focus"];
  var anchorSupport = window.CSS && CSS.supports("anchor-name: --a") && CSS.supports("position-area: bottom");
  var popoverSupport = HTMLElement.prototype.hasOwnProperty("popover");
  var counter = 0;

  function read() {
    var prefs = {};
    try {
      prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {};
      var theme = localStorage.getItem(THEME_KEY);
      prefs.theme = theme === "light" || theme === "dark" ? theme : "";
    } catch (e) {
      prefs = { theme: root.getAttribute("data-theme") || "" };
    }
    return prefs;
  }
  function write(prefs) {
    try {
      if (prefs.theme) {
        localStorage.setItem(THEME_KEY, prefs.theme);
      } else {
        localStorage.removeItem(THEME_KEY);
      }
      var rest = {};
      ["contrast", "motion", "text", "font", "spacing", "links", "focus", "profile"].forEach(function (k) {
        if (prefs[k]) rest[k] = prefs[k];
      });
      if (Object.keys(rest).length) {
        localStorage.setItem(PREFS_KEY, JSON.stringify(rest));
      } else {
        localStorage.removeItem(PREFS_KEY);
      }
    } catch (e) {
      // Speichern gesperrt: Einstellung gilt trotzdem bis zum Neuladen.
    }
  }
  function attr(name, value) {
    if (value === null || value === "" || value === false || value === undefined) {
      root.removeAttribute(name);
    } else {
      root.setAttribute(name, value === true ? "" : value);
    }
  }
  // Wendet ALLE Einstellungen an - dieselbe Zuordnung wie js/preferences-early.js.
  function apply(prefs) {
    attr("data-theme", prefs.theme || null);
    attr("data-contrast", prefs.contrast || null);
    attr("data-motion", prefs.motion || null);
    attr("data-text-scale", prefs.text || null);
    attr("data-ncss-font", prefs.font || null);
    attr("data-text-spacing", prefs.spacing ? true : null);
    attr("data-links", prefs.links ? "underline" : null);
    attr("data-focus", prefs.focus ? "strong" : null);
    var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme-resolved", prefs.theme || (dark ? "dark" : "light"));
  }

  // Die Schriftwahl hat nur Sinn, wenn components/preferences-fonts.css eingebunden ist
  // (deklariert die @font-face-Regeln) - sonst wird die Gruppe gar nicht angeboten.
  function fontsAvailable() {
    if (!document.fonts || typeof document.fonts.forEach !== "function") return false;
    var found = false;
    document.fonts.forEach(function (face) {
      if (/Lexend|Atkinson Hyperlegible Next|OpenDyslexic/.test(face.family)) found = true;
    });
    return found;
  }

  customElements.define(
    "ncss-preferences",
    class extends HTMLElement {
      connectedCallback() {
        if (this._ready) {
          document.addEventListener("ncss-preferences-change", this._onChange);
          window.addEventListener("storage", this._onStorage);
          return;
        }
        this._ready = true;
        var self = this;
        var n = ++counter;
        // Sprache des nächsten lang-Attributs; andere als de/en bekommen Englisch (Texte per data-label-… übersetzbar).
        var code = ((this.closest("[lang]") || root).getAttribute("lang") || "de").slice(0, 2).toLowerCase();
        var lang = TEXTS[code] ? code : "en";
        var tone = TONES[this.getAttribute("tone")];
        var t = function (key) {
          return self.getAttribute("data-label-" + key.replace(/[A-Z]/g, function (m) { return "-" + m.toLowerCase(); })) ||
            (lang === "de" && tone && tone[key]) || TEXTS[lang][key];
        };
        var wanted = (this.getAttribute("settings") || ALL.join(" ")).split(/\s+/).filter(function (k) {
          return ALL.indexOf(k) > -1;
        });
        var withProfiles = this.getAttribute("profiles") !== "none";
        var inline = this.hasAttribute("inline") || !popoverSupport;
        var id = "ncss-prefs-" + n;
        this._wanted = wanted;
        this._t = t;

        var panel = document.createElement(inline ? "section" : "div");
        panel.className = "ncss-preferences-panel";
        panel.id = id + "-panel";
        panel.setAttribute("aria-labelledby", id + "-title");
        if (!inline) {
          panel.setAttribute("popover", "auto");
          panel.setAttribute("role", "dialog");
        }
        var setting = function (key) {
          var out = "";
          if (GROUPS[key]) {
            out += '<fieldset class="ncss-preferences-group" data-key="' + key + '"><legend>' + t(withProfiles && (key === "text" || key === "theme") ? key + "Short" : key) + "</legend>" +
              '<div class="ncss-preferences-options">';
            GROUPS[key].forEach(function (value) {
              var label = value === "" ? (key === "text" ? "100 %" : key === "font" ? t("fontDefault") : t("system")) :
                key === "text" ? value + " %" : t(value);
              // Schriftnamen in ihrer eigenen Schrift als Vorschau (components/preferences-fonts.css).
              var preview = key === "font" && value ? ' data-font-preview="' + value + '"' : "";
              out += '<label><input type="radio" name="' + id + "-" + key + '" value="' + value + '"><span' + preview + ">" + label + "</span></label>";
            });
            out += "</div>";
            if (key === "motion") {
              out += '<p class="ncss-preferences-hint" data-motion-hint hidden>' + t("motionHint") + "</p>";
            }
            out += "</fieldset>";
          } else {
            out += '<label class="ncss-preferences-switch"><input type="checkbox" role="switch" data-key="' + key + '"><span>' + t(key) + "</span></label>";
          }
          return out;
        };
        var html = '<h2 class="ncss-preferences-title" id="' + id + '-title">' + t(withProfiles ? "profilesTitle" : "title") + "</h2>" +
          '<p class="ncss-preferences-intro">' + t(withProfiles ? "profilesIntro" : "intro") + "</p>";
        if (withProfiles) {
          html += '<fieldset class="ncss-preferences-profiles" data-profiles><legend class="ncss-preferences-status">' + t("profile") + "</legend>";
          Object.keys(PROFILES).forEach(function (key) {
            var info = key === "device" ? t("profileDeviceInfo") : self._info(PROFILES[key]);
            if (key !== "device" && info === "") return;   // nichts davon angeboten
            var name = "profile" + key.charAt(0).toUpperCase() + key.slice(1);
            html += '<label class="ncss-preferences-profile" data-profile="' + key + '"><input type="radio" name="' + id + '-profile" value="' + key + '">' +
              '<span class="ncss-preferences-profile-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + PROFILE_ICONS[key] + "</svg></span>" +
              '<span class="ncss-preferences-profile-text"><strong>' + t(name) + ' <span class="ncss-preferences-adjusted" hidden>' + t("adjusted") + "</span></strong>" +
              '<small data-profile-info>' + info + "</small></span></label>";
          });
          html += "</fieldset>";
          html += '<button type="button" class="ncss-preferences-change" hidden>' + t("changeProfile") + "</button>";
          html += '<details class="ncss-preferences-custom"><summary>' + t("custom") + "</summary>";
          SECTIONS.forEach(function (section) {
            var keys = section[1].filter(function (k) { return wanted.indexOf(k) > -1; });
            if (!keys.length) return;
            html += '<div class="ncss-preferences-section"><h3>' + t(section[0]) + "</h3>" + keys.map(setting).join("") + "</div>";
          });
          html += "</details>";
        } else {
          wanted.forEach(function (key) { html += setting(key); });
        }
        html += '<div class="ncss-preferences-actions"><button type="button" class="ncss-preferences-reset">' + t(withProfiles ? "resetAll" : "reset") + "</button>" +
          (inline ? "" : '<button type="button" class="ncss-preferences-close" popovertarget="' + panel.id + '" popovertargetaction="hide">' + t("close") + "</button>") +
          '</div><p class="ncss-preferences-status" role="status"></p>';
        panel.innerHTML = html;

        if (!inline) {
          var button = document.createElement("button");
          button.type = "button";
          button.className = "ncss-preferences-toggle";
          button.setAttribute("popovertarget", panel.id);
          button.innerHTML = '<span class="ncss-preferences-icon" aria-hidden="true"></span><span>' + t("button") + "</span>";
          this.appendChild(button);
          this._button = button;
          if (anchorSupport) {
            button.style.setProperty("anchor-name", "--" + id);
            panel.style.setProperty("position-anchor", "--" + id);
          }
          panel.addEventListener("toggle", function (event) {
            button.setAttribute("aria-expanded", event.newState === "open" ? "true" : "false");
            if (event.newState === "open") {
              self._place();
              var first = panel.querySelector("input:checked, input");
              if (first) first.focus();
            }
          });
          button.setAttribute("aria-expanded", "false");
        }
        this.appendChild(panel);
        this._panel = panel;
        this._status = panel.querySelector(".ncss-preferences-status");
        this._t = t;

        panel.addEventListener("change", function (event) {
          var input = event.target;
          var prefs, value, key;
          if (input.closest("[data-profiles]")) {
            // Profil: setzt seine Einstellungen (nur angebotene), alles andere auf System.
            key = "profile";
            value = input.value;
            prefs = self._profilePrefs(value);
            self._commit(prefs, key, value);
          } else {
            var group = input.closest("[data-key]");
            key = input.getAttribute("data-key") || (group && group.getAttribute("data-key"));
            if (!key) return;
            prefs = read();
            value = input.type === "checkbox" ? input.checked : input.value;
            prefs[key] = value;
            // Einzelwert: das Profil bleibt gewählt und gilt dann als "angepasst".
            if (withProfiles && !prefs.profile) prefs.profile = "device";
            self._commit(prefs, key, value);
          }
          // Schriftgröße/Abstände/Schrift lassen die Seite neu umbrechen - der Button (und
          // damit das an ihm verankerte Popover) wandert dabei oft aus dem Bild. Zurückholen,
          // damit Bedienfeld und Fokus sichtbar bleiben.
          // Mehrfach nachfassen: Bereiche mit content-visibility:auto, Bilder und Webfonts
          // messen sich erst in den folgenden Frames neu.
          if (self._button && self._panel.matches(":popover-open")) {
            [0, 150, 400, 800].forEach(function (ms) {
              window.setTimeout(function () {
                if (!self._panel.matches(":popover-open")) return;
                self._button.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
                self._place();
              }, ms);
            });
          }
          var name = key === "profile" ? t("profile") + ": " + input.parentNode.querySelector("strong").firstChild.textContent.trim() :
            input.type === "checkbox" ? t(key) + ": " + (value ? t("on") : t("off")) :
            t(key) + ": " + input.nextElementSibling.textContent;
          self._announce(name);
        });
        var custom = panel.querySelector(".ncss-preferences-custom");
        var change = panel.querySelector(".ncss-preferences-change");
        if (custom) {
          // Geöffnet schrumpfen die Profile auf das gewählte - "Profil wechseln" klappt wieder zu.
          custom.addEventListener("toggle", function () {
            panel.toggleAttribute("data-custom-open", custom.open);
            change.hidden = !custom.open;
            self._place();
          });
          change.addEventListener("click", function () {
            custom.open = false;
            var checked = panel.querySelector("[data-profiles] input:checked") || panel.querySelector("[data-profiles] input");
            if (checked) checked.focus();
          });
        }
        panel.querySelector(".ncss-preferences-reset").addEventListener("click", function () {
          self._commit({}, "reset", null);
          self._announce(t("resetDone"));
        });

        this._onChange = function () { self._sync(); };
        this._onStorage = function (event) {
          if (event.key === THEME_KEY || event.key === PREFS_KEY) {
            apply(read());
            self._sync();
          }
        };
        document.addEventListener("ncss-preferences-change", this._onChange);
        window.addEventListener("storage", this._onStorage);
        this._sync();
        // Schriftgruppe nur zeigen, wenn preferences-fonts.css geladen ist - per @import
        // eingebundene Stylesheets sind beim Start evtl. noch nicht da, daher beim
        // load-Event erneut prüfen.
        var fontGroup = panel.querySelector('[data-key="font"]');
        if (fontGroup) {
          var check = function () { fontGroup.hidden = !fontsAvailable(); };
          check();
          if (document.readyState !== "complete") {
            window.addEventListener("load", check, { once: true });
          }
        }
      }

      disconnectedCallback() {
        document.removeEventListener("ncss-preferences-change", this._onChange);
        window.removeEventListener("storage", this._onStorage);
      }

      _commit(prefs, key, value) {
        write(prefs);
        apply(prefs);
        document.dispatchEvent(new CustomEvent("ncss-preferences-change", {
          detail: { key: key, value: value, prefs: read() }
        }));
      }

      _announce(text) {
        var status = this._status;
        status.textContent = "";
        window.setTimeout(function () { status.textContent = text; }, 60);
      }

      // Einstellungen eines Profils - nur die angebotenen, Schrift nur mit preferences-fonts.css.
      _profilePrefs(name) {
        var wanted = this._wanted;
        var values = PROFILES[name] || {};
        var prefs = name && name !== "device" ? { profile: name } : {};
        Object.keys(values).forEach(function (k) {
          if (wanted.indexOf(k) > -1 && (k !== "font" || fontsAvailable())) prefs[k] = values[k];
        });
        if (name === "device") prefs.profile = "device";
        return prefs;
      }

      // Kurzbeschreibung eines Profils aus seinen (angebotenen) Werten, z.B. "Kontrast erhöht · 115 %".
      _info(values) {
        var t = this._t;
        var wanted = this._wanted;
        var parts = [];
        ["contrast", "text", "font", "spacing", "motion", "links", "focus"].forEach(function (k) {
          if (!(k in values) || wanted.indexOf(k) < 0) return;
          parts.push(k === "text" ? values[k] + " %" : k === "font" ? t(values[k]) :
            t("info" + k.charAt(0).toUpperCase() + k.slice(1)));
        });
        return parts.join(" · ");
      }

      // Einstellungen, in denen sich zwei Stände unterscheiden (ohne den Profilnamen).
      _diff(a, b) {
        var out = {};
        ALL.forEach(function (k) {
          if (String(a[k] || "") !== String(b[k] || "")) out[k] = b[k];
        });
        return out;
      }

      _isEmpty(prefs) {
        return ALL.every(function (k) { return !prefs[k]; });
      }

      // Steuerelemente auf den gespeicherten Stand bringen (auch nach Änderung in einer
      // zweiten Instanz oder einem anderen Tab).
      _sync() {
        var prefs = read();
        var panel = this._panel;
        Object.keys(GROUPS).forEach(function (key) {
          var current = String(prefs[key] || "");
          Array.prototype.forEach.call(panel.querySelectorAll('[data-key="' + key + '"] input'), function (input) {
            input.checked = input.value === current;
          });
        });
        SWITCHES.forEach(function (key) {
          var input = panel.querySelector('input[data-key="' + key + '"]');
          if (input) input.checked = !!prefs[key];
        });
        var profiles = panel.querySelector("[data-profiles]");
        if (profiles) {
          var active = prefs.profile && PROFILES[prefs.profile] ? prefs.profile : (this._isEmpty(prefs) ? "device" : "");
          var adjusted = !!active && Object.keys(this._diff(this._profilePrefs(active), prefs)).length > 0;
          Array.prototype.forEach.call(profiles.querySelectorAll("input"), function (input) {
            input.checked = input.value === active;
            input.parentNode.querySelector(".ncss-preferences-adjusted").hidden = !(input.checked && adjusted);
          });
          // Ohne Profil, aber mit eigenen Werten: gleich die Einzelwerte zeigen.
          var custom = panel.querySelector(".ncss-preferences-custom");
          if (!active && custom && !custom.open) custom.open = true;
        }
        var hint = panel.querySelector("[data-motion-hint]");
        if (hint) {
          hint.hidden = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        }
      }

      // Ohne Anchor Positioning: unter den Button, rechtsbündig, im Viewport gehalten.
      _place() {
        if (anchorSupport || !this._button) return;
        var panel = this._panel;
        panel.setAttribute("data-ncss-preferences-fallback", "");
        var gap = 8;
        var b = this._button.getBoundingClientRect();
        var p = panel.getBoundingClientRect();
        var vw = document.documentElement.clientWidth;
        var vh = window.innerHeight;
        var left = Math.max(gap, Math.min(b.right - p.width, vw - p.width - gap));
        var top = b.bottom + gap;
        if (top + p.height > vh - gap) {
          top = Math.max(gap, vh - p.height - gap);
        }
        panel.style.left = Math.round(left) + "px";
        panel.style.top = Math.round(top) + "px";
        panel.style.maxHeight = Math.round(vh - top - gap) + "px";
      }
    }
  );
})();
