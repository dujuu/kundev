// Climas Pingüino (demo de KunDev): el mismo ticket visto por el cliente, por coordinación y por el técnico.
// Todo es ficticio: no hay servidor ni se envían correos; el estado vive en este navegador.
(function () {
  'use strict';

  var app = document.getElementById('app');
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var MIN = 6e4, HORA = 36e5;

  var YO = {
    cliente: { nombre: 'Paula Araya', texto: 'Usted es Paula Araya, de Minimarket La Esquina. Ve solo los tickets de su local.' },
    coordinacion: { nombre: 'Elena Ríos', texto: 'Usted es Elena Ríos, de coordinación. Ve todos los tickets y decide quién los atiende.' },
    tecnico: { nombre: 'Rodrigo Vega', texto: 'Usted es Rodrigo Vega, técnico en terreno. Ve solo los tickets que tiene asignados.' }
  };
  var LOCAL = 'Minimarket La Esquina';
  var TECNICOS = ['Rodrigo Vega', 'Camila Soto', 'Iván Lara'];
  // Plazo para tener el problema resuelto, en horas.
  var URGENCIAS = { alta: { n: 'Alta', h: 4, t: 'No puedo trabajar' }, media: { n: 'Media', h: 24, t: 'Funciona a medias' }, baja: { n: 'Baja', h: 72, t: 'Puede esperar' } };
  var EQUIPOS = ['Vitrina refrigerada', 'Cámara de frío', 'Aire acondicionado', 'Congelador', 'Otro equipo'];
  var ESTADOS = { nuevo: 'Sin asignar', asignado: 'Asignado', curso: 'En curso', listo: 'Resuelto', cerrado: 'Cerrado' };

  var KEY = 'climas-pinguino-demo-v1';
  var st;
  var ui = { filtro: 'abiertos', siguiente: null };

  function inicial() {
    var ahora = Date.now();
    var hace = function (h) { return ahora - h * HORA; };
    var m = function (h, por, x) { return { t: hace(h), por: por, x: x }; };
    var c = function (h, x) { return { t: hace(h), x: x }; };
    return { creado: ahora, sig: 1048, tickets: [
      { id: 1047, cli: 'Panadería Trigal', asunto: 'El aire del local gotea sobre el mesón', eq: 'Aire acondicionado', urg: 'media', est: 'nuevo', tec: '', t: hace(2),
        h: [m(2, 'Luis Pinto', 'Gotea desde la mañana, justo donde atendemos. Pusimos un balde.')] },
      { id: 1046, cli: 'Carnicería Doña Marta', asunto: 'La cámara de frío no baja de 9 grados', eq: 'Cámara de frío', urg: 'alta', est: 'curso', tec: 'Rodrigo Vega', t: hace(5),
        h: [m(5, 'Marta Díaz', 'Tengo toda la carne adentro. Ayer funcionaba bien.'), c(4.8, 'Elena Ríos lo asignó a Rodrigo Vega'), m(4.5, 'Rodrigo Vega', 'Voy saliendo para allá. Mientras tanto, no abra la puerta de la cámara.'), c(4, 'Rodrigo Vega empezó el trabajo')] },
      { id: 1044, cli: LOCAL, asunto: 'Mantención de la vitrina de bebidas', eq: 'Vitrina refrigerada', urg: 'baja', est: 'asignado', tec: 'Rodrigo Vega', t: hace(20),
        h: [m(20, 'Paula Araya', 'Le toca la mantención de cada seis meses. Puede ser cualquier día en la mañana.'), c(18, 'Elena Ríos lo asignó a Rodrigo Vega')] },
      { id: 1043, cli: 'Hostal Mirador', asunto: 'El aire de la habitación 4 no enciende', eq: 'Aire acondicionado', urg: 'media', est: 'asignado', tec: 'Camila Soto', t: hace(22),
        h: [m(22, 'Hugo Tapia', 'El control tiene pilas nuevas y aun así no responde.'), c(21, 'Elena Ríos lo asignó a Camila Soto')] },
      { id: 1039, cli: LOCAL, asunto: 'El congelador de helados hacía mucho ruido', eq: 'Congelador', urg: 'media', est: 'cerrado', tec: 'Camila Soto', t: hace(98),
        h: [m(98, 'Paula Araya', 'Suena como un golpeteo cuando parte el motor.'), c(97, 'Elena Ríos lo asignó a Camila Soto'), m(90, 'Camila Soto', 'Era el ventilador, que estaba suelto. Quedó fijo y sin ruido.'), c(90, 'Camila Soto lo marcó como resuelto'), c(88, 'Paula Araya confirmó y cerró el ticket')] }
    ] };
  }
  function cargar() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      // Pasado un día se parte de nuevo: si no, todos los tickets de ejemplo aparecerían atrasados.
      if (s && Array.isArray(s.tickets) && Date.now() - s.creado < 24 * HORA) return s;
    } catch (e) { /* sin almacenamiento, la demo funciona igual en memoria */ }
    return inicial();
  }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* idem */ } }

  var abierto = function (t) { return t.est !== 'listo' && t.est !== 'cerrado'; };
  var restante = function (t) { return t.t + URGENCIAS[t.urg].h * HORA - Date.now(); };
  var tarde = function (t) { return abierto(t) && restante(t) < 0; };
  var lapso = function (ms) {
    var a = Math.abs(ms);
    if (a < HORA) return Math.max(1, Math.round(a / MIN)) + ' min';
    var h = Math.round(a / HORA);
    return h < 48 ? h + ' h' : Math.round(h / 24) + ' días';
  };
  var hace = function (t) { var d = Date.now() - t; return d < MIN ? 'Recién' : 'Hace ' + lapso(d); };
  function plazo(t) {
    if (!abierto(t)) return '';
    return tarde(t) ? '<span class="tarde">Atrasado ' + lapso(restante(t)) + '</span>' : '<span class="mut">Quedan ' + lapso(restante(t)) + '</span>';
  }
  var estado = function (t) {
    return '<span class="est ' + (t.est === 'nuevo' ? 'nuevo' : abierto(t) ? '' : 'listo') + '">' + ESTADOS[t.est] + '</span>';
  };

  function ruta() {
    var p = location.hash.replace('#/', '').split('/');
    return { rol: YO[p[0]] ? p[0] : 'cliente', id: p[1] || '' };
  }
  function visibles(rol) {
    return st.tickets.filter(function (t) {
      return rol === 'coordinacion' || (rol === 'cliente' ? t.cli === LOCAL : t.tec === YO.tecnico.nombre);
    }).sort(function (a, b) {
      // Primero lo abierto y, dentro de eso, lo que vence antes.
      return (abierto(b) - abierto(a)) || (abierto(a) ? restante(a) - restante(b) : b.t - a.t);
    });
  }
  var FILTROS = {
    abiertos: ['Abiertos', abierto],
    sin: ['Sin asignar', function (t) { return t.est === 'nuevo'; }],
    tarde: ['Atrasados', tarde],
    fin: ['Terminados', function (t) { return !abierto(t); }]
  };

  // ---------- Vistas ----------
  function lista(r) {
    var todos = visibles(r.rol), l = todos, h = '';
    if (r.rol === 'cliente') h += '<a class="btn todo" href="#/cliente/nuevo">Pedir ayuda</a>';
    if (r.rol === 'coordinacion') {
      h += '<div class="filtros" role="group" aria-label="Filtrar tickets">' + Object.keys(FILTROS).map(function (k) {
        return '<button type="button" data-a="filtro" data-v="' + k + '" aria-pressed="' + (ui.filtro === k) + '">' + FILTROS[k][0] + ' (' + todos.filter(FILTROS[k][1]).length + ')</button>';
      }).join('') + '</div>';
      l = todos.filter(FILTROS[ui.filtro][1]);
    }
    if (!l.length) return h + '<p class="lista vacio">' + (r.rol === 'tecnico' ? 'No tiene tickets asignados.' : 'No hay tickets en este grupo.') + '</p>';
    return h + '<ul class="lista">' + l.map(function (t) {
      return '<li><a href="#/' + r.rol + '/' + t.id + '"' + (String(t.id) === r.id ? ' aria-current="true"' : '') + '><b>' + esc(t.asunto) + '</b>' +
        (r.rol === 'cliente' ? '' : '<span class="mut">' + esc(t.cli) + (r.rol === 'coordinacion' && t.tec ? ', con ' + esc(t.tec) : '') + '</span>') +
        '<span class="fila">' + estado(t) + plazo(t) + '</span></a></li>';
    }).join('') + '</ul>';
  }

  function nuevo() {
    return '<h2>¿Qué necesita?</h2><form class="form" id="crear">' +
      '<label>Cuéntelo en una frase<input class="campo" name="asunto" required maxlength="80" placeholder="Por ejemplo: la vitrina no enfría"></label>' +
      '<label>Equipo<select class="campo" name="eq">' + EQUIPOS.map(function (e) { return '<option>' + e + '</option>'; }).join('') + '</select></label>' +
      '<fieldset class="urg"><legend>¿Qué tan urgente es?</legend>' + Object.keys(URGENCIAS).map(function (k) {
        var u = URGENCIAS[k];
        return '<label><input type="radio" name="urg" value="' + k + '"' + (k === 'media' ? ' checked' : '') + '><span><b>' + u.n + '</b><small>' + u.t + '</small><small>Plazo: ' + u.h + ' h</small></span></label>';
      }).join('') + '</fieldset>' +
      '<label>Detalle<textarea class="campo" name="detalle" required maxlength="600" placeholder="Desde cuándo pasa y qué ha probado"></textarea></label>' +
      '<div><button class="btn">Enviar</button></div></form>';
  }

  // Lo que puede hacer cada rol según el estado: el sistema solo ofrece el paso que corresponde.
  function accion(t, rol) {
    var paso = ui.siguiente && ui.siguiente.id === t.id ? ui.siguiente : null;
    if (paso) return '<div class="accion"><p>' + paso.x + '</p><a class="btn" href="#/' + paso.rol + '/' + t.id + '">' + paso.b + '</a></div>';
    if (rol === 'coordinacion' && abierto(t)) {
      return '<form class="accion" id="asignar"><div><label for="tec">' + (t.tec ? 'Cambiar técnico' : 'Asignar técnico') + '</label><select class="campo" id="tec">' + TECNICOS.map(function (n) {
        var k = st.tickets.filter(function (x) { return x.tec === n && abierto(x); }).length;
        return '<option value="' + n + '"' + (t.tec === n ? ' selected' : '') + '>' + n + ' (' + (k === 1 ? '1 abierto' : k + ' abiertos') + ')</option>';
      }).join('') + '</select></div><button class="btn">' + (t.tec ? 'Cambiar' : 'Asignar') + '</button></form>';
    }
    if (rol === 'tecnico' && t.est === 'asignado') return '<div class="accion"><button type="button" class="btn" data-a="empezar">Empezar el trabajo</button></div>';
    if (rol === 'tecnico' && t.est === 'curso') return '<div class="accion"><button type="button" class="btn" data-a="resolver">Marcar como resuelto</button></div>';
    if (rol === 'cliente' && t.est === 'listo') return '<div class="accion"><p>' + esc(t.tec) + ' marcó el problema como resuelto. ¿Quedó funcionando?</p><button type="button" class="btn" data-a="cerrar">Sí, cerrar</button><button type="button" class="btn claro" data-a="reabrir">No, sigue igual</button></div>';
    return '';
  }
  function detalle(t, rol) {
    var d = '<h2>' + esc(t.asunto) + '</h2><dl class="datos">' +
      [['Ticket', t.id], ['Estado', estado(t)], ['Técnico', esc(t.tec || 'Por asignar')], [abierto(t) ? 'Plazo' : 'Urgencia', plazo(t) || URGENCIAS[t.urg].n]].map(function (x) {
        return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>';
      }).join('') + '</dl>' + accion(t, rol) + '<ol class="hist" aria-label="Historial">' + t.h.map(function (e) {
        if (!e.por) return '<li class="cambio">' + esc(e.x) + '. ' + hace(e.t) + '</li>';
        return '<li class="msj' + (e.por === YO[rol].nombre ? ' mio' : '') + '"><p><b>' + esc(e.por) + '</b>, ' + hace(e.t).toLowerCase() + '</p><p>' + esc(e.x) + '</p></li>';
      }).join('') + '</ol>';
    if (t.est !== 'cerrado') d += '<form class="resp" id="responder"><label>' + (rol === 'cliente' ? 'Escribir al equipo' : 'Responder al cliente') +
      '<textarea class="campo" name="x" required maxlength="600"></textarea></label><button class="btn claro">Enviar mensaje</button></form>';
    return d;
  }

  function dibujar(foco) {
    var r = ruta(), l = visibles(r.rol), pedido = r.id !== '';
    var t = l.filter(function (x) { return String(x.id) === r.id; })[0];
    var conDetalle = r.id === 'nuevo' && r.rol === 'cliente';
    // En pantallas anchas siempre hay algo abierto a la derecha: el primero de la lista.
    if (!t && !conDetalle) t = (r.rol === 'coordinacion' ? l.filter(FILTROS[ui.filtro][1]) : l)[0];
    if (t && !pedido) r.id = String(t.id);
    var cuerpo = conDetalle ? nuevo() : t ? detalle(t, r.rol) : '<p class="vacio">Elija un ticket de la lista.</p>';
    app.innerHTML = '<h1>' + { cliente: 'Mis tickets', coordinacion: 'Todos los tickets', tecnico: 'Mi trabajo' }[r.rol] + '</h1><p class="quien">' + YO[r.rol].texto + '</p>' +
      '<div class="panel' + (pedido && (t || conDetalle) ? ' abierto' : '') + '"><div class="col">' + lista(r) + '</div>' +
      '<section class="caja" id="caja" tabindex="-1" aria-label="' + (conDetalle ? 'Ticket nuevo' : t ? 'Ticket ' + t.id : 'Ticket') + '"' + (t ? ' data-id="' + t.id + '"' : '') + '><a class="volver" href="#/' + r.rol + '">Volver a la lista</a>' + cuerpo + '</section></div>';
    document.querySelectorAll('.nav a').forEach(function (x) {
      if (x.dataset.r === r.rol) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
    });
    document.title = (conDetalle ? 'Ticket nuevo' : t && pedido ? 'Ticket ' + t.id : 'Tickets') + ', Climas Pingüino (demo de KunDev)';
    if (foco) document.getElementById('caja').focus({ preventScroll: true });
  }

  var reloj;
  function avisar(m) {
    var a = document.getElementById('aviso');
    a.textContent = m; a.classList.add('on');
    clearTimeout(reloj); reloj = setTimeout(function () { a.classList.remove('on'); a.textContent = ''; }, 4500);
  }
  function actual() {
    var id = document.getElementById('caja').dataset.id;
    return st.tickets.filter(function (t) { return String(t.id) === id; })[0];
  }
  function cambio(t, est, x, aviso) {
    t.est = est;
    t.h.push({ t: Date.now(), x: x });
    ui.siguiente = null;
    avisar(aviso);
  }

  // ---------- Eventos ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]');
    if (!b) return;
    var a = b.dataset.a;
    if (a === 'filtro') {
      ui.filtro = b.dataset.v;
      if (ruta().id) { location.hash = '#/coordinacion'; return; }
      dibujar();
      app.querySelector('[data-v="' + ui.filtro + '"]').focus();
      return;
    }
    var t = actual();
    if (a === 'empezar') cambio(t, 'curso', t.tec + ' empezó el trabajo', 'El cliente ya ve que está en curso');
    if (a === 'resolver') {
      cambio(t, 'listo', t.tec + ' lo marcó como resuelto', 'Marcado como resuelto');
      if (t.cli === LOCAL) ui.siguiente = { id: t.id, rol: 'cliente', x: 'Falta que la clienta confirme que quedó funcionando.', b: 'Verlo como cliente' };
    }
    if (a === 'cerrar') cambio(t, 'cerrado', YO.cliente.nombre + ' confirmó y cerró el ticket', 'Ticket cerrado');
    if (a === 'reabrir') cambio(t, 'curso', YO.cliente.nombre + ' avisó que el problema sigue', 'Le avisamos a ' + t.tec);
    guardar(); dibujar(true);
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, rol = ruta().rol, t;
    if (f.id === 'crear') {
      var asunto = f.elements.asunto.value.trim(), det = f.elements.detalle.value.trim();
      if (!asunto || !det) { avisar('Complete la frase y el detalle'); return; }
      t = { id: st.sig++, cli: LOCAL, asunto: asunto, eq: f.elements.eq.value, urg: f.elements.urg.value, est: 'nuevo', tec: '', t: Date.now(),
        h: [{ t: Date.now(), por: YO.cliente.nombre, x: det + '\nEquipo: ' + f.elements.eq.value }] };
      st.tickets.push(t);
      ui.siguiente = { id: t.id, rol: 'coordinacion', x: 'Recibimos su ticket. En la demo, ahora le toca a coordinación.', b: 'Verlo como coordinación' };
      ui.filtro = 'abiertos';
      guardar(); avisar('Ticket ' + t.id + ' enviado');
      location.hash = '#/cliente/' + t.id;
      return;
    }
    t = actual();
    if (f.id === 'asignar') {
      var n = document.getElementById('tec').value;
      if (n === t.tec) { avisar('Ya lo tiene ' + n); return; }
      cambio(t, 'asignado', YO.coordinacion.nombre + ' lo asignó a ' + n, 'Asignado a ' + n);
      t.tec = n;
      if (n === YO.tecnico.nombre) ui.siguiente = { id: t.id, rol: 'tecnico', x: 'Rodrigo ya lo tiene en su lista.', b: 'Verlo como técnico' };
    }
    if (f.id === 'responder') {
      var x = f.elements.x.value.trim();
      if (!x) return;
      t.h.push({ t: Date.now(), por: YO[rol].nombre, x: x });
      avisar('Mensaje enviado');
    }
    guardar(); dibujar(true);
  });
  document.getElementById('reiniciar').addEventListener('click', function () {
    st = inicial(); ui = { filtro: 'abiertos', siguiente: null };
    guardar(); avisar('Volvieron los datos iniciales');
    if (location.hash === '#/cliente') dibujar(); else location.hash = '#/cliente';
  });
  window.addEventListener('hashchange', function () {
    var r = ruta();
    // El paso siguiente ya se cumplió cuando se llega al rol que lo muestra.
    if (ui.siguiente && ui.siguiente.rol === r.rol) ui.siguiente = null;
    dibujar();
    window.scrollTo(0, 0);
    (r.id ? document.getElementById('caja') : app).focus({ preventScroll: true });
  });

  st = cargar();
  dibujar();
})();
