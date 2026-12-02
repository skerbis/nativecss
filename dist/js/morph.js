/**
 * ncss - Morphing ohne Scroll-Strecke (components/morph.css, Modifier --auto): das Medium
 * macht von allein Platz, sobald die Bühne fast ganz im Bild ist - einmal, zeitgesteuert.
 *
 *   <section class="ncss-morph ncss-morph--auto" aria-label="...">
 *     <div class="ncss-morph-stage">
 *       <div class="ncss-morph-media"><img src="..." alt="..."></div>
 *       <div class="ncss-morph-content">...</div>
 *     </div>
 *   </section>
 *
 * Ablauf: data-ncss-morph="ready" am Container hält den Startzustand (Medium in voller
 * Breite), "done" startet den Übergang zum Endzustand. Event "ncss-morph" (bubbelt) beim
 * Start. Schwelle: Anteil der Bühne, der im sichtbaren Bereich stehen muss - Default 1 =
 * das Medium ist komplett zu sehen, bevor es sich bewegt. Der sichtbare Bereich beginnt
 * unter einer klebenden Kopfleiste (--ncss-morph-top am Container). Je Container über
 * data-ncss-morph-threshold (0-1) änderbar.
 * Unter prefers-reduced-motion, <html data-motion="reduce"> oder ohne IntersectionObserver
 * tut das Script nichts - das CSS zeigt den Endzustand (Medium und Text nebeneinander).
 * Ohne Script ebenso.
 *
 * Benötigt: components/morph.css. Einbindung: <script src="ncss/js/morph.js" defer></script>
 */
(function () {
  "use strict";
  function ncssReducedMotion() {
    var choice = document.documentElement.getAttribute("data-motion");
    if (choice === "reduce") return true;
    if (choice === "full") return false;
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  if (typeof IntersectionObserver === "undefined" || ncssReducedMotion()) return;

  var waiting = [];
  var ticking = false;

  // Höhe einer klebenden Kopfleiste (--ncss-morph-top, beliebige CSS-Länge) in Pixeln
  function topOffset(el) {
    var probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;inline-size:0;block-size:var(--ncss-morph-top, 0px)";
    el.appendChild(probe);
    var h = probe.getBoundingClientRect().height;
    probe.remove();
    return h || 0;
  }

  function start(item) {
    item.el.setAttribute("data-ncss-morph", "done");
    item.el.dispatchEvent(new CustomEvent("ncss-morph", { bubbles: true }));
    waiting = waiting.filter(function (w) { return w !== item; });
  }

  // Sichtbarer Anteil der Bühne zwischen Kopfleiste und unterem Fensterrand (1 px Toleranz)
  function check() {
    ticking = false;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    waiting.slice().forEach(function (item) {
      if (!item.near) return;
      item.top = topOffset(item.el);   // jedes Mal: Kopfleisten setzen ihre Höhe oft erst nach dem Laden
      var r = item.stage.getBoundingClientRect();
      if (r.height <= 0) return;
      var top = Math.max(r.top, item.top - 1), bottom = Math.min(r.bottom, vh + 1);
      var share = Math.max(0, bottom - top) / r.height;
      // Bühne höher als der sichtbare Bereich: voll sichtbar nie erreichbar - dann genügt es, ihn zu füllen
      var room = (vh - item.top) / r.height;
      if (share >= Math.min(item.t, room) - 0.001) start(item);
    });
    if (!waiting.length) window.removeEventListener("scroll", onScroll);
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(check); }
  }

  function init(root) {
    (root || document).querySelectorAll(".ncss-morph--auto:not([data-ncss-morph])").forEach(function (el) {
      var stage = el.querySelector(".ncss-morph-stage");
      if (!stage) return;
      var t = parseFloat(el.getAttribute("data-ncss-morph-threshold"));
      if (!(t > 0 && t <= 1)) t = 1;
      el.setAttribute("data-ncss-morph", "ready");
      var item = { el: el, stage: stage, t: t, top: 0, near: false };
      waiting.push(item);
      // grob: nur Bühnen in der Nähe genau prüfen
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { item.near = e.isIntersecting; });
        onScroll();
      }).observe(stage);
    });
    if (waiting.length) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); });
  else init();
  // Nachgeladene Inhalte (z. B. Seitenwechsel ohne Neuladen): ncss.morph.init(container)
  window.ncss = window.ncss || {};
  window.ncss.morph = { init: init };
})();
