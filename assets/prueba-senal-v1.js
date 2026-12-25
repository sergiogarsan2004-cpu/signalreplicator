/* «Pega tu señal»: pide la lectura y la dibuja. Sale de cloud/portada/prueba-senal.js.
   Todo se escribe con textContent: lo que venga del mensaje nunca se interpreta como HTML. */
(function () {
  "use strict";
  var D = JSON.parse(document.getElementById("lector-datos").textContent), F = D.f;
  var API = window.SR_LEER || "https://xray.signalreplicator.com/api/leer";
  var form = document.getElementById("f-lector"), caja = document.getElementById("senal"),
      ficha = document.getElementById("ficha"), boton = form.querySelector(".leer"),
      muestras = form.querySelectorAll("[data-caso]"), turno = 0, ultimo = null;

  function frase(k, v) { return F[k].replace(/\{(\w+)\}/g, function (_, n) { return v[n]; }); }
  // Los precios se escriben como los escribe el canal: con punto y sin separador de miles.
  function num(n) { return String(+n.toFixed(6)); }
  // Un par de divisas se escribe con cuatro decimales (dos con el yen) y se mide en pips; el oro, los
  // índices y las criptos no tienen un pip que signifique lo mismo en todas partes: van en precio.
  var DIVISAS = /^(?:EUR|GBP|USD|JPY|CHF|CAD|AUD|NZD|SGD|NOK|SEK|PLN|HUF|CZK|TRY|ZAR|MXN|CNH|HKD|DKK){2}$/;
  function pip(m) { return !DIVISAS.test(m || "") ? 0 : /JPY|HUF/.test(m) ? 0.01 : 0.0001; }
  function dista(n, m) { var p = pip(m); return p ? num(+(n / p).toFixed(1)) + " pips" : num(n); }
  // Todos los precios de una señal, con los mismos decimales: 1.0920 junto a 1.0955.
  function decimales(r) {
    var p = pip(r.mercado);
    return Math.max.apply(null, [p === 0.0001 ? 4 : p ? 2 : 0].concat(r.objetivos.map(function (o) { return o.precio; }).concat(r.entrada || 0, r.stop || 0)
      .map(function (n) { return (num(n).split(".")[1] || "").length; })));
  }
  function veces(n) { return n.toLocaleString(D.idioma, { maximumFractionDigits: 1 }); }
  function el(tag, clase, texto) {
    var x = document.createElement(tag);
    if (clase) x.className = clase;
    if (texto != null) x.textContent = texto;
    return x;
  }

  /* La escala: stop, entrada y objetivos a su distancia real. Si dos quedan pegados se separan
     las etiquetas, no las marcas, y una línea une cada etiqueta con la suya. */
  function escala(r) {
    var niveles = r.objetivos.map(function (o, i) {
      return { p: o.precio, c: "sube", q: r.objetivos.length > 1 ? frase("objetivo", { n: i + 1 }) : F.objetivo1,
               g: o.distancia == null ? "" : frase("gana", { d: dista(o.distancia, r.mercado) }) + (o.veces == null ? "" : ", " + (veces(o.veces) === "1" ? F.igual : frase("veces", { v: veces(o.veces) }))) };
    });
    if (r.entrada != null) niveles.push({ p: r.entrada, c: "entra", q: F.entrada, g: "" });
    if (r.stop != null) niveles.push({ p: r.stop, c: "para", q: F.stop, g: r.riesgo == null ? "" : frase("arriesga", { d: dista(r.riesgo, r.mercado) }) });
    if (!niveles.length) return null;
    var dec = decimales(r);
    niveles.sort(function (a, b) { return b.p - a.p; });
    var estrecho = window.matchMedia("(max-width:480px)").matches, hueco = 52, margen = 24,
        alto = Math.max(230, (niveles.length - 1) * hueco * 1.12 + margen * 2),
        max = niveles[0].p, min = niveles[niveles.length - 1].p, rango = (max - min) || 1, x = estrecho ? 14 : 20;
    niveles.forEach(function (n) { n.y = n.t = margen + (max - n.p) / rango * (alto - margen * 2); });
    var i;
    for (i = 1; i < niveles.length; i++) niveles[i].t = Math.max(niveles[i].t, niveles[i - 1].t + hueco);
    niveles[niveles.length - 1].t = Math.min(niveles[niveles.length - 1].t, alto - margen);
    for (i = niveles.length - 2; i >= 0; i--) niveles[i].t = Math.min(niveles[i].t, niveles[i + 1].t - hueco);

    var caja = el("div", "escala"), NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    caja.style.height = alto + "px";
    svg.setAttribute("aria-hidden", "true");
    function pon(tag, at) { var s = document.createElementNS(NS, tag); for (var k in at) s.setAttribute(k, at[k]); svg.appendChild(s); }
    function tramo(a, b, color) { pon("line", { x1: x, x2: x, y1: a, y2: b, stroke: color, "stroke-width": 8, "stroke-linecap": "round" }); }
    var ent = niveles.filter(function (n) { return n.c === "entra"; })[0], par = niveles.filter(function (n) { return n.c === "para"; })[0],
        mal = r.avisos.indexOf("stop_al_reves") >= 0;
    tramo(niveles[0].y, niveles[niveles.length - 1].y, "#D3DED9");
    if (ent && !mal) {
      if (par) tramo(par.y, ent.y, "#E9A48F");
      r.objetivos.forEach(function (o, j) {
        if (o.distancia == null) return;
        var n = niveles.filter(function (m) { return m.c === "sube" && m.p === o.precio; })[0];
        tramo(n.y, ent.y, "#8AD9B8");
      });
    }
    niveles.forEach(function (n) {
      var color = n.c === "sube" ? "#04694B" : n.c === "para" ? "#A33A20" : "#0B1613";
      pon("path", { d: "M" + x + " " + n.y + "H" + (x + 12) + "L" + (x + (estrecho ? 20 : 30)) + " " + n.t, stroke: color, "stroke-width": 1.5, fill: "none" });
      pon("circle", { cx: x, cy: n.y, r: 5.5, fill: "#fff", stroke: color, "stroke-width": 3 });
      var d = el("div", "nivel " + n.c);
      d.style.top = n.t + "px";
      d.appendChild(el("span", "q", n.q)); d.appendChild(document.createTextNode(" "));
      d.appendChild(el("b", "", n.p.toFixed(dec))); d.appendChild(document.createTextNode(" "));
      if (n.g) d.appendChild(el("span", "g", n.g));
      caja.appendChild(d);
    });
    caja.insertBefore(svg, caja.firstChild);
    return caja;
  }

  function pinta(r) {
    ultimo = r;
    ficha.textContent = "";
    ficha.classList.remove("lee");
    var titulo, notas = [], dibujo = null, avisos = [], enlace = null;
    if (r.tipo === "abrir") {
      var v = { lado: F[r.lado], mercado: r.mercado || F.mercado_x, entrada: r.entrada == null ? "" : r.entrada.toFixed(decimales(r)) };
      titulo = r.bloquea.length ? F.no_abre : frase("abrir_" + r.orden, v);
      if (!r.bloquea.length) {
        if (r.orden === "mercado" || r.entrada != null) notas.push(frase("n_" + r.orden, v));
        var n = r.objetivos.length + (r.abierto ? 1 : 0);
        notas.push(n > 1 ? frase("varias", { n: n }) : F.una);
        if (r.abierto) notas.push(n > 1 ? F.abierta : F.abierta_sola);
      }
      avisos = r.avisos.map(function (a) {
        return a === "stop_al_reves" ? F["a_stop_" + r.lado] : frase("a_" + a, v);
      });
      dibujo = escala(r);
    } else if (r.tipo === "gestion") {
      var k = "g_" + r.accion + (r.accion === "mover_tp" && r.objetivo ? "_n" : "");
      titulo = frase(k, { precio: r.precio == null ? "" : num(r.precio), parte: r.parte == null ? "" : num(r.parte), n: r.objetivo });
      notas.push(F.n_gestion);
    } else if (r.tipo === "no_leido") {
      titulo = F.no_leido; notas.push(F.n_no_leido);
      enlace = el("a", "", F.enviar); enlace.href = D.bot; enlace.target = "_blank"; enlace.rel = "noopener";
    } else {
      titulo = F.nada; notas.push(F["n_" + r.motivo] || F.n_nada);
    }
    ficha.appendChild(el("p", "dice", titulo));
    if (notas.length) ficha.appendChild(el("p", "", notas.join(" ")));
    if (enlace) { var p = el("p", ""); p.appendChild(enlace); ficha.appendChild(p); }
    if (avisos.length) {
      var ul = el("ul", "ojo");
      avisos.forEach(function (a) { ul.appendChild(el("li", "", a)); });
      ficha.appendChild(ul);
    }
    if (dibujo) ficha.appendChild(dibujo);
  }

  // En el móvil la respuesta queda debajo de la pantalla: sin esto parece que el botón no hace nada.
  function ensena() {
    var zona = ficha.parentNode, y = zona.getBoundingClientRect().top;
    if (y > window.innerHeight * 0.6 || y < 0) zona.scrollIntoView({ block: "start" });
  }

  function dice(texto) {
    ultimo = null;
    ficha.textContent = "";
    ficha.classList.remove("lee");
    ficha.appendChild(el("p", "dice", texto));
  }
  function marca(i) { muestras.forEach(function (b, j) { b.setAttribute("aria-pressed", String(j === i)); }); }
  function ocupado(si) { boton.disabled = si; boton.textContent = si ? F.leyendo : F.leer; ficha.classList.toggle("lee", si); }

  function lee() {
    var texto = caja.value.trim(), mio = ++turno;
    if (!texto) { dice(F.vacio); caja.focus(); return; }
    for (var i = 0; i < D.casos.length; i++) if (D.casos[i].t === texto) { ocupado(false); pinta(D.casos[i].r); ensena(); return; }
    ocupado(true);
    var corta = new AbortController(), reloj = setTimeout(function () { corta.abort(); }, 12000);
    fetch(API, { method: "POST", body: JSON.stringify({ texto: texto }), signal: corta.signal, credentials: "omit" })
      .then(function (r) {
        if (r.status === 429) return { rapido: true };
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (r) { if (mio !== turno) return; ocupado(false); if (r.rapido) dice(F.rapido); else pinta(r); ensena(); })
      .catch(function () { if (mio !== turno) return; ocupado(false); dice(F.sin_red); ensena(); })
      .then(function () { clearTimeout(reloj); });
  }

  form.addEventListener("submit", function (ev) { ev.preventDefault(); marca(-1); lee(); });
  caja.addEventListener("input", function () { marca(-1); });
  caja.addEventListener("paste", function () { setTimeout(function () { marca(-1); lee(); }, 0); });
  muestras.forEach(function (b, i) {
    b.addEventListener("click", function () { turno++; ocupado(false); caja.value = D.casos[i].t; marca(i); pinta(D.casos[i].r); ensena(); });
  });
  // Al volver atrás el navegador deja en la caja lo último que se escribió.
  caja.value = D.casos[0].t;
  pinta(D.casos[0].r);
  var ancho = window.innerWidth <= 480;
  window.addEventListener("resize", function () {
    if ((window.innerWidth <= 480) !== ancho) { ancho = !ancho; if (ultimo) pinta(ultimo); }
  });
})();
