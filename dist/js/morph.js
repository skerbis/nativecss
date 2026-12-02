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
 * Start. Schwelle: Anteil der sichtbaren Bühne, Default 0.85, je Container über
 * data-ncss-morph-threshold (0-1).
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

  function start(el) {
    if (el.getAttribute("data-ncss-morph") !== "ready") return;
    el.setAttribute("data-ncss-morph", "done");
    el.dispatchEvent(new CustomEvent("ncss-morph", { bubbles: true }));
  }

  function init(root) {
    (root || document).querySelectorAll(".ncss-morph--auto:not([data-ncss-morph])").forEach(function (el) {
      var stage = el.querySelector(".ncss-morph-stage");
      if (!stage) return;
      var t = parseFloat(el.getAttribute("data-ncss-morph-threshold"));
      if (!(t > 0 && t <= 1)) t = 0.85;
      el.setAttribute("data-ncss-morph", "ready");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          // Bühne höher als das Fenster (sehr niedrige Fenster): voll im Bild ist dann
          // nie erreichbar - es reicht, wenn sie das Fenster zum größten Teil füllt.
          var vh = e.rootBounds ? e.rootBounds.height : window.innerHeight;
          var fills = e.intersectionRect.height >= Math.min(e.boundingClientRect.height * t, vh * 0.9);
          if (e.isIntersecting && (e.intersectionRatio >= t || fills)) {
            start(el);
            io.disconnect();
          }
        });
      }, { threshold: [0, 0.25, 0.5, 0.75, t, 1] });
      io.observe(stage);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); });
  else init();
  // Nachgeladene Inhalte (z. B. Seitenwechsel ohne Neuladen): ncss.morph.init(container)
  window.ncss = window.ncss || {};
  window.ncss.morph = { init: init };
})();
