/**
 * ncss - Aufklapp-Panels: Tipp/Klick in Safari (optional, zu components/expand-panels.css).
 * Die Panels klappen per :hover und :focus-within auf. Safari (macOS und iOS) gibt einem
 * angeklickten oder angetippten <button> aber keinen Fokus - auf iPhone/iPad ließ sich ein
 * Panel deshalb gar nicht öffnen (dort gibt es auch kein :hover). Dieses Script fokussiert
 * das Panel beim Klick selbst, danach greift das CSS wie in den anderen Browsern. Hat der
 * Browser schon fokussiert (Chrome, Firefox), tut es nichts. Einmal pro Seite einbinden,
 * gilt für alle .ncss-expand-panel, auch nachgeladene (Event-Delegation).
 */
(function () {
  "use strict";

  var FOCUSABLE = "a[href], button, [tabindex]:not([tabindex='-1'])";

  document.addEventListener("click", function (event) {
    var panel = event.target.closest(".ncss-expand-panel");
    if (!panel || panel.contains(document.activeElement)) {
      return;
    }
    var el = panel.matches(FOCUSABLE) ? panel : panel.querySelector(FOCUSABLE);
    if (el) {
      el.focus({ preventScroll: true });
    }
  });
})();
