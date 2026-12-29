/* PRIC HOUSE — comportamiento común: navegación, pestañas, galerías, formularios y campañas.
   Los eventos se emiten con window.pricTrack (js/analytics.js). Nunca llevan datos personales. */
(function () {
  'use strict';
  var d = document, w = window;
  var WHATSAPP = '5493512142900';
  var reduced = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  function track(name, params) { if (w.pricTrack) w.pricTrack(name, params || {}); }
  function store(key, value) {
    try {
      if (value === undefined) return JSON.parse(w.sessionStorage.getItem(key));
      w.sessionStorage.setItem(key, JSON.stringify(value));
    } catch (e) { return null; }
  }

  /* ---------- parámetros de campaña (solo utm_*, solo en esta pestaña) ---------- */
  (function () {
    var q = new URLSearchParams(location.search), utm = {}, found = false;
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function (k) {
      var v = (q.get(k) || '').slice(0, 100);
      if (v && v.indexOf('@') === -1) { utm[k] = v; found = true; }
    });
    if (found) store('ph_utm', utm);
  })();

  /* ---------- navegación ---------- */
  var nav = $('#nav'), backTop = $('#backTop');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', w.scrollY > 30);
    if (backTop) backTop.classList.toggle('visible', w.scrollY > w.innerHeight * 1.2);
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });

  (function () {
    var burger = $('#navBurger'), menu = $('#mobileMenu');
    if (!burger || !menu) return;
    var last = null;
    function set(open) {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      d.body.classList.toggle('mobile-menu-open', open);
      if (open) { last = d.activeElement; setTimeout(function () { $('.mm-close', menu).focus(); }, 60); }
      else if (last) last.focus();
    }
    burger.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('[data-mclose]')) set(false); });
    d.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('open')) return;
      if (e.key === 'Escape') return set(false);
      if (e.key !== 'Tab') return;
      var f = $$('a[href], button', $('.mm-panel', menu));
      if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    w.matchMedia('(min-width: 1200px)').addEventListener('change', function (e) { if (e.matches && menu.classList.contains('open')) set(false); });
  })();

  /* ---------- aparición al desplazarse (animación original) ---------- */
  (function () {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in w)) return items.forEach(function (n) { n.classList.add('in'); });
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } });
    }, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (n) { ro.observe(n); });
  })();

  /* ---------- portada: fondos rotativos originales ---------- */
  (function () {
    var layers = [$('#heroBgA'), $('#heroBgB')];
    if (!layers[0] || !layers[1]) return;
    var size = w.matchMedia('(max-width: 1200px)').matches ? 'mobile' : 'desktop';
    var images = [1, 2, 3, 4, 5, 6].map(function (n) { return '/imagenes/hero/imagen-hero-' + n + '-' + size + '.webp'; });
    var moves = [['scale(1.02)', 'scale(1.06)'], ['scale(1.06)', 'scale(1.025)'], ['scale(1.02) translateX(-0.4%)', 'scale(1.06) translateX(0.4%)'], ['scale(1.03) translateX(0.3%)', 'scale(1.065) translateX(-0.3%)']];
    var active = 0, step = 0, index = 0;
    function load(src) {
      return new Promise(function (resolve) { var i = new Image(); i.onload = function () { resolve(src); }; i.onerror = function () { resolve(null); }; i.src = src; });
    }
    function show(src, first) {
      var layer = layers[active], other = layers[1 - active], move = moves[step++ % moves.length];
      layer.classList.toggle('is-first', !!first);
      layer.classList.remove('is-animating');
      layer.style.transition = 'none';
      layer.style.backgroundImage = "url('" + src + "')";
      layer.style.transform = move[0];
      void layer.offsetHeight;
      layer.style.transition = '';
      layer.classList.add('is-animating', 'is-visible');
      requestAnimationFrame(function () { layer.style.transform = move[1]; });
      other.classList.remove('is-visible');
      active = 1 - active;
    }
    load(images[0]).then(function (src) { if (src) show(src, true); });
    if (reduced) return;
    var busy = false;
    setInterval(function () {
      if (busy || d.visibilityState !== 'visible') return;
      busy = true;
      index = (index + 1) % images.length;
      load(images[index]).then(function (src) { if (src) show(src); busy = false; });
    }, 7000);
  })();

  /* Carrusel de clientes: se detiene al pasar sobre un logo. */
  $$('.marquee-track').forEach(function (t) {
    $$('.cliente-item', t).forEach(function (i) {
      i.addEventListener('pointerenter', function () { t.style.animationPlayState = 'paused'; });
      i.addEventListener('pointerleave', function () { t.style.animationPlayState = 'running'; });
    });
  });

  /* El acceso flotante se esconde mientras hay un formulario o el pie a la vista, para no taparlos. */
  if ('IntersectionObserver' in w) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      d.body.classList.toggle('fab-hidden', seen.size > 0);
    }, { rootMargin: '0px 0px -80px 0px' });
    $$('[data-lead-form], footer, .hero-attrs, .config-panel, .product-info, .line-info').forEach(function (n) { io.observe(n); });
  }

  /* ---------- selector de configuración: superficie, versión y galería ---------- */
  $$('[data-picker]').forEach(function (box) {
    var list = JSON.parse($('[data-variants]', box).textContent);
    var out = function (k) { return $$('[data-out="' + k + '"]', box); };
    var links = function (k) { return $$('[data-link="' + k + '"]', box); };
    var radios = $$('input[data-opt]', box);
    function current() {
      var sel = {};
      radios.forEach(function (r) { if (r.checked) sel[r.getAttribute('data-opt')] = r.value; });
      return list.filter(function (v) { return Object.keys(sel).every(function (k) { return v[k] === sel[k]; }); })[0];
    }
    function apply(v, byUser) {
      if (!v) return;
      out('img').forEach(function (i) { i.src = v.img.src; i.alt = v.img.alt; i.closest('figure').classList.toggle('is-ref', v.img.ref); });
      out('caption').forEach(function (n) { n.textContent = v.img.caption; });
      out('price').forEach(function (n) { n.textContent = v.price; });
      out('name').forEach(function (n) { n.textContent = 'Vivienda modular ' + v.name; });
      out('text').forEach(function (n) { n.textContent = v.text; });
      out('features').forEach(function (ul) {
        ul.textContent = '';
        v.features.forEach(function (f) { var li = d.createElement('li'); li.textContent = f; ul.appendChild(li); });
      });
      links('ficha').forEach(function (a) { a.href = v.url; });
      var sum = v.name.indexOf('SUM ') === 0;
      var modelName = box.hasAttribute('data-panel') && !sum ? 'Vivienda ' + v.name : v.name;
      links('quote').forEach(function (a) { a.setAttribute('data-set-model', modelName); });
      links('wa').forEach(function (a) {
        a.href = v.wa; a.setAttribute('data-model-name', modelName); a.setAttribute('data-model-size', v.surface);
        a.setAttribute('data-model-version', v.tier); a.setAttribute('data-has-gallery', v.gallery); a.setAttribute('data-model-value', v.value);
      });
      box.dispatchEvent(new CustomEvent('picker:change', { detail: { variant: v, byUser: byUser } }));
    }
    box.addEventListener('change', function (e) { if (e.target.hasAttribute('data-opt')) apply(current(), true); });
    box.pricSelect = function (slug) {
      var v = list.filter(function (o) { return o.slug === slug; })[0];
      if (!v) return false;
      radios.forEach(function (r) { r.checked = v[r.getAttribute('data-opt')] === r.value; });
      apply(v, false);
      return true;
    };
  });

  /* ---------- líneas de Empresas: se despliega una por vez (sin JS se ven las dos) ---------- */
  (function () {
    var buttons = $$('[data-toggle]');
    if (!buttons.length) return;
    function open(id, scroll) {
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-toggle') === id;
        b.setAttribute('aria-expanded', String(on));
        b.textContent = on ? 'Ocultar configuraciones' : 'Ver configuraciones';
        d.getElementById(b.getAttribute('data-toggle')).hidden = !on;
      });
      if (id && scroll) d.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    open(location.hash === '#housing' || location.hash === '#multipurpose' ? location.hash.slice(1) : '', false);
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { open(b.getAttribute('aria-expanded') === 'true' ? '' : b.getAttribute('data-toggle'), true); });
    });
  })();

  /* Lleva la configuración elegida al formulario, para no pedirla dos veces. */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('[data-set-model]');
    var input = $('[data-lead-form] input[name="model"]');
    if (!a || !input) return;
    input.value = a.getAttribute('data-set-model');
    var note = $('[data-chosen]');
    if (note) { note.textContent = 'Configuración elegida: ' + input.value; note.hidden = false; }
  });

  /* ---------- carrusel de clientes ---------- */
  $$('.marquee-track').forEach(function (t) {
    $$('.cliente-item', t).forEach(function (item) {
      item.addEventListener('pointerenter', function () { t.style.animationPlayState = 'paused'; });
      item.addEventListener('pointerleave', function () { t.style.animationPlayState = 'running'; });
    });
  });

  /* ---------- ampliar imágenes ---------- */
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-zoom]');
    if (!b || !w.HTMLDialogElement) return;
    var dlg = d.createElement('dialog');
    dlg.className = 'lightbox';
    var close = d.createElement('button'); close.type = 'button'; close.textContent = 'Cerrar';
    var img = d.createElement('img'); img.src = b.getAttribute('data-zoom'); img.alt = $('img', b).alt;
    dlg.appendChild(close); dlg.appendChild(img); d.body.appendChild(dlg);
    dlg.addEventListener('click', function (ev) { if (ev.target !== img) dlg.close(); });
    dlg.addEventListener('close', function () { dlg.remove(); b.focus(); });
    dlg.showModal();
  });

  /* ---------- ficha de modelo ---------- */
  function modelParams(n) {
    return {
      model_name: n.getAttribute('data-model-name'), model_size: Number(n.getAttribute('data-model-size')),
      model_version: n.getAttribute('data-model-version'), has_gallery: n.getAttribute('data-has-gallery')
    };
  }
  function onReady(fn) { if (d.readyState === 'complete') fn(); else w.addEventListener('load', fn); }
  if (d.body.hasAttribute('data-model-view')) onReady(function () {
    var p = modelParams(d.body);
    p.business_vertical = 'viviendas';
    track('model_view', p);
  });

  /* Desde una escala de urbanización, preselecciona la capacidad en el formulario. */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('[data-capacity]');
    var select = $('select[name="capacity"]');
    if (a && select) select.value = a.getAttribute('data-capacity');
  });

  /* ---------- formularios de consulta ---------- */
  function uuid() {
    return w.crypto && w.crypto.randomUUID ? w.crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }
  function values(form) {
    var out = {};
    $$('input[name], select[name], textarea[name]', form).forEach(function (el) {
      out[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
    });
    return out;
  }
  function whatsappText(form, v) {
    var lines = ['Hola PRIC HOUSE, soy ' + v.name + (v.company ? ' (' + v.company + ')' : '') + '.'];
    var rows = [['Consulta', v.interest], ['Modelo', v.model], ['Tipo de proyecto', v.project_type], ['Actividad', v.activity], ['Capacidad', v.capacity],
      ['Uso previsto', v.use], ['Ubicación', [v.locality, v.province].filter(Boolean).join(', ')], ['Terreno', v.land],
      ['Plazo', v.timeframe], ['Presupuesto orientativo', v.budget], ['Teléfono', v.phone], ['Email', v.email], ['Detalle', v.message]];
    rows.forEach(function (r) { if (r[1]) lines.push(r[0] + ': ' + r[1]); });
    return lines.join('\n');
  }

  $$('[data-lead-form]').forEach(function (form) {
    var vertical = form.getAttribute('data-vertical');
    var formId = form.getAttribute('data-form-id');
    var result = $('.lead-result', form);
    var submit = $('[type="submit"]', form);
    var shownAt = Date.now(), started = false, sending = false, submissionId = uuid(), lastBody = '';

    function setError(el, msg) {
      var err = $('[data-err-for="' + el.id + '"]', form);
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      if (err) err.textContent = msg || '';
    }
    function validate(scope) {
      var bad = [];
      $$('input, select, textarea', scope).forEach(function (el) {
        if (el.type === 'hidden' || el.name === 'website') return;
        var msg = '', v = el.value.trim();
        if (el.type === 'checkbox') { if (el.required && !el.checked) msg = 'Necesitamos tu aceptación para registrar la consulta.'; }
        else if (el.required && !v) msg = 'Este campo es obligatorio.';
        else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Revisá el formato del email.';
        else if (v && el.type === 'tel' && (v.replace(/\D/g, '').length < 8 || !/^[+\d\s().-]+$/.test(v))) msg = 'Ingresá un teléfono con característica.';
        setError(el, msg);
        if (msg) bad.push(el);
      });
      return bad;
    }
    form.addEventListener('input', function (e) {
      if (e.target.name === 'website') return;
      if (e.target.id) setError(e.target, '');
      if (!started) {
        started = true;
        var p = { form_id: formId, business_vertical: vertical };
        if (d.body.hasAttribute('data-model-name')) Object.assign(p, modelParams(d.body));
        track('form_start', p);
      }
    });

    function panel(title, text, waText, retry) {
      result.textContent = '';
      var h = d.createElement('h3'); h.textContent = title;
      var p = d.createElement('p'); p.textContent = text;
      var row = d.createElement('div'); row.className = 'ficha-cta';
      var a = d.createElement('a'); a.className = 'btn-primary'; a.target = '_blank'; a.rel = 'noopener';
      a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(waText);
      a.textContent = 'Continuar por WhatsApp';
      row.appendChild(a);
      var b = d.createElement('button'); b.type = 'button'; b.className = 'btn-secondary';
      b.textContent = retry ? 'Volver al formulario' : 'Enviar otra consulta';
      b.addEventListener('click', function () {
        if (!retry) { form.reset(); submissionId = uuid(); }
        toggle(false);
      });
      row.appendChild(b);
      result.appendChild(h); result.appendChild(p); result.appendChild(row);
      toggle(true);
      result.focus({ preventScroll: true });
      result.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    }
    function toggle(showResult) {
      Array.prototype.forEach.call(form.children, function (c) {
        if (c === result) c.hidden = !showResult;
        else if (showResult) { if (!c.hidden) { c.hidden = true; c.setAttribute('data-was-shown', ''); } }
        else if (c.hasAttribute('data-was-shown')) { c.hidden = false; c.removeAttribute('data-was-shown'); }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      var bad = validate(form);
      if (bad.length) {
        var fold = bad[0].closest('details'); if (fold) fold.open = true;
        return bad[0].focus();
      }
      var v = values(form);
      var waText = whatsappText(form, v);
      var body = Object.assign({}, v, {
        form_id: formId, vertical: vertical, page: location.pathname, utm: store('ph_utm') || {},
        elapsed_ms: Date.now() - shownAt
      });
      /* Si cambió el contenido, es una consulta nueva; si es un reintento, conserva el identificador. */
      var signature = JSON.stringify(v);
      if (lastBody && lastBody !== signature) submissionId = uuid();
      lastBody = signature;
      body.submission_id = submissionId;

      sending = true; submit.disabled = true;
      var ctrl = w.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
      fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, data: j }; }); })
        .then(function (res) {
          if (res.data.ok && res.data.id) {
            if (!res.data.duplicate) {
              var p = { form_id: formId, business_vertical: vertical };
              if (v.project_type) p.project_type = v.project_type;
              else if (v.use) p.project_type = v.use;
              if (d.body.hasAttribute('data-model-name')) Object.assign(p, modelParams(d.body));
              else if (v.model) p.model_name = v.model;
              track('generate_lead', p);
            }
            panel('Recibimos tu consulta', 'Quedó registrada con la referencia ' + res.data.id.slice(0, 8) + '. Si querés adelantar la conversación, escribinos por WhatsApp.', waText, false);
          } else if (res.status === 400 && res.data.errors) {
            var first = null;
            Object.keys(res.data.errors).forEach(function (name) {
              var el = form.elements[name];
              if (el && el.id) { setError(el, res.data.errors[name]); first = first || el; }
            });
            if (first) { var det = first.closest('details'); if (det) det.open = true; first.focus(); }
            else panel('No pudimos registrar tu consulta', 'Envianosla por WhatsApp para que no se pierda.', waText, true);
          } else {
            panel('Tu consulta todavía no quedó registrada', res.status === 429
              ? 'Recibimos varios envíos seguidos. Envianos el mensaje por WhatsApp o probá más tarde.'
              : 'No pudimos guardarla en este momento. Envianos el mensaje por WhatsApp para que no se pierda.', waText, true);
          }
        })
        .catch(function () {
          panel('Tu consulta todavía no quedó registrada', 'Parece que hay un problema de conexión. Envianos el mensaje por WhatsApp.', waText, true);
        })
        .then(function () { clearTimeout(timer); sending = false; submit.disabled = false; });
    });
  });

  /* Material descargable (cuando exista): <a data-track="brochure_download" href="…pdf"> */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-track="brochure_download"]');
    if (a) track('brochure_download', { cta_location: 'descarga' });
  });

  /* Enlaces a secciones de la versión anterior (marcadores y anuncios ya publicados). */
  var OLD_ANCHORS = { 'quienes-somos': 'nosotros', 'como-funciona': 'proceso', 'como-trabajamos': 'proceso', 'facilidad-de-pago': 'faq', enfoque: 'aplicaciones', contacto: 'cotizar' };
  var oldHash = location.hash.slice(1);
  if (Object.prototype.hasOwnProperty.call(OLD_ANCHORS, oldHash) && !d.getElementById(oldHash)) {
    var target = d.getElementById(OLD_ANCHORS[oldHash]);
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }
})();
