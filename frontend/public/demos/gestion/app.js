// Doña Tuerca (demo de KunDev): punto de venta, inventario y reportes que comparten los mismos datos.
// Todo es ficticio: no hay servidor, no se emiten boletas y el estado vive en este navegador.
(function () {
  'use strict';

  var app = document.getElementById('app');
  var CLP = function (n) { return '$' + Math.round(n).toLocaleString('es-CL'); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // min: cuando el stock llega a este número, hay que reponer. rep: cuánto se pide cada vez.
  var PRODUCTOS = [
    { id: 'cemento', n: 'Cemento 25 kg', cat: 'Construcción', p: 5490, c: 4100, s: 7, min: 5, rep: 40 },
    { id: 'pintura', n: 'Pintura blanca 4 L', cat: 'Pinturas', p: 18990, c: 13200, s: 11, min: 4, rep: 12 },
    { id: 'tornillos', n: 'Tornillos, caja 100 un.', cat: 'Fijaciones', p: 2990, c: 1650, s: 34, min: 10, rep: 40 },
    { id: 'guantes', n: 'Guantes de trabajo', cat: 'Seguridad', p: 3490, c: 1900, s: 3, min: 6, rep: 24 },
    { id: 'brocha', n: 'Brocha 3 pulgadas', cat: 'Pinturas', p: 2490, c: 1300, s: 18, min: 6, rep: 20 },
    { id: 'silicona', n: 'Silicona transparente', cat: 'Sellantes', p: 3990, c: 2300, s: 14, min: 6, rep: 24 },
    { id: 'ampolleta', n: 'Ampolleta LED 9 W', cat: 'Electricidad', p: 1990, c: 990, s: 42, min: 15, rep: 50 },
    { id: 'cable', n: 'Cable eléctrico, 10 m', cat: 'Electricidad', p: 8990, c: 6100, s: 9, min: 4, rep: 12 },
    { id: 'llave', n: 'Llave de paso 1/2', cat: 'Gasfitería', p: 6490, c: 4200, s: 0, min: 3, rep: 10 },
    { id: 'martillo', n: 'Martillo carpintero', cat: 'Herramientas', p: 9990, c: 6400, s: 8, min: 2, rep: 6 },
    { id: 'taladro', n: 'Taladro percutor', cat: 'Herramientas', p: 54990, c: 41000, s: 6, min: 1, rep: 3 },
    { id: 'escalera', n: 'Escalera de aluminio', cat: 'Herramientas', p: 62990, c: 47500, s: 4, min: 1, rep: 2 }
  ];
  // Ventas de los seis días anteriores: [días atrás, hora, { producto: cantidad }, pago]. El taladro y la
  // escalera no aparecen a propósito: son los productos que no rotan en el reporte.
  var HISTORIA = [
    [6, 10, { cemento: 6, tornillos: 2 }, 'Débito'], [6, 16, { ampolleta: 4 }, 'Efectivo'],
    [5, 11, { pintura: 2, brocha: 3 }, 'Crédito'], [5, 17, { silicona: 2 }, 'Efectivo'],
    [4, 9, { cemento: 10, guantes: 4 }, 'Débito'], [4, 12, { cable: 1, ampolleta: 3 }, 'Débito'],
    [3, 13, { llave: 3, silicona: 1 }, 'Efectivo'],
    [2, 10, { pintura: 3, brocha: 2 }, 'Débito'], [2, 15, { martillo: 1, tornillos: 3 }, 'Crédito'],
    [1, 9, { cemento: 8 }, 'Débito'], [1, 12, { guantes: 3, tornillos: 2 }, 'Efectivo'], [1, 18, { cable: 1, ampolleta: 6 }, 'Débito']
  ];
  var prod = function (id) { return PRODUCTOS.filter(function (p) { return p.id === id; })[0]; };
  var hoy0 = function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  var haceDias = function (n, h) { var d = hoy0(); d.setDate(d.getDate() - n); if (h) d.setHours(h); return d; };
  var claveDia = function (t) { var d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };

  var KEY = 'dona-tuerca-demo-v1';
  var st;
  // Vista actual y lo que se está haciendo en ella: no se guarda.
  var ui = { q: '', cat: '', contar: '', ultima: null };

  function inicial() {
    var s = { dia: claveDia(Date.now()), stock: {}, ventas: [], movs: [], carro: {}, pago: 'Débito' };
    PRODUCTOS.forEach(function (p) { s.stock[p.id] = p.s; });
    HISTORIA.forEach(function (h) {
      var t = haceDias(h[0], h[1]).getTime();
      s.ventas.push({ t: t, items: h[2], pago: h[3] });
      Object.keys(h[2]).forEach(function (id) { s.movs.push({ t: t, id: id, d: -h[2][id], por: 'Venta' }); });
    });
    return s;
  }
  function cargar() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      // Otro día se parte de nuevo, para que "los últimos 7 días" nunca quede vacío.
      if (s && s.dia === claveDia(Date.now()) && s.stock && s.ventas && s.movs && s.carro) return s;
    } catch (e) { /* sin almacenamiento, la demo funciona igual en memoria */ }
    return inicial();
  }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* idem */ } }

  var bajo = function (p) { return st.stock[p.id] <= p.min; };
  var totalDe = function (items, campo) {
    return Object.keys(items).reduce(function (a, id) { return a + prod(id)[campo] * items[id]; }, 0);
  };
  var unidades = function (n) { return n + (n === 1 ? ' unidad' : ' unidades'); };

  var reloj;
  function avisar(m) {
    var a = document.getElementById('aviso');
    a.textContent = m; a.classList.add('on');
    clearTimeout(reloj); reloj = setTimeout(function () { a.classList.remove('on'); a.textContent = ''; }, 4500);
  }

  // ---------- Vender ----------
  function listaProductos() {
    var q = ui.q.trim().toLowerCase();
    var l = PRODUCTOS.filter(function (p) { return (!ui.cat || p.cat === ui.cat) && p.n.toLowerCase().indexOf(q) >= 0; });
    if (!l.length) return '<p class="vacio">No hay productos con ese nombre. Pruebe con otra palabra o elija todas las categorías.</p>';
    return '<ul class="prods">' + l.map(function (p) {
      var libre = st.stock[p.id] - (st.carro[p.id] || 0);
      var txt = st.stock[p.id] === 0 ? 'Sin stock' : libre === 0 ? 'Ya agregó todo el stock' : libre <= p.min ? 'Quedan ' + libre : libre + ' en stock';
      return '<li><button type="button" class="prod" data-a="agregar" data-id="' + p.id + '"' + (libre ? '' : ' disabled') + '>' +
        '<b>' + esc(p.n) + '</b><span class="precio">' + CLP(p.p) + '</span><span class="' + (libre <= p.min ? 'bajo' : 'mut') + '">' + txt + '</span></button></li>';
    }).join('') + '</ul>';
  }
  function ticket() {
    var ids = Object.keys(st.carro);
    var h = '<h2>Venta actual</h2>';
    if (!ids.length) {
      h += '<p class="vacio">Elija un producto para empezar. Pruebe con tres sacos de cemento y vea qué pasa con el inventario.</p>';
      if (ui.ultima) h += '<div class="hecha"><p><b>Venta registrada por ' + CLP(ui.ultima.total) + '.</b> ' + esc(ui.ultima.nota) + '</p><p><a href="#/inventario">Ver el inventario</a></p></div>';
      return h;
    }
    h += '<ul>' + ids.map(function (id) {
      var p = prod(id), n = st.carro[id];
      return '<li class="linea"><b>' + esc(p.n) + '</b><button type="button" class="texto" style="min-height:0" data-a="quitar" data-id="' + id + '" aria-label="Quitar ' + esc(p.n) + '">Quitar</button>' +
        '<div class="cant"><button type="button" data-a="menos" data-id="' + id + '" aria-label="Quitar una unidad de ' + esc(p.n) + '">−</button><span>' + n + '</span>' +
        '<button type="button" data-a="mas" data-id="' + id + '" aria-label="Agregar una unidad de ' + esc(p.n) + '"' + (n >= st.stock[id] ? ' disabled' : '') + '>+</button></div>' +
        '<span class="sub">' + CLP(p.p * n) + '</span></li>';
    }).join('') + '</ul>';
    h += '<p class="total"><span>Total</span><strong>' + CLP(totalDe(st.carro, 'p')) + '</strong></p>';
    h += '<fieldset class="pago"><legend>Forma de pago</legend>' + ['Débito', 'Crédito', 'Efectivo'].map(function (f) {
      return '<label><input type="radio" name="pago" value="' + f + '"' + (st.pago === f ? ' checked' : '') + '><span>' + f + '</span></label>';
    }).join('') + '</fieldset>';
    return h + '<button type="button" class="btn cobrar" data-a="cobrar">Registrar venta</button>';
  }
  function vistaVender() {
    var cats = PRODUCTOS.map(function (p) { return p.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
    var n = Object.keys(st.carro).reduce(function (a, id) { return a + st.carro[id]; }, 0);
    return '<div class="cab"><div><h1>Vender</h1></div></div><div class="vender"><div>' +
      '<div class="filtros"><input class="campo" id="q" type="search" placeholder="Buscar producto" aria-label="Buscar producto" value="' + esc(ui.q) + '">' +
      '<select class="campo" id="cat" aria-label="Categoría"><option value="">Todas las categorías</option>' + cats.map(function (c) {
        return '<option' + (c === ui.cat ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select></div><div id="lista">' + listaProductos() + '</div>' +
      (n ? '<button type="button" class="btn ir-total" data-a="ir-total"><span>Ver venta (' + n + ')</span><span>' + CLP(totalDe(st.carro, 'p')) + '</span></button>' : '') +
      '</div><section class="ticket" id="ticket" aria-label="Venta actual" tabindex="-1">' + ticket() + '</section></div>';
  }
  function cobrar() {
    var items = st.carro, t = Date.now(), total = totalDe(items, 'p');
    var antes = PRODUCTOS.filter(bajo).map(function (p) { return p.id; });
    Object.keys(items).forEach(function (id) {
      st.stock[id] -= items[id];
      st.movs.push({ t: t, id: id, d: -items[id], por: 'Venta' });
    });
    st.ventas.push({ t: t, items: items, pago: st.pago });
    st.carro = {};
    var nuevos = PRODUCTOS.filter(function (p) { return bajo(p) && antes.indexOf(p.id) < 0; });
    ui.ultima = { total: total, nota: nuevos.length
      ? 'Hay que reponer: ' + nuevos.map(function (p) { return p.n + ' (quedan ' + st.stock[p.id] + ')'; }).join(', ') + '.'
      : 'El stock ya se descontó.' };
  }

  // ---------- Inventario ----------
  function vistaInventario() {
    var falta = PRODUCTOS.filter(bajo);
    var h = '<div class="cab"><div><h1>Inventario</h1><p>El stock baja solo con cada venta. Si lo que hay en el estante no coincide, registre un conteo y queda anotado.</p></div></div>';
    h += falta.length ? '<section class="reponer" aria-labelledby="t-rep"><h2 id="t-rep">Hay que reponer ' + (falta.length === 1 ? 'un producto' : falta.length + ' productos') + '</h2><ul>' + falta.map(function (p) {
      return '<li><span><b>' + esc(p.n) + '</b>, ' + (st.stock[p.id] ? 'quedan ' + st.stock[p.id] : 'sin stock') + '</span><button type="button" class="btn" data-a="reponer" data-id="' + p.id + '" aria-label="Recibir ' + p.rep + ' de ' + esc(p.n) + '">Recibir ' + p.rep + '</button></li>';
    }).join('') + '</ul></section>' : '<p class="hecha" style="margin:0 0 24px">Todo está sobre el mínimo. No hay nada que reponer.</p>';
    h += '<table><caption class="sr">Stock por producto</caption><thead><tr><th scope="col">Producto</th><th scope="col">Stock</th><th scope="col" class="n solo-ancho">Mínimo</th><th scope="col" class="n solo-ancho">Precio</th><th scope="col"><span class="sr">Acciones</span></th></tr></thead><tbody>';
    PRODUCTOS.forEach(function (p) {
      var n = st.stock[p.id], tope = Math.max(p.min + p.rep, n);
      h += '<tr><td><b>' + esc(p.n) + '</b><small>' + p.cat + '</small></td><td' + (bajo(p) ? ' class="bajo"' : '') + '>' + n + (bajo(p) ? ', reponer' : '') +
        '<span class="nivel' + (bajo(p) ? ' bajo-n' : '') + '" aria-hidden="true"><i style="width:' + Math.round(n / tope * 100) + '%"></i></span></td>' +
        '<td class="n solo-ancho">' + p.min + '</td><td class="n solo-ancho">' + CLP(p.p) + '</td>' +
        '<td><div class="acc"><button type="button" class="btn claro" data-a="contar" data-id="' + p.id + '" aria-expanded="' + (ui.contar === p.id) + '" aria-label="Contar ' + esc(p.n) + '">Contar</button></div></td></tr>';
      if (ui.contar === p.id) h += '<tr class="fila-conteo"><td colspan="5"><form class="conteo" data-id="' + p.id + '"><div><label for="contado">¿Cuántos hay en el estante?</label><br><input class="campo" id="contado" type="number" min="0" max="9999" step="1" required value="' + n + '"></div><button class="btn">Guardar conteo</button><button type="button" class="btn claro" data-a="cancelar" data-id="' + p.id + '">Cancelar</button></form></td></tr>';
    });
    h += '</tbody></table><section class="sec"><h2>Últimos movimientos</h2><p>Cada cambio de stock queda con fecha y motivo.</p><table><caption class="sr">Movimientos de stock</caption><thead><tr><th scope="col">Producto</th><th scope="col">Motivo</th><th scope="col" class="n">Cambio</th><th scope="col" class="n">Fecha</th></tr></thead><tbody>' +
      st.movs.slice(-8).reverse().map(function (m) {
        return '<tr><td>' + esc(prod(m.id).n) + '</td><td>' + m.por + '</td><td class="n">' + (m.d > 0 ? '+' : m.d < 0 ? '−' : '') + Math.abs(m.d) + '</td><td class="n">' + fechaHora(m.t) + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    return h;
  }
  function fechaHora(t) {
    var d = new Date(t), h = d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
    return (claveDia(t) === claveDia(Date.now()) ? 'Hoy' : claveDia(t) === claveDia(haceDias(1)) ? 'Ayer' : d.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })) + ', ' + h;
  }

  // ---------- Reportes ----------
  function vistaReportes() {
    var desde = haceDias(6).getTime(), vs = st.ventas.filter(function (v) { return v.t >= desde; });
    var total = 0, costo = 0, cant = {};
    vs.forEach(function (v) {
      total += totalDe(v.items, 'p'); costo += totalDe(v.items, 'c');
      Object.keys(v.items).forEach(function (id) { cant[id] = (cant[id] || 0) + v.items[id]; });
    });
    var dias = [6, 5, 4, 3, 2, 1, 0].map(function (n) {
      var d = haceDias(n), k = claveDia(d);
      return { hoy: n === 0, n: n === 0 ? 'Hoy' : d.toLocaleDateString('es-CL', { weekday: 'long' }).replace(/^./, function (c) { return c.toUpperCase(); }),
        v: vs.filter(function (v) { return claveDia(v.t) === k; }).reduce(function (a, v) { return a + totalDe(v.items, 'p'); }, 0) };
    });
    var max = Math.max.apply(null, dias.map(function (d) { return d.v; })) || 1;
    var top = Object.keys(cant).sort(function (a, b) { return prod(b).p * cant[b] - prod(a).p * cant[a]; }).slice(0, 5);
    var quietos = PRODUCTOS.filter(function (p) { return !cant[p.id] && st.stock[p.id] > 0; });
    var parada = quietos.reduce(function (a, p) { return a + p.c * st.stock[p.id]; }, 0);
    var h = '<div class="cab"><div><h1>Reportes</h1><p>Últimos 7 días, contando las ventas que acaba de registrar.</p></div></div>' +
      '<dl class="cifras"><div><dt>Ventas</dt><dd>' + CLP(total) + '<small>en ' + vs.length + ' ventas</small></dd></div>' +
      '<div><dt>Venta promedio</dt><dd>' + CLP(total / vs.length) + '</dd></div>' +
      '<div><dt>Margen</dt><dd>' + CLP(total - costo) + '<small>' + Math.round((total - costo) / total * 100) + ' % de lo vendido, sin otros gastos</small></dd></div></dl>' +
      '<div class="dos"><section><h2>Ventas por día</h2><ul class="barras">' + dias.map(function (d) {
        return '<li' + (d.hoy ? ' class="hoy"' : '') + '><span>' + d.n + '</span><span class="b" aria-hidden="true"><i style="width:' + (d.v / max * 100).toFixed(1) + '%"></i></span><span>' + CLP(d.v) + '</span></li>';
      }).join('') + '</ul></section><section><h2>Lo que más vendió</h2><table style="margin-top:14px"><caption class="sr">Productos con más ventas</caption><thead><tr><th scope="col">Producto</th><th scope="col" class="n">Unidades</th><th scope="col" class="n">Total</th></tr></thead><tbody>' +
      top.map(function (id) { return '<tr><td>' + esc(prod(id).n) + '</td><td class="n">' + cant[id] + '</td><td class="n">' + CLP(prod(id).p * cant[id]) + '</td></tr>'; }).join('') + '</tbody></table></section></div>';
    if (quietos.length) h += '<section class="parada"><h2>Tiene ' + CLP(parada) + ' en productos sin ventas esta semana</h2><p>Es lo que pagó por ellos. Antes de volver a comprar, conviene moverlos.</p><ul>' + quietos.map(function (p) {
      return '<li><span>' + esc(p.n) + ', ' + unidades(st.stock[p.id]) + '</span><b>' + CLP(p.c * st.stock[p.id]) + '</b></li>';
    }).join('') + '</ul></section>';
    return h;
  }

  // ---------- Dibujo y eventos ----------
  var VISTAS = { vender: vistaVender, inventario: vistaInventario, reportes: vistaReportes };
  var TITULOS = { vender: 'Vender', inventario: 'Inventario', reportes: 'Reportes' };
  var ruta = function () { var r = location.hash.replace('#/', ''); return VISTAS[r] ? r : 'vender'; };

  function dibujar() {
    var r = ruta(), f = document.activeElement, a = f && f.dataset ? f.dataset.a : '', id = a ? f.dataset.id : '';
    app.innerHTML = VISTAS[r]();
    document.querySelectorAll('.nav a').forEach(function (x) {
      if (x.dataset.r === r) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
    });
    var n = PRODUCTOS.filter(bajo).length, b = document.getElementById('alertas');
    b.hidden = !n; b.innerHTML = n + '<span class="sr"> por reponer</span>';
    document.title = TITULOS[r] + ', Doña Tuerca (demo de KunDev)';
    // Al redibujar se pierde el foco: se devuelve al mismo control o, si ya no está, a la sección.
    if (a) {
      var igual = app.querySelector('[data-a="' + a + '"]' + (id ? '[data-id="' + id + '"]' : '') + ':not([disabled])');
      (igual || (r === 'vender' ? document.getElementById('ticket') : app)).focus({ preventScroll: true });
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]');
    if (!b) return;
    var id = b.dataset.id, p = id && prod(id), a = b.dataset.a;
    if (a === 'ir-total') { document.getElementById('ticket').scrollIntoView(); document.getElementById('ticket').focus({ preventScroll: true }); return; }
    if (a === 'agregar' || a === 'mas') {
      if ((st.carro[id] || 0) < st.stock[id]) st.carro[id] = (st.carro[id] || 0) + 1;
      ui.ultima = null;
      if (a === 'agregar') avisar(p.n + ': ' + st.carro[id] + ' en la venta');
    } else if (a === 'menos') { if (--st.carro[id] <= 0) delete st.carro[id]; }
    else if (a === 'quitar') delete st.carro[id];
    else if (a === 'cobrar') { cobrar(); avisar('Venta registrada por ' + CLP(ui.ultima.total)); }
    else if (a === 'reponer') {
      st.stock[id] += p.rep;
      st.movs.push({ t: Date.now(), id: id, d: p.rep, por: 'Compra recibida' });
      avisar(p.n + ': ahora hay ' + st.stock[id]);
    } else if (a === 'contar') ui.contar = ui.contar === id ? '' : id;
    else if (a === 'cancelar') ui.contar = '';
    guardar(); dibujar();
    if (a === 'contar' && ui.contar) { var c = document.getElementById('contado'); c.focus(); c.select(); }
    if (a === 'cancelar') app.querySelector('[data-a="contar"][data-id="' + id + '"]').focus();
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = e.target.dataset.id, n = parseInt(document.getElementById('contado').value, 10);
    if (!(n >= 0)) return;
    var d = n - st.stock[id];
    st.stock[id] = n;
    // El conteo nunca deja en la venta abierta más unidades de las que hay.
    if (st.carro[id] > n) { if (n) st.carro[id] = n; else delete st.carro[id]; }
    st.movs.push({ t: Date.now(), id: id, d: d, por: 'Conteo' });
    ui.contar = '';
    avisar(d === 0 ? 'El conteo coincide con el sistema' : 'Conteo guardado, ' + (d > 0 ? 'sobraban ' : 'faltaban ') + Math.abs(d));
    guardar(); dibujar();
    app.querySelector('[data-a="contar"][data-id="' + id + '"]').focus();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') ui.q = e.target.value;
    else if (e.target.id === 'cat') ui.cat = e.target.value;
    else if (e.target.name === 'pago') { st.pago = e.target.value; guardar(); return; }
    else return;
    document.getElementById('lista').innerHTML = listaProductos();
  });
  document.getElementById('reiniciar').addEventListener('click', function () {
    st = inicial(); ui = { q: '', cat: '', contar: '', ultima: null };
    guardar(); dibujar(); avisar('Volvieron los datos iniciales');
  });
  window.addEventListener('hashchange', function () { ui.contar = ''; dibujar(); window.scrollTo(0, 0); app.focus({ preventScroll: true }); });

  st = cargar();
  dibujar();
})();
