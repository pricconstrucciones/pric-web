/* Comparador de a dos: superficie, versión o galería. Solo muestra lo que está confirmado. */
(function () {
  'use strict';
  var root = document.querySelector('[data-compare]');
  if (!root) return;
  var list = JSON.parse(root.querySelector('[data-variants]').textContent);
  var app = root.querySelector('.cmp-app'), cols = app.querySelector('.cmp-cols'), rows = app.querySelector('.cmp-rows');
  var PAIRS = { surface: ['37', '74'], tier: ['standard', 'deluxe'], gallery: ['no', 'si'] };
  var mode = 'surface', base = { surface: '37', tier: 'standard', gallery: 'no' };

  var asked = (new URLSearchParams(location.search).get('modelos') || '').split(',')
    .map(function (s) { return list.filter(function (v) { return v.slug === s; })[0]; }).filter(Boolean);
  if (asked[0]) {
    base = { surface: asked[0].surface, tier: asked[0].tier, gallery: asked[0].gallery };
    var diff = asked[1] && ['surface', 'tier', 'gallery'].filter(function (k) { return asked[1][k] !== asked[0][k]; })[0];
    mode = diff || 'tier';
  }

  function el(tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
  function pick(value) {
    return list.filter(function (v) {
      return ['surface', 'tier', 'gallery'].every(function (k) { return v[k] === (k === mode ? value : base[k]); });
    })[0];
  }
  function money(n) { return 'USD ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  function render() {
    var two = PAIRS[mode].map(pick);
    app.querySelector('.cmp-mode input[value="' + mode + '"]').checked = true;
    app.querySelectorAll('.cmp-fixed .seg').forEach(function (f) {
      var input = f.querySelector('input'), key = input.getAttribute('data-opt');
      f.hidden = key === mode;
      f.querySelectorAll('input').forEach(function (i) { i.checked = i.value === base[key]; });
    });
    cols.textContent = ''; rows.textContent = '';
    two.forEach(function (v) {
      var card = el('article');
      var fig = el('figure', '', 'pk-figure' + (v.img.ref ? ' is-ref' : ''));
      var img = el('img'); img.src = v.img.src; img.alt = v.img.alt; fig.appendChild(img); fig.appendChild(el('figcaption', v.img.caption));
      card.appendChild(fig);
      card.appendChild(el('h2', v.name));
      card.appendChild(el('p', v.price, 'price'));
      var a = el('a', 'Ver ficha', 'btn-secondary'); a.href = v.url; card.appendChild(a);
      cols.appendChild(card);
    });
    function row(label, a, b) {
      if (!a || !b) return; /* solo filas confirmadas en las dos */
      var d = el('div'); d.appendChild(el('dt', label));
      [a, b].forEach(function (v) { d.appendChild(el('dd', v)); });
      rows.appendChild(d);
    }
    var a = two[0], b = two[1];
    row('Diferencia de precio', 'Base', '+ ' + money(b.value - a.value));
    row('Precio por m² de módulo', a.m2, b.m2);
    if (mode === 'surface') row('Superficie del módulo', a.surface + ' m²', b.surface + ' m²');
    if (mode === 'tier') row('Terminaciones', 'Línea Standard', 'Selección superior');
    if (mode === 'gallery') row('Exterior', 'Sin galería', 'Galería frontal y cubierta');
    if (a.bedrooms || b.bedrooms) row('Dormitorios', a.bedrooms && String(a.bedrooms), b.bedrooms && String(b.bedrooms));
    if (a.entrance || b.entrance) if (a.entrance !== b.entrance) row('Acceso principal', a.entrance, b.entrance);
    if (a.equipment || b.equipment) if (String(a.equipment) !== String(b.equipment)) row('Equipamiento confirmado', a.equipment && a.equipment.join(', '), b.equipment && b.equipment.join(', '));
  }
  app.addEventListener('change', function (e) {
    var key = e.target.getAttribute('data-opt');
    if (e.target.name === 'cmp-mode') mode = e.target.value; else base[key] = e.target.value;
    history.replaceState(null, '', '?modelos=' + PAIRS[mode].map(function (v) { return pick(v).slug; }).join(','));
    render();
  });
  app.hidden = false;
  render();
})();
