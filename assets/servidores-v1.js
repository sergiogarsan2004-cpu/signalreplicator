/* Buscador de servidores de MetaTrader. La lista ya está en la página: aquí solo se filtra,
   se comprueba un nombre pegado y, si no está, se proponen los más parecidos. */
(function () {
  "use strict";
  var q = document.getElementById("srv-q"), res = document.getElementById("srv-r"), titulo = document.getElementById("lista");
  var F = JSON.parse(document.getElementById("srv-f").textContent);
  var junto = function (s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ""); };
  var igual = function (s) { return s.trim().replace(/\s+/g, " ").toLowerCase(); };
  var brks = [].map.call(document.querySelectorAll(".brk"), function (d) {
    var marca = junto(d.querySelector("summary b").textContent);
    return { el: d, marca: marca, plats: [].map.call(d.querySelectorAll("[data-p]"), function (b) {
      return { el: b, p: b.dataset.p, filas: [].map.call(b.querySelectorAll("li"), function (li) {
        var n = li.querySelector("b").textContent;
        return { el: li, n: n, j: junto(n), emp: li.dataset.e, tipo: li.querySelector("i").textContent };
      }) };
    }) };
  });
  function pon(f, d) { return f.replace(/\{(\w+)\}/g, function (_, k) { return d[k]; }); }
  function parrafo(txt, clase) { var p = document.createElement("p"); p.textContent = txt; if (clase) p.className = clase; res.appendChild(p); }

  // Parecido por parejas de letras (Dice): aguanta una letra cambiada o de más.
  function parejas(s) { var o = {}; for (var i = 0; i < s.length - 1; i++) { var k = s.substr(i, 2); o[k] = (o[k] || 0) + 1; } return o; }
  function parecido(a, b) {
    var x = parejas(a), y = parejas(b), c = 0;
    for (var k in x) if (y[k]) c += Math.min(x[k], y[k]);
    return 2 * c / Math.max(1, a.length + b.length - 2);
  }

  function filtrar() {
    // «Deriv.com» es lo que escribe la gente: la web del bróker, no su servidor.
    var txt = q.value.trim(), b = junto(txt.replace(/^(https?:\/\/)?(www\.)?/i, "").replace(/\.(com|net|org|io|co|eu)\b.*$/i, "")), plat = document.querySelector("input[name=plat]:checked").value;
    var n = 0, exacto = [], todos = [];
    // Si es el nombre de un bróker, solo ese: «xm» también está dentro de «…FXMarkets».
    var esMarca = b.length > 1 && brks.some(function (m) { return m.marca.indexOf(b) === 0; });
    brks.forEach(function (m) {
      var enMarca = 0, porMarca = esMarca && m.marca.indexOf(b) === 0;
      m.plats.forEach(function (p) {
        var enPlat = 0;
        p.filas.forEach(function (f) {
          var sale = (!plat || p.p === plat) && (!b || (esMarca ? porMarca : f.j.indexOf(b) >= 0));
          f.el.hidden = !sale;
          if (!plat || p.p === plat) { f.p = p.p; todos.push(f); if (b && igual(f.n) === igual(txt)) exacto.push(f); }
          if (sale) enPlat++;
        });
        p.el.hidden = !enPlat; enMarca += enPlat;
      });
      m.el.hidden = !enMarca; n += enMarca;
      m.visibles = enMarca;
    });
    var abiertos = brks.filter(function (m) { return m.visibles; });
    // Con un bróker o dos se despliega; con muchos se dejan los títulos.
    if (b) abiertos.forEach(function (m) { m.el.open = abiertos.length <= 2; });
    res.textContent = ""; res.className = "srv-r"; titulo.hidden = !n;
    if (b.length < 2) return;
    if (exacto.length) {
      var f = exacto[0], num = (f.n.match(/\d+$/) || [""])[0], raiz = f.n.replace(/\d+$/, "").split("-");
      res.className = "srv-r bien";
      parrafo(pon(F.ok, { s: f.n }), "dice");
      exacto.forEach(function (x) {
        parrafo(pon(x.tipo ? F.ok2 : F.ok3, { p: x.p === "mt4" ? "MetaTrader 4" : "MetaTrader 5", t: x.tipo, emp: x.emp }));
      });
      // Mismo final, otras letras delante: ExnessBV-MT5Real14 y Exness-MT5Real14.
      var cola = num && raiz.length > 1 ? "-" + raiz.slice(1).join("-") + num : "", marca = f.n.slice(0, 4).toLowerCase();
      var otros = cola ? todos.filter(function (x) { return x.p === f.p && x.n !== f.n && x.n.slice(-cola.length) === cola && x.n.slice(0, 4).toLowerCase() === marca; }) : [];
      if (otros.length) parrafo(pon(F.ojo, { o: otros.slice(0, 5).map(function (x) { return x.n; }).join(", ") }));
      return;
    }
    if (n) return parrafo(n === 1 ? pon(F.hay1, { q: txt }) : pon(F.hay, { n: n, q: txt }), "dice");
    parrafo(pon(F.no, { q: txt }), "dice");
    var cerca = todos.map(function (x) { return { n: x.n, v: parecido(b, x.j) }; }).filter(function (x) { return x.v > 0.5; })
      .sort(function (x, y) { return y.v - x.v; }).slice(0, 6);
    parrafo(cerca.length ? F.no2 : F.no3);
    if (!cerca.length) return;
    var caja = document.createElement("div"); caja.className = "par";
    var ya = {};
    cerca.forEach(function (x) {
      if (ya[x.n]) return; ya[x.n] = 1;
      var bt = document.createElement("button"); bt.type = "button"; bt.textContent = x.n;
      bt.addEventListener("click", function () { q.value = x.n; filtrar(); q.focus(); });
      caja.appendChild(bt);
    });
    res.appendChild(caja);
  }
  var reloj;
  q.addEventListener("input", function () { clearTimeout(reloj); reloj = setTimeout(filtrar, 120); });
  document.querySelectorAll("input[name=plat]").forEach(function (r) { r.addEventListener("change", filtrar); });
  // Enlaces directos: …#exness abre ese bróker, …?q=XM busca.
  var pide = new URLSearchParams(location.search).get("q");
  if (pide) q.value = pide.slice(0, 60);
  if (q.value) filtrar();
  function ancla() { var d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.classList.contains("brk")) d.open = true; }
  window.addEventListener("hashchange", ancla); ancla();
})();
