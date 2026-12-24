// Marea Club (demo de KunDev): cartelera, tipos de entrada, carrito, pago simulado, entradas con QR y
// consumos de barra que se canjean con QR. Todo es ficticio: no hay servidor ni pagos.
(function () {
  'use strict';

  var app = document.getElementById('app');
  var CLP = function (n) { return '$' + n.toLocaleString('es-CL'); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // Las fechas se calculan desde hoy, para que la cartelera nunca quede vencida.
  function nextSaturday(weeks) {
    var d = new Date();
    d.setHours(23, 0, 0, 0);
    d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7) + weeks * 7);
    return d;
  }
  var fmtDay = function (d) { return d.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var fmtLong = function (d) { return d.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }); };

  var EVENTS = [
    { id: 'vinilos', name: 'Noche de vinilos', img: 'img/vinilo.webp', date: nextSaturday(0), open: '23:00',
      lineup: 'Colectivo Surco · DJ Ámbar', place: 'Terraza y sala principal',
      text: 'Solo discos de vinilo, de soul a house. Dos salas y la terraza abierta hasta el cierre.' },
    { id: 'electronica', name: 'Sesión electrónica', img: 'img/dj.webp', date: nextSaturday(1), open: '23:30',
      lineup: 'Nadia Volt · Kiro b2b Selva', place: 'Sala principal',
      text: 'Cuatro horas de techno y house con visuales en vivo. Barra extendida hasta las 4:30.' },
    { id: 'bandas', name: 'Marea en vivo', img: 'img/escenario.webp', date: nextSaturday(2), open: '22:00',
      lineup: 'Los Faroles · Bahía Norte · Ruta 5', place: 'Escenario principal',
      text: 'Tres bandas locales en el escenario grande y DJ al cierre.' },
    { id: 'cierre', name: 'Fiesta de cierre', img: 'img/bengala.webp', date: nextSaturday(4), open: '23:00',
      lineup: 'Residentes de Marea', place: 'Todo el club',
      text: 'La última fiesta de la temporada, con todas las salas abiertas.' }
  ];
  // Precio anticipado: termina dos días antes del primer evento.
  var EARLY_END = new Date(EVENTS[0].date.getTime() - 2 * 864e5);
  var TYPES = [
    { id: 'general', name: 'General', text: 'Acceso a todas las salas.', price: 10000, early: 8000, people: 1 },
    { id: '2x1', name: '2x1', text: 'Dos accesos generales, entran juntos.', price: 15000, people: 2 },
    { id: 'vip', name: 'VIP', text: 'Terraza VIP y un trago de bienvenida.', price: 18000, people: 1 },
    { id: 'box', name: 'Box', text: 'Mesa para 6 con una botella de espumante.', price: 90000, people: 6 }
  ];
  var BAR = [
    { id: 'cerveza', name: 'Cerveza', text: 'Rubia o ámbar, 470 ml.', price: 3500 },
    { id: 'sour', name: 'Pisco sour', text: 'Clásico, de la casa.', price: 5000 },
    { id: 'promo', name: 'Promo 4 cervezas', text: 'Para el grupo, en un solo canje.', price: 12000 },
    { id: 'espumante', name: 'Botella de espumante', text: 'Con cuatro copas.', price: 25000 },
    { id: 'agua', name: 'Agua o bebida', text: '500 ml.', price: 2000 }
  ];
  var byId = function (list, id) { return list.filter(function (x) { return x.id === id; })[0]; };
  var isEarly = function () { return Date.now() < EARLY_END.getTime(); };
  var typePrice = function (t) { return t.early && isEarly() ? t.early : t.price; };

  // Estado: carrito y entradas compradas. Se guardan en este navegador (si se puede) para que
  // "Mis entradas" siga ahí al volver, como en un teléfono real.
  var KEY = 'marea-demo-v1';
  var state = { cart: [], tickets: [] };
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) state = saved; } catch (e) { /* sin almacenamiento: queda en memoria */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ }
    var n = state.cart.reduce(function (a, l) { return a + l.qty; }, 0);
    document.getElementById('cart-count').textContent = n;
  }
  function addToCart(kind, eventId, itemId, qty) {
    if (!qty) return;
    var line = state.cart.filter(function (l) { return l.kind === kind && l.eventId === eventId && l.itemId === itemId; })[0];
    if (line) line.qty += qty; else state.cart.push({ kind: kind, eventId: eventId, itemId: itemId, qty: qty });
    save();
  }
  function lineInfo(l) {
    var ev = byId(EVENTS, l.eventId);
    var it = l.kind === 'ticket' ? byId(TYPES, l.itemId) : byId(BAR, l.itemId);
    var unit = l.kind === 'ticket' ? typePrice(it) : it.price;
    return { ev: ev, it: it, unit: unit, total: unit * l.qty };
  }
  var cartTotal = function () { return state.cart.reduce(function (a, l) { return a + lineInfo(l).total; }, 0); };

  // Código QR de ejemplo: un patrón fijo por código, con los tres cuadros de las esquinas. No es escaneable.
  function qr(code) {
    var n = 21, cells = '', h = 0, i;
    for (i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
    var rnd = function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
    function finder(x, y) {
      for (var a = 0; a < 7; a++) for (var b = 0; b < 7; b++) {
        var edge = a === 0 || b === 0 || a === 6 || b === 6, core = a > 1 && a < 5 && b > 1 && b < 5;
        if (edge || core) cells += '<rect x="' + (x + a) + '" y="' + (y + b) + '" width="1" height="1"/>';
      }
    }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    return '<svg viewBox="-1 -1 23 23" role="img" aria-label="Código QR de ejemplo ' + code + '"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#111">' + cells + '</g></svg>';
  }
  function code(prefix) {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = prefix + '-';
    for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  }
  function ticketCard(t) {
    var ev = byId(EVENTS, t.eventId);
    var bar = t.kind === 'bar';
    var title = bar ? t.label : ev.name;
    var sub = bar ? 'Canje en barra · ' + ev.name : t.label + ' · ' + fmtLong(new Date(ev.date)) + ' · ' + ev.open;
    return '<article class="ticket' + (bar ? ' bar' : '') + (t.used ? ' used' : '') + '"><h3>' + esc(title) + '</h3><small>' + esc(sub) + '</small>' +
      qr(t.code) + '<div class="code">' + t.code + '</div><span class="state">' + (t.used ? (bar ? 'Canjeado' : 'Usada') : (bar ? 'Listo para canjear' : 'Válida')) + '</span>' +
      (bar && !t.used ? '<br><button class="redeem" data-redeem="' + t.code + '">Simular canje en la barra</button>' : '') + '</article>';
  }

  // ---------- Vistas ----------
  function viewHome() {
    var ev = EVENTS[0];
    return '<section class="hero"><img src="img/escenario.webp" alt="" width="1600" height="1067">' +
      '<div class="hero-in"><span class="kicker">Este ' + esc(fmtDay(ev.date)) + '</span><h1>' + esc(ev.name) + '</h1>' +
      '<p>' + esc(ev.lineup) + '. ' + esc(ev.text) + '</p><div class="actions"><a class="btn" href="#/evento/' + ev.id + '">Comprar entrada · desde ' + CLP(typePrice(TYPES[0])) + '</a>' +
      '<a class="btn ghost" href="#/cartelera">Ver cartelera</a></div></div></section>' +
      (isEarly() ? '<div class="early"><p><b>Precio anticipado.</b> Después de este plazo, la entrada general vuelve a ' + CLP(TYPES[0].price) + '.</p><div class="clock" id="clock" aria-live="off"></div></div>' : '') +
      '<ol class="steps"><li><b>Elija la fecha</b><p>La entrada y, si quiere, sus consumos de barra.</p></li><li><b>Pague sin crear cuenta</b><p>Webpay o Mercado Pago, desde el celular.</p></li><li><b>Entre con el QR</b><p>Queda guardado en su teléfono; en la barra se canjea con otro QR.</p></li></ol>' +
      '<section class="sec"><div class="sec-h"><h2>Próximos eventos</h2><a class="link" href="#/cartelera">Ver todos →</a></div>' + eventsGrid() + '</section>';
  }
  function eventsGrid() {
    return '<div class="events">' + EVENTS.map(function (e) {
      return '<a class="ev" href="#/evento/' + e.id + '"><img src="' + e.img + '" alt="" loading="lazy" width="600" height="750"><div class="ev-b"><span class="ev-date">' + esc(fmtDay(e.date)) + ' · ' + e.open + '</span><h3>' + esc(e.name) + '</h3><span class="lu">' + esc(e.lineup) + '</span><span class="from">Desde ' + CLP(typePrice(TYPES[0])) + '</span></div></a>';
    }).join('') + '</div>';
  }
  function viewCartelera() {
    return '<div class="sec" style="margin-top:36px"><span class="kicker">Cartelera</span><h1>' + EVENTS.length + ' eventos próximos</h1><p class="mut">Elija uno para ver los tipos de entrada.</p></div>' + eventsGrid();
  }
  function stepper(id, max) {
    return '<div class="qty"><button type="button" data-step="' + id + '" data-d="-1" aria-label="Uno menos">−</button><output id="q-' + id + '">0</output><button type="button" data-step="' + id + '" data-d="1" data-max="' + max + '" aria-label="Uno más">+</button></div>';
  }
  function viewEvento(id) {
    var ev = byId(EVENTS, id);
    if (!ev) return viewNotFound();
    return '<a class="back" href="#/cartelera">← Cartelera</a><div class="event"><img src="' + ev.img + '" alt="" width="600" height="750">' +
      '<div><span class="kicker">' + esc(fmtLong(ev.date)) + '</span><h1>' + esc(ev.name) + '</h1><p class="mut">' + esc(ev.lineup) + '</p><p>' + esc(ev.text) + '</p>' +
      '<div class="meta"><span>Apertura ' + ev.open + '</span><span>Edad +18</span><span>' + esc(ev.place) + '</span></div>' +
      '<h2>Elija su entrada</h2><div class="types">' + TYPES.map(function (t) {
        var p = typePrice(t);
        return '<div class="type" data-type="' + t.id + '"><b>' + t.name + '</b>' + stepper(t.id, 10) + '<p>' + t.text + '</p><span class="pr price">' + (p !== t.price ? '<span class="old">' + CLP(t.price) + '</span>' : '') + CLP(p) + '</span></div>';
      }).join('') + '</div><div class="sum"><span class="mut">Total</span><span class="total" id="sum">$0</span></div>' +
      '<button class="btn block" id="add" disabled>Agregar al carrito</button>' +
      '<p class="notice">¿Quiere evitar la fila de la barra? <a class="link" href="#/barra/' + ev.id + '">Compre sus consumos por adelantado</a> y canjéelos con un QR.</p></div></div>';
  }
  function viewBarra(eventId) {
    var ev = byId(EVENTS, eventId) || EVENTS[0];
    return '<div class="sec" style="margin-top:36px"><span class="kicker">Barra</span><h1>Pague antes, canjee en la barra</h1>' +
      '<p class="mut">Cada consumo genera un QR. El bartender lo escanea con su teléfono y se lo entrega, sin pasar por caja.</p>' +
      '<label class="mut" for="bar-ev">Para el evento </label><select id="bar-ev">' + EVENTS.map(function (e) {
        return '<option value="' + e.id + '"' + (e.id === ev.id ? ' selected' : '') + '>' + esc(e.name) + ' · ' + esc(fmtDay(e.date)) + '</option>';
      }).join('') + '</select></div><div class="bar-grid">' + BAR.map(function (b) {
        return '<div class="type" data-type="' + b.id + '"><b>' + b.name + '</b>' + stepper(b.id, 12) + '<p>' + b.text + '</p><span class="pr price">' + CLP(b.price) + '</span></div>';
      }).join('') + '</div><div class="narrow"><div class="sum"><span class="mut">Total</span><span class="total" id="sum">$0</span></div><button class="btn block" id="add" disabled>Agregar al carrito</button></div>';
  }
  function viewCarrito() {
    if (!state.cart.length) return '<div class="narrow"><h1 style="margin-top:40px">Carrito</h1><p class="empty">Aún no agrega entradas. <a class="link" href="#/cartelera">Ver cartelera</a></p></div>';
    return '<div class="narrow"><h1 style="margin-top:40px">Carrito</h1>' + state.cart.map(function (l, i) {
      var x = lineInfo(l);
      return '<div class="line"><div><b>' + l.qty + ' × ' + (l.kind === 'ticket' ? 'Entrada ' + x.it.name : x.it.name) + '</b><small>' + esc(x.ev.name) + ' · ' + esc(fmtDay(x.ev.date)) + (l.kind === 'bar' ? ' · canje en barra' : '') + '</small></div><span class="price">' + CLP(x.total) + '</span><button class="rm" data-rm="' + i + '">Quitar</button></div>';
    }).join('') + '<div class="sum"><span class="mut">Total</span><span class="total">' + CLP(cartTotal()) + '</span></div><a class="btn block" href="#/pago">Continuar</a></div>';
  }
  function viewPago() {
    if (!state.cart.length) { location.hash = '#/carrito'; return ''; }
    return '<div class="narrow"><a class="back" href="#/carrito">← Volver al carrito</a><h1>Sus datos</h1><p class="mut">Sin crear cuenta. Le enviamos la entrada al correo y queda guardada en este teléfono.</p>' +
      '<form class="form" id="pay" novalidate><label>Nombre y apellido<input name="nombre" required autocomplete="name"></label>' +
      '<label>Correo<input name="correo" type="email" required autocomplete="email"></label>' +
      '<label>Teléfono <span class="mut" style="font-weight:400">(opcional)</span><input name="tel" type="tel" autocomplete="tel"></label>' +
      '<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">Método de pago</legend><div class="pay"><label><input type="radio" name="metodo" value="Webpay" checked>Webpay</label><label><input type="radio" name="metodo" value="Mercado Pago">Mercado Pago</label></div></fieldset>' +
      '<div class="box"><div class="sum" style="border:0;margin:0;padding:0"><span class="mut">Total a pagar</span><span class="total">' + CLP(cartTotal()) + '</span></div></div>' +
      '<p class="err" id="perr" hidden>Revise su nombre y un correo válido.</p><button class="btn block" type="submit" id="paybtn">Pagar ' + CLP(cartTotal()) + '</button>' +
      '<p class="mut" style="font-size:13px;text-align:center;margin:0">Demostración: no se procesa ningún pago real ni se envía un correo.</p></form></div>';
  }
  function viewListo() {
    var last = state.tickets.filter(function (t) { return t.order === state.lastOrder; });
    if (!last.length) return viewMisEntradas();
    var first = last.filter(function (t) { return t.kind === 'ticket'; })[0] || last[0];
    return '<div class="done"><span class="kicker">Pago confirmado</span><h1>Nos vemos el ' + esc(fmtDay(new Date(byId(EVENTS, first.eventId).date)).split(',')[0]) + '.</h1>' +
      '<p class="mut">Su entrada ya está en este teléfono. En la puerta escanean este código: no hace falta imprimir nada.</p>' + ticketCard(first) +
      (last.length > 1 ? '<p class="mut">Y ' + (last.length - 1) + ' código' + (last.length > 2 ? 's' : '') + ' más en Mis entradas.</p>' : '') +
      '<div class="actions" style="justify-content:center"><a class="btn" href="#/mis-entradas">Ver mis entradas</a><a class="btn ghost" href="#/cartelera">Volver a la cartelera</a></div></div>';
  }
  function viewMisEntradas() {
    var t = state.tickets.filter(function (x) { return x.kind === 'ticket'; }), b = state.tickets.filter(function (x) { return x.kind === 'bar'; });
    if (!state.tickets.length) return '<h1 style="margin-top:40px">Mis entradas</h1><p class="empty">Todavía no compra entradas en este teléfono. <a class="link" href="#/cartelera">Ver cartelera</a></p>';
    return '<h1 style="margin-top:40px">Mis entradas</h1><p class="mut">Guardadas en este navegador. <button class="rm" id="reset">Borrar datos de la demo</button></p>' +
      (t.length ? '<h2 class="sec" style="margin-top:28px">Entradas</h2><div class="tickets">' + t.map(ticketCard).join('') + '</div>' : '') +
      (b.length ? '<h2 class="sec" style="margin-top:40px">Consumos de barra</h2><p class="mut">Muestre el QR en la barra. El bartender lo escanea y queda canjeado.</p><div class="tickets">' + b.map(ticketCard).join('') + '</div>' : '');
  }
  function viewNotFound() { return '<p class="empty">No encontramos esa página. <a class="link" href="#/">Ir al inicio</a></p>'; }

  // ---------- Comportamiento de cada vista ----------
  var clockTimer;
  function wireClock() {
    var el = document.getElementById('clock');
    clearInterval(clockTimer);
    if (!el) return;
    var tick = function () {
      var s = Math.max(0, Math.floor((EARLY_END - Date.now()) / 1000));
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
      el.innerHTML = [[d, 'días'], [h, 'hrs'], [m, 'min']].map(function (p) { return '<div><span>' + String(p[0]).padStart(2, '0') + '</span><small>' + p[1] + '</small></div>'; }).join('');
    };
    tick(); clockTimer = setInterval(tick, 30000);
  }
  function wireSelector(kind, list, getEvent) {
    var qty = {};
    var sum = document.getElementById('sum'), add = document.getElementById('add');
    var refresh = function () {
      var total = 0, any = false;
      list.forEach(function (it) {
        var q = qty[it.id] || 0; total += q * (kind === 'ticket' ? typePrice(it) : it.price); any = any || q > 0;
        document.getElementById('q-' + it.id).textContent = q;
        app.querySelector('[data-type="' + it.id + '"]').classList.toggle('on', q > 0);
      });
      sum.textContent = CLP(total); add.disabled = !any;
    };
    app.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.step, max = 10;
        qty[id] = Math.min(max, Math.max(0, (qty[id] || 0) + Number(b.dataset.d)));
        refresh();
      });
    });
    add.addEventListener('click', function () {
      list.forEach(function (it) { addToCart(kind, getEvent(), it.id, qty[it.id] || 0); });
      location.hash = '#/carrito';
    });
  }
  function wirePago() {
    var form = document.getElementById('pay');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { document.getElementById('perr').hidden = false; return; }
      var btn = document.getElementById('paybtn');
      btn.disabled = true; btn.innerHTML = '<span class="processing" aria-hidden="true"></span> Procesando con ' + form.elements.metodo.value + '…';
      // Simula la ida y vuelta a la pasarela de pago.
      setTimeout(function () {
        var order = Date.now();
        state.cart.forEach(function (l) {
          var x = lineInfo(l);
          if (l.kind === 'ticket') {
            for (var i = 0; i < l.qty; i++) state.tickets.push({ kind: 'ticket', order: order, eventId: l.eventId, label: 'Entrada ' + x.it.name + (x.it.people > 1 ? ' (' + x.it.people + ' personas)' : ''), code: code('MRA') });
          } else {
            for (var j = 0; j < l.qty; j++) state.tickets.push({ kind: 'bar', order: order, eventId: l.eventId, label: x.it.name, code: code('BAR') });
          }
        });
        state.cart = []; state.lastOrder = order; save();
        location.hash = '#/listo';
      }, 1300);
    });
  }
  function wireTickets() {
    app.querySelectorAll('[data-redeem]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = state.tickets.filter(function (x) { return x.code === b.dataset.redeem; })[0];
        if (t) { t.used = true; save(); render(); }
      });
    });
    var reset = document.getElementById('reset');
    if (reset) reset.addEventListener('click', function () { state = { cart: [], tickets: [] }; save(); render(); });
  }

  function render() {
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/');
    var r = parts[0] || '', arg = parts[1];
    var html;
    switch (r) {
      case '': html = viewHome(); break;
      case 'cartelera': html = viewCartelera(); break;
      case 'evento': html = viewEvento(arg); break;
      case 'barra': html = viewBarra(arg); break;
      case 'carrito': html = viewCarrito(); break;
      case 'pago': html = viewPago(); break;
      case 'listo': html = viewListo(); break;
      case 'mis-entradas': html = viewMisEntradas(); break;
      default: html = viewNotFound();
    }
    app.innerHTML = html;
    document.querySelectorAll('.nav a').forEach(function (a) {
      if (a.dataset.r === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    wireClock();
    if (r === 'evento' && byId(EVENTS, arg)) wireSelector('ticket', TYPES, function () { return arg; });
    if (r === 'barra') {
      var sel = document.getElementById('bar-ev');
      wireSelector('bar', BAR, function () { return sel.value; });
    }
    if (r === 'carrito') app.querySelectorAll('[data-rm]').forEach(function (b) {
      b.addEventListener('click', function () { state.cart.splice(Number(b.dataset.rm), 1); save(); render(); });
    });
    if (r === 'pago' && document.getElementById('pay')) wirePago();
    if (r === 'listo' || r === 'mis-entradas') wireTickets();
  }

  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); app.focus({ preventScroll: true }); });
  save();
  render();
})();
