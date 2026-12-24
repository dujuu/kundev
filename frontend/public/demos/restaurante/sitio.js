// Sal y Brasa (demo): menú móvil, pestañas de la carta con enlace directo, galería ampliable y reserva simulada.
(function () {
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
    });
  }
  // Marca la página actual en el menú.
  var page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(function (a) {
    if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
  });

  // Carta: cada pestaña tiene su #ancla, así "Ver platos" de la portada abre la categoría correcta.
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role=tab]'));
  if (tabs.length) {
    var show = function (id, focus) {
      var found = tabs.some(function (t) { return t.getAttribute('aria-controls') === id; });
      if (!found) id = tabs[0].getAttribute('aria-controls');
      tabs.forEach(function (t) {
        var on = t.getAttribute('aria-controls') === id;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        if (on && focus) t.focus();
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        var id = t.getAttribute('aria-controls');
        history.replaceState(null, '', '#' + id);
        show(id);
      });
      t.addEventListener('keydown', function (ev) {
        var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length];
        history.replaceState(null, '', '#' + n.getAttribute('aria-controls'));
        show(n.getAttribute('aria-controls'), true);
      });
    });
    show(location.hash.slice(1));
    window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
  }

  // Galería: la foto se amplía en un <dialog>.
  var box = document.getElementById('lightbox');
  if (box && box.showModal) {
    var img = box.querySelector('img');
    document.querySelectorAll('.g').forEach(function (g) {
      g.addEventListener('click', function () {
        img.src = g.dataset.full; img.alt = g.querySelector('img').alt; box.showModal();
      });
    });
    box.querySelector('.close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (ev) { if (ev.target === box) box.close(); });
  }

  // Reserva: valida y muestra la confirmación. No se envía nada a ningún servidor.
  var form = document.getElementById('reserva');
  if (form) {
    var dia = form.elements.dia;
    var hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
    dia.min = hoy.toISOString().slice(0, 10);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = document.getElementById('err');
      var ok = document.getElementById('ok');
      if (!form.checkValidity()) { err.hidden = false; ok.hidden = true; return; }
      err.hidden = true;
      var f = new Date(dia.value + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
      var p = form.elements.personas.value;
      ok.textContent = 'Listo, ' + form.elements.nombre.value.trim() + ': mesa para ' + p + (p === '1' ? ' persona' : ' personas') +
        ' el ' + f + ' a las ' + form.elements.hora.value + '. Demo: no se guardó ninguna reserva ni se envió un correo.';
      ok.hidden = false;
    });
  }
})();
