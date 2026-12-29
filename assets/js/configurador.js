/* Configurador de viviendas en una pantalla. El selector común (site.js) actualiza imagen, precio y enlaces;
   acá se recuerda la elección, se pasa al formulario y se miden los pasos del recorrido. */
(function () {
  'use strict';
  var box = document.querySelector('[data-configurator]');
  if (!box || !box.pricSelect) return;
  var KEY = 'ph_cfg', started = false, completed = '', chosen = null;
  var input = document.querySelector('[data-lead-form] input[name="model"]');
  function track(name) {
    if (!window.pricTrack) return;
    var v = chosen || {};
    window.pricTrack(name, name === 'configurator_start' ? { business_vertical: 'viviendas' }
      : { model_name: v.name, model_size: Number(v.surface), model_version: v.tier, has_gallery: v.gallery, business_vertical: 'viviendas' });
  }
  function complete() {
    var slug = chosen ? chosen.slug : box.pricCurrent;
    if (completed === slug) return;
    completed = slug;
    track('configurator_complete');
  }
  function remember(v) {
    chosen = v;
    if (input) input.value = v.name;
    try { sessionStorage.setItem(KEY, v.slug); } catch (e) { /* sin almacenamiento */ }
  }
  box.addEventListener('picker:change', function (e) {
    remember(e.detail.variant);
    if (e.detail.byUser && !started) { started = true; track('configurator_start'); }
  });
  var initial = new URLSearchParams(location.search).get('modelo');
  if (initial) history.replaceState(null, '', location.pathname);
  else try { initial = sessionStorage.getItem(KEY); } catch (e) { initial = null; }
  var list = JSON.parse(box.querySelector('[data-variants]').textContent);
  if (!box.pricSelect(initial)) box.pricSelect(list[0].slug);
  /* Llegar a pedir el precio final es completar la configuración. */
  box.addEventListener('click', function (e) { if (e.target.closest('[data-cfg-quote], [data-link="wa"]')) complete(); });
})();
