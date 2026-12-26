/* El día del oro en la hora de quien mira. La página ya viene escrita con un país: aquí se cambia de
   país, se recorre hora a hora y se marca «ahora». De 3:00 a 17:00 manda el reloj de Nueva York; el
   resto es Asia, que no cambia de hora, y va por hora UTC. Nada sale del navegador. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var D = JSON.parse($("h-datos").textContent), F = D.t, es = F.lang === "es", sel = $("h-z"), ran = $("h-i"), dia = [];

  function partes(zona, t) {
    var o = {};
    new Intl.DateTimeFormat("en-US", { timeZone: zona, hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit" }).formatToParts(t).forEach(function (p) { o[p.type] = p.value; });
    return { m: (+o.hour % 24) * 60 + +o.minute, h: +o.hour % 24, d: o.weekday };
  }
  function num(x, dec) { return x.toLocaleString(es ? "es-ES" : "en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function dinero(x, dec) { return es ? num(x, dec) + "\u00a0$" : "$" + num(x, dec); }
  function pct(x, dec) { return num(x, dec) + (es ? "\u00a0%" : "%"); }
  function reloj(m) {
    m %= 1440; var h = Math.floor(m / 60), r = m % 60, rr = (r < 10 ? "0" : "") + r;
    return es ? h + ":" + rr : (h % 12 || 12) + (r ? ":" + rr : "") + "\u00a0" + (h < 12 ? "am" : "pm");
  }
  function pon(s, d) { return s.replace(/\{(\w+)\}/g, function (_, k) { return d[k]; }); }
  function crea(t, clase, texto) { var x = document.createElement(t); if (clase) x.className = clase; if (texto != null) x.textContent = texto; return x; }

  function prepara(zona) {
    var t0 = new Date(); t0.setUTCMinutes(0, 0, 0);
    var actual = t0.getUTCHours(), ya = partes("America/New_York", t0);
    var abierto = !(ya.d === "Sat" || (ya.d === "Fri" && ya.h >= 17) || (ya.d === "Sun" && ya.h < 18));
    dia = [];
    for (var u = 0; u < 24; u++) {
      var t = new Date(t0); t.setUTCHours(u);
      var n = partes("America/New_York", t).h;
      dia.push({ m: partes(zona, t).m, c: n === 17 ? null : n >= 3 && n <= 16 ? D.ny[n] : D.utc[u], ya: abierto && u === actual });
    }
    dia.sort(function (a, b) { return a.m - b.m; });
  }
  function pinta() {
    var a = $("h-a"), b = $("h-b"), h = $("h-h"), t = $("h-t");
    [a, b, h, t].forEach(function (x) { x.textContent = ""; });
    dia.forEach(function (x, i) {
      var c = x.c, s = crea("span", c ? "" : "no"), z = crea("span", c ? "" : "no");
      if (c) { s.style.setProperty("--v", c.r / D.max[0]); s.appendChild(crea("b", "", dinero(c.r, 1))); z.style.setProperty("--v", c.s / D.max[1]); if (x.ya) s.appendChild(crea("em", "", F.ahora)); }
      else s.appendChild(crea("em", "", F.para));
      a.appendChild(s); b.appendChild(z); h.appendChild(crea("span", "", i % 6 ? "" : reloj(x.m)));
      var tr = crea("tr"); [reloj(x.m)].concat(c ? [dinero(c.r, 1), dinero(c.m[2], 2), dinero(c.sp, 2), pct(c.s, 1)] : ["–", "–", "–", "–"]).forEach(function (v) { tr.appendChild(crea("td", "", v)); });
      t.appendChild(tr);
    });
  }
  function elige(i) {
    var x = dia[i], c = x.c, q = pon(F.de, { a: reloj(x.m), b: reloj(x.m + 60) });
    ["h-a", "h-b"].forEach(function (id) { [].forEach.call($(id).children, function (s, k) { s.classList.toggle("x", k === i); }); });
    ran.value = i;
    ran.setAttribute("aria-valuetext", c ? pon(F.vt, { h: q, r: dinero(c.r, 1) }) : q + ": " + F.para);
    $("h-q").textContent = q; $("h-d").hidden = !c; $("h-p").hidden = !!c;
    if (!c) return;
    $("h-r").textContent = dinero(c.r, 1); $("h-rp").textContent = pon(F.pips, { p: num(Math.round(c.r * 10), 0) });
    $("h-m").textContent = dinero(c.m[2], 2); $("h-mp").textContent = pon(F.pips, { p: num(Math.round(c.m[2] * 10), 0) });
    $("h-s").textContent = pct(c.s, c.s < 1 ? 1 : 0);
  }
  function punta() { var k = 0; dia.forEach(function (x, i) { if (x.c && (!dia[k].c || x.c.s > dia[k].c.s)) k = i; }); return k; }
  function cambia() { prepara(sel.value); pinta(); elige(punta()); }

  /* Su país, si está en la lista (o uno con el mismo reloj); si no, «este dispositivo». */
  try {
    var mia = Intl.DateTimeFormat().resolvedOptions().timeZone, op = [].map.call(sel.options, function (o) { return o.value; });
    if (mia) {
      var reloj2 = function (z) { return [0, 6].map(function (m) { return partes(z, new Date(Date.UTC(2027, m, 13, 12))).m; }).join(); };
      var igual = op.indexOf(mia) >= 0 ? mia : op.filter(function (z) { return reloj2(z) === reloj2(mia); })[0];
      if (!igual) { var o = crea("option", "", F.aqui); o.value = igual = mia; sel.insertBefore(o, sel.firstChild); }
      sel.value = igual;
    }
  } catch (e) { /* navegador sin zonas: se queda el país de partida */ }
  sel.addEventListener("change", cambia);
  ran.addEventListener("input", function () { elige(+ran.value); });
  ran.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = ran.getBoundingClientRect(), i = Math.max(0, Math.min(23, Math.floor((e.clientX - r.left) / r.width * 24)));
    if (i !== +ran.value) elige(i);
  });
  cambia();
})();
