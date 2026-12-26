/* Vorher/Nachher (Muster): ziehen, tippen oder Pfeiltasten. Beim ersten Hinsehen rollt die
   Scheibe einmal von „vorher" in die Mitte, dann sieht man, dass sie sich bewegen lässt. */
(function () {
  'use strict';
  var s = document.getElementById('stimmen');
  if (!s) return;
  var bild = s.querySelector('[data-st-bild]'), griff = s.querySelector('[data-st-griff]'), regler = bild.querySelector('input'), ansage = s.querySelector('[data-st-ansage]');
  var start = null, zieht = false, gezogen = false, jetzt = 50;
  function setze(x) {
    jetzt = x = Math.max(0, Math.min(100, x));
    s.style.setProperty('--vx', x.toFixed(2));
    regler.value = x;
    regler.setAttribute('aria-valuetext', 'Vorher ' + Math.round(x) + ' Prozent, Nachher ' + Math.round(100 - x) + ' Prozent');
  }
  // eine Scheibe rollt: Weg geteilt durch Umfang
  function rolle() { s.style.setProperty('--rolle', (bild.offsetWidth * 3.6 / (Math.PI * griff.offsetWidth)).toFixed(3)); }
  function ort(e) { var r = bild.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
  function los() { zieht = true; s.removeAttribute('data-rollt'); s.setAttribute('data-zieht', ''); }
  function ende() { start = null; if (zieht) { zieht = false; s.removeAttribute('data-zieht'); } }
  bild.addEventListener('pointerdown', function (e) {
    // zweiter Finger: Da will jemand vergrößern, also zurück auf den alten Stand
    if (!e.isPrimary) { if (start) { var alt = start.stand; ende(); gezogen = true; setze(alt); } return; }
    if (e.button) return;
    var marke = e.target.closest('[data-st-marke]');
    start = { x: e.clientX, vx: parseFloat(getComputedStyle(s).getPropertyValue('--vx')) || 50, stand: jetzt, id: e.pointerId };
    gezogen = false; bild.marke = marke ? marke.getAttribute('data-st-marke') : '';
  });
  bild.addEventListener('pointermove', function (e) {
    if (!start || e.pointerId !== start.id) return;
    // erst ab ein paar Pixeln quer ist es Ziehen, sonst will jemand nur scrollen
    if (!zieht) {
      if (Math.abs(e.clientX - start.x) < 5) return;
      los(); gezogen = true;
      try { bild.setPointerCapture(e.pointerId); } catch (f) { /* Zeiger schon weg */ }
    }
    setze(start.vx + (e.clientX - start.x) / bild.offsetWidth * 100);
  });
  window.addEventListener('pointerup', ende);
  window.addEventListener('pointercancel', ende);
  // Tippen erst beim „click": Hält jemand nur die rollende Seite an, kommt keiner.
  // Ein Schild zeigt, was darauf steht; sonst springt die Linie dorthin, wo getippt wurde.
  bild.addEventListener('click', function (e) {
    if (gezogen || !e.detail) { gezogen = false; return; }
    s.removeAttribute('data-rollt');
    setze(bild.marke === 'v' ? 92 : bild.marke === 'n' ? 8 : ort(e));
  });
  regler.addEventListener('input', function () { s.removeAttribute('data-rollt'); setze(Number(regler.value)); });
  function wer() { var r = s.querySelector('[data-st-wahl] input:checked'); s.setAttribute('data-wer', r ? r.value : 0); }
  s.querySelector('[data-st-wahl]').addEventListener('change', function () {
    wer(); ansage.textContent = s.querySelector('blockquote[data-st="' + s.getAttribute('data-wer') + '"]').textContent;
  });
  window.addEventListener('resize', rolle);
  regler.autocomplete = 'off';
  Array.prototype.forEach.call(s.querySelectorAll('[data-st-wahl] input'), function (r) { r.autocomplete = 'off'; });
  wer(); rolle();
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  setze(ruhig ? 50 : 90);
  s.offsetWidth; // Startwert erst übernehmen, dann Übergänge erlauben
  s.setAttribute('data-bereit', '');
  if (ruhig) return;
  var w = new IntersectionObserver(function (t) {
    if (!t[0].isIntersecting) return;
    w.disconnect();
    if (start || zieht || jetzt !== 90) return;
    s.setAttribute('data-rollt', ''); setze(50);
    setTimeout(function () { s.removeAttribute('data-rollt'); }, 1800);
  }, { threshold: .55 });
  w.observe(bild);
})();
