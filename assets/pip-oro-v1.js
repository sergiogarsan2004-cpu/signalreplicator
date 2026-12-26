/* Calculadora de «cuánto es un pip en el oro». El resultado de ejemplo ya viene escrito en la
   página: aquí solo se recalcula. 1 pip = 0,10 $; 100 onzas por lote (1 en cuentas en centavos). */
(function () {
  "use strict";
  var f = document.getElementById("pip-f"), F = JSON.parse(document.getElementById("pip-t").textContent), es = F.lang === "es";
  var $ = function (id) { return document.getElementById(id); };
  var red = function (x) { return Math.round(x * 1e6) / 1e6; };
  function num(x, dec) { return x.toLocaleString(es ? "es-ES" : "en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: es ? "always" : true }); }
  function dinero(x) {
    x = red(x);
    var t = x > 0 && x < 0.01 ? num(x, 3) : num(x, Math.abs(x - Math.round(x)) < 0.005 ? 0 : 2);
    return es ? t + "\u00a0$" : "$" + t;
  }
  function pct(x) { var t = num(x, x < 10 && Math.abs(x - Math.round(x)) > 0.04 ? 1 : 0); return x > 0 && x < 0.1 ? (es ? "menos del 0,1 %" : "less than 0.1%") : t + (es ? " %" : "%"); }
  function pon(s, d) { return s.replace(/\{(\w+)\}/g, function (_, k) { return d[k]; }); }
  // «1.000» y «1,000» son mil; «0,01» y «0.01», una centésima. Vale lo que escriba cada país.
  function lee(id) {
    var t = String($(id).value).replace(/[\s$€]/g, ""), v;
    if (/^[1-9]\d{0,2}([.,]\d{3})+$/.test(t)) t = t.replace(/[.,]/g, "");
    else if (/[.,].*[.,]/.test(t)) t = t.slice(0, Math.max(t.lastIndexOf("."), t.lastIndexOf(","))).replace(/[.,]/g, "") + "." + t.slice(Math.max(t.lastIndexOf("."), t.lastIndexOf(",")) + 1);
    v = /^\d*[.,]?\d*$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN;
    return v > 0 && isFinite(v) ? v : null;
  }
  function marcado(n) { return f.querySelector("input[name=" + n + "]:checked").value; }

  function calcula() {
    var v = lee("pip-d"), lote = lee("pip-l"), cuenta = lee("pip-c"), cent = marcado("tipo") === "cent";
    $("pip-u").hidden = !cent;
    var r = $("pip-r");
    if (!v || !lote || !cuenta) { r.className = "pip-r vacio"; $("pip-g").textContent = "–"; $("pip-p").textContent = F.falta; $("pip-n").textContent = ""; $("pip-m").textContent = ""; return; }
    var dist = marcado("uni") === "pips" ? v / 10 : v, onzas = cent ? 1 : 100;
    var pierde = red(dist * lote * onzas), p = pierde / cuenta * 100, hace = red(pierde * 100);
    var cabe = Math.floor(red(cuenta * 0.01 / (dist * onzas) * 100)) / 100;
    r.className = "pip-r" + (p > 100 ? " alto" : p > 2.0001 ? " medio" : "");
    $("pip-g").textContent = dinero(pierde);
    $("pip-p").textContent = p > 100 ? F.toda : pon(F.parte, { p: pct(p) });
    $("pip-n").textContent = cabe >= 0.01
      ? pon(F.cabe, { l: num(cabe, 2), u: dinero(cuenta * 0.01) })
      : pon(F.nocabe, { d: dinero(dist * 0.01 * onzas * 100), u: dinero(cuenta * 0.01) });
    $("pip-m").textContent = pon(F.misma, { d: dinero(dist), p: num(red(dist * 10), dist * 10 % 1 > 1e-6 ? 1 : 0), k: num(red(dist * 100), 0) });
  }
  f.addEventListener("input", calcula);
  f.addEventListener("change", calcula);
  f.addEventListener("submit", function (e) { e.preventDefault(); calcula(); });
  calcula();
})();
