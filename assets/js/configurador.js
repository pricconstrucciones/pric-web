/* Configurador de viviendas. Los datos (precios incluidos) vienen del catálogo embebido por el build. */
(function () {
  'use strict';
  var root = document.querySelector('[data-configurator]');
  if (!root) return;
  var catalog = JSON.parse(document.getElementById('catalog').textContent);
  var KEY = 'ph_cfg', TOTAL = 7;
  var FIELDS = ['surface', 'tier', 'gallery', 'use', 'province', 'locality', 'land'];
  var form = document.getElementById('cfgForm');
  var result = root.querySelector('.cfg-result');
  var preview = root.querySelector('.cfg-preview');
  var errorBox = root.querySelector('.cfg-error');
  var state = {}, step = 1, started = false, completedFor = '';

  try { state = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { state = {}; }
  step = Math.min(Math.max(Number(state.step) || 1, 1), TOTAL);
  var fromUrl = catalog.filter(function (m) { return m.slug === new URLSearchParams(location.search).get('modelo'); })[0];
  if (fromUrl) {
    state.surface = String(fromUrl.surface); state.tier = fromUrl.tier; state.gallery = fromUrl.gallery ? 'si' : 'no';
    step = 4;
    history.replaceState(null, '', location.pathname);
  }

  function model() {
    if (!state.surface || !state.tier || !state.gallery) return null;
    return catalog.filter(function (m) { return String(m.surface) === state.surface && m.tier === state.tier && m.gallery === (state.gallery === 'si'); })[0];
  }
  function save() { state.step = step; try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento: se mantiene en memoria */ } }
  function complete(n) {
    if (n === 1) return !!state.surface;
    if (n === 2) return !!state.tier;
    if (n === 3) return !!state.gallery;
    if (n === 4) return !!state.use;
    if (n === 5) return !!(state.province && (state.locality || '').trim());
    if (n === 6) return !!state.land;
    return true;
  }
  function firstPending() { for (var n = 1; n < TOTAL; n++) if (!complete(n)) return n; return TOTAL; }
  function eventParams(m) {
    return { model_name: m.name, model_size: m.surface, model_version: m.tier, has_gallery: m.gallery ? 'si' : 'no', project_type: state.use || '', business_vertical: 'viviendas' };
  }
  function track(name, params) { if (window.pricTrack) window.pricTrack(name, params); }

  function el(tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }

  function renderPreview() {
    var m = model();
    var box = preview.querySelector('.cfg-image');
    var list = preview.querySelector('.cfg-features');
    var note = preview.querySelector('.media-note');
    box.textContent = ''; list.textContent = ''; note.textContent = '';
    preview.querySelector('.cfg-price').textContent = m ? m.price : '';
    preview.querySelector('.cfg-name').textContent = m ? 'Vivienda modular ' + m.name
      : state.surface ? 'Vivienda modular ' + state.surface + ' m²' + (state.tier ? ' ' + (state.tier === 'deluxe' ? 'Deluxe' : 'Standard') : '')
      : 'Elegí tu superficie para empezar';
    if (!m) return;
    var frame = el('div', '', 'media-frame');
    if (m.image) {
      var img = el('img'); img.src = m.image.src; img.alt = m.image.alt; frame.appendChild(img);
      note.textContent = 'Render de referencia. Precio de la unidad, sin flete ni instalación.';
    } else {
      frame.className += ' model-ph';
      frame.appendChild(el('span', m.surface + ' m²', 'model-ph-n'));
      frame.appendChild(el('span', 'Imagen de este modelo en preparación', 'model-ph-s'));
      note.textContent = 'Precio de la unidad, sin flete ni instalación.';
    }
    box.appendChild(frame);
    m.features.forEach(function (f) { list.appendChild(el('li', f)); });
  }

  function renderResult() {
    var m = model();
    var dl = result.querySelector('[data-cfg-summary]');
    dl.textContent = '';
    [['Modelo', 'Vivienda modular ' + m.name], ['Precio de la unidad', m.price], ['Uso previsto', state.use],
      ['Ubicación', state.locality.trim() + ', ' + state.province], ['Terreno', state.land === 'Sí' ? 'Disponible' : state.land === 'No' ? 'Todavía no' : 'En proceso']]
      .forEach(function (row) { var d = el('div'); d.appendChild(el('dt', row[0])); d.appendChild(el('dd', row[1])); dl.appendChild(d); });
    var msg = 'Hola PRIC HOUSE, armé esta configuración: vivienda modular ' + m.name + ' (' + m.price + '). Uso: ' + state.use +
      '. Instalación en ' + state.locality.trim() + ', ' + state.province + '. Terreno: ' + state.land + '. ¿Me cotizan flete, instalación y lo que corresponda?';
    var wa = result.querySelector('[data-cfg-wa]');
    wa.href = 'https://wa.me/5493512142900?text=' + encodeURIComponent(msg);
    wa.setAttribute('data-track', 'model_inquiry');
    wa.setAttribute('data-model-name', m.name); wa.setAttribute('data-model-size', m.surface);
    wa.setAttribute('data-model-version', m.tier); wa.setAttribute('data-has-gallery', m.gallery ? 'si' : 'no');
    wa.setAttribute('data-model-value', m.value);
    result.querySelector('[data-cfg-ficha]').href = m.url;
    var lead = result.querySelector('[data-lead-form]');
    var values = { model: m.name, use: state.use, province: state.province, locality: state.locality.trim(), land: state.land };
    Object.keys(values).forEach(function (k) { lead.elements[k].value = values[k]; });
    var signature = [m.slug, state.use, state.province, state.land].join('|');
    if (completedFor !== signature && state.completed !== signature) {
      completedFor = state.completed = signature;
      track('configurator_complete', eventParams(m));
    }
  }

  function show(n, focus) {
    step = Math.min(n, firstPending());
    errorBox.hidden = true;
    form.hidden = step === TOTAL;
    result.hidden = step !== TOTAL;
    preview.classList.toggle('has-result', step === TOTAL);
    root.querySelectorAll('[data-cfg-step]').forEach(function (f) { f.hidden = Number(f.getAttribute('data-cfg-step')) !== step; });
    root.querySelectorAll('[data-goto]').forEach(function (b) {
      var i = Number(b.getAttribute('data-goto'));
      b.disabled = i > firstPending();
      if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    form.querySelector('[data-back]').hidden = step === 1;
    renderPreview();
    if (step === TOTAL) renderResult();
    save();
    if (focus) {
      var target = step === TOTAL ? result.querySelector('h2') : root.querySelector('[data-cfg-step="' + step + '"] input, [data-cfg-step="' + step + '"] select');
      if (target) target.focus({ preventScroll: true });
      var top = root.getBoundingClientRect().top;
      if (top < 0) window.scrollBy(0, top - 90);
    }
  }

  FIELDS.forEach(function (name) {
    var els = form.elements[name];
    if (!state[name]) return;
    if (els.length && els[0].type === 'radio') Array.prototype.forEach.call(els, function (r) { r.checked = r.value === state[name]; });
    else els.value = state[name];
  });
  function read(e) {
    if (!e.target.name || FIELDS.indexOf(e.target.name) === -1) return;
    state[e.target.name] = e.target.value;
    if (!started && !state.started) { started = state.started = true; track('configurator_start', { business_vertical: 'viviendas' }); }
    renderPreview(); save();
    root.querySelectorAll('[data-goto]').forEach(function (b) { b.disabled = Number(b.getAttribute('data-goto')) > firstPending(); });
  }
  form.addEventListener('change', read);
  form.addEventListener('input', read);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!complete(step)) {
      errorBox.textContent = step === 5 ? 'Completá la provincia y la localidad para continuar.' : 'Elegí una opción para continuar.';
      errorBox.hidden = false;
      return;
    }
    show(step + 1, true);
  });
  root.addEventListener('click', function (e) {
    var go = e.target.closest('[data-goto]');
    if (go) show(Number(go.getAttribute('data-goto')), true);
    else if (e.target.closest('[data-back]')) show(step - 1, true);
  });
  show(step, false);
})();
