/* «¿Cuánto cuesta llegar tarde a una señal?». Arriba, lo medido en nuestro estudio con el lote de
   quien mira (ya viene escrito: funciona sin red). Abajo, un minuto real de mercado: el resultado
   lleva signo, porque esperar sale unas veces peor y otras mejor. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, D = JSON.parse($("lt-t").textContent);
  var API = "https://app.signalreplicator.com/api/precio";
  var M = { XAUUSD: { n: "el oro", c: 100, d: 2 }, EURUSD: { n: "el EUR/USD", c: 100000, d: 5 }, US30: { n: "el US30", c: 1, d: 1 } };
  var f = $("lt-f"), g = $("lt-s"), ultima = null, pidiendo = null;
  function num(x, dec) { return x.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" }); }
  function din(x) { return num(x, Math.abs(x - Math.round(x)) < 0.005 ? 0 : 2) + "\u00a0$"; }
  function lote() { var t = $("lt-l").value.trim().replace(",", "."), v = /^\d*\.?\d+$/.test(t) ? parseFloat(t) : 0; return v > 0 && v <= 100 ? v : null; }
  function val(q, n) { return q.querySelector("input[name=" + n + "]:checked").value; }

  function medido() {
    var l = lote(), m = D.mov[val(f, "tarde")];
    if (!l) { $("pip-g").textContent = "–"; $("pip-p").textContent = "Escribe un lote, por ejemplo 0,10."; $("pip-n").textContent = ""; $("pip-m").textContent = ""; return; }
    $("pip-g").textContent = din(m[0] * 100 * l);
    $("pip-p").textContent = "La mitad de las veces en tu contra y la otra mitad a tu favor.";
    $("pip-n").textContent = "Una de cada diez veces se mueve más de " + din(m[1] * 100 * l) + ".";
    $("pip-m").textContent = "Lo que sí suele ir en tu contra es lo de antes del mensaje: " + din(D.hueco * 100 * l) + " de diferencia normal cuando el precio escrito ya se había ido.";
  }

  function dos(n) { return (n < 10 ? "0" : "") + n; }
  function aInput(ts) { var d = new Date(ts * 1000); return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()) + "T" + dos(d.getHours()) + ":" + dos(d.getMinutes()); }
  function dice(t, p, clase) { $("lt-g").textContent = t; $("lt-g").className = clase || ""; $("lt-p").textContent = p; }

  function pinta() {
    if (!ultima) return;
    var s = M[ultima.simbolo], l = lote() || 0.1, lado = +val(g, "lado"), cuesta = ultima.movimiento * lado * s.c * l;
    var h = new Date(ultima.momento * 1000).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    var precios = "A las " + h + " " + s.n + " estaba a " + num(ultima.precio, s.d) + ". Un minuto después, a " + num(ultima.precio_despues, s.d) + ".";
    if (Math.abs(cuesta) < 0.005) return dice("Habrías entrado al mismo precio", precios);
    dice("Un minuto tarde habrías entrado " + (cuesta > 0 ? "peor: " : "mejor: ") + din(Math.abs(cuesta)) + " con " + num(l, 2) + " lotes", precios, cuesta > 0 ? "peor" : "mejor");
  }
  function pide() {
    var h = $("lt-hora"), ts = h.value ? Math.floor(new Date(h.value).getTime() / 1000) : 0;
    if (pidiendo) pidiendo.abort();
    pidiendo = new AbortController();
    fetch(API + "?simbolo=" + val(g, "sim") + (ts ? "&ts=" + ts : ""), { signal: pidiendo.signal }).then(function (r) {
      if (!r.ok) throw r.status;
      return r.json();
    }).then(function (d) {
      ultima = d;
      var dia = function (x) { return new Date(x * 1000).toLocaleDateString("es-ES", { day: "numeric", month: "long" }); };
      h.min = aInput(d.desde); h.max = aInput(d.hasta);
      $("lt-rango").textContent = "Tenemos precios del " + dia(d.desde) + " al " + dia(d.hasta) + ".";
      if (!h.value) h.value = aInput(d.momento);
      pinta();
    }).catch(function (e) {
      if (e && e.name === "AbortError") return;
      ultima = null;
      if (e === 404) dice("De ese minuto no tenemos precio", "El mercado estaba cerrado, o hace más de siete días. Prueba con otra hora.");
      else dice("Ahora mismo no podemos consultar el precio", "Prueba en un rato. Lo de arriba funciona igual.");
    });
  }

  f.addEventListener("input", function () { medido(); pinta(); });
  f.addEventListener("submit", function (e) { e.preventDefault(); });
  g.addEventListener("submit", function (e) { e.preventDefault(); });
  g.addEventListener("change", function (e) { if (e.target.name === "lado") pinta(); else pide(); });
  // Dentro de otra guía (?embed=1) solo sale la segunda parte; el alto lo mide el artículo.
  if (new URLSearchParams(location.search).get("embed") === "1") document.body.classList.add("embed");
  medido();
  pide();
})();
