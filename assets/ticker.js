(function () {
  'use strict';
  var track = document.querySelector('[data-ticker-track]');
  var toggle = document.querySelector('[data-ticker-toggle]');
  if (!track || !toggle) return;
  document.documentElement.classList.add('js');
  var first = track.querySelector('.benefits-ticker__group');
  if (!first) return;

  function measure() {
    track.style.setProperty('--ticker-distance', first.getBoundingClientRect().width + 'px');
    track.style.setProperty('--ticker-duration', Math.max(34, first.getBoundingClientRect().width / 32) + 's');
    track.classList.add('is-ready');
  }
  function setPaused(paused) {
    track.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Продолжить' : 'Пауза';
  }
  toggle.addEventListener('click', function () { setPaused(!track.classList.contains('is-paused')); });
  track.addEventListener('pointerenter', function () { track.classList.add('is-hover-paused'); });
  track.addEventListener('pointerleave', function () { track.classList.remove('is-hover-paused'); });
  track.addEventListener('focusin', function () { track.classList.add('is-hover-paused'); });
  track.addEventListener('focusout', function () { track.classList.remove('is-hover-paused'); });
  window.addEventListener('resize', measure, { passive: true });
  measure();
}());
