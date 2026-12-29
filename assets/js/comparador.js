/* Comparador de modelos: elige columnas, filtra diferencias y recuerda la selección en la URL. */
(function () {
  'use strict';
  var controls = document.querySelector('.cmp-controls');
  if (!controls) return;
  var boxes = Array.prototype.slice.call(controls.querySelectorAll('.cmp-picks input'));
  var onlyDiff = document.getElementById('onlyDiff');
  var table = document.querySelector('.cmp');
  controls.hidden = false;

  var asked = new URLSearchParams(location.search).get('modelos');
  if (asked) {
    var list = asked.split(',');
    if (boxes.some(function (b) { return list.indexOf(b.value) !== -1; }))
      boxes.forEach(function (b) { b.checked = list.indexOf(b.value) !== -1; });
  }

  function update(save) {
    var on = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    table.querySelectorAll('[data-col]').forEach(function (c) { c.hidden = on.indexOf(c.getAttribute('data-col')) === -1; });
    table.querySelectorAll('tbody tr').forEach(function (tr) {
      var cells = Array.prototype.slice.call(tr.querySelectorAll('td:not([hidden])'));
      var same = cells.length > 1 && cells.every(function (c) { return c.textContent === cells[0].textContent; });
      tr.hidden = onlyDiff.checked && same && !tr.hasAttribute('data-keep');
    });
    document.querySelector('.cmp-scroll').hidden = !on.length;
    document.querySelector('.cmp-empty').hidden = !!on.length;
    if (save) history.replaceState(null, '', on.length ? '?modelos=' + on.join(',') : location.pathname);
  }
  controls.addEventListener('change', function () { update(true); });
  controls.addEventListener('click', function (e) {
    var b = e.target.closest('[data-preset]');
    if (!b) return;
    var p = b.getAttribute('data-preset');
    boxes.forEach(function (box) {
      var s = box.value;
      box.checked = p === 'all' || (p === '37' && s.indexOf('37-') === 0) || (p === '74' && s.indexOf('74-') === 0) || s.indexOf('-' + p) !== -1;
    });
    update(true);
  });
  update(false);
})();
