/* «¿Pierde el canal o pierdes tú?»: enciende y apaga quién abrió cada operación.
   La primera vista ya viene escrita en la página (portada/quien_pierde.py); esto solo la mueve.
   /assets se guarda en caché: si se cambia, quien-pierde-v2.js. */
(function () {
  "use strict";
  var caja = document.getElementById("quien");
  if (!caja) return;
  var D = JSON.parse(caja.getAttribute("data-quien"));
  var botones = [].slice.call(caja.querySelectorAll("[data-de]"));
  var barras = [].slice.call(caja.querySelectorAll(".qb"));
  var fin = caja.querySelector(".qfin"), titular = caja.querySelector(".qt"), frase = caja.querySelector(".qf");
  var pct = function (v) { return (100 * (v - D.min) / (D.max - D.min)).toFixed(2) + "%"; };
  var signo = function (v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v); };

  function pon(el, a, b) {
    el.style.bottom = pct(Math.min(a, b));
    el.style.height = (100 * Math.abs(a - b) / (D.max - D.min)).toFixed(2) + "%";
  }

  function pinta() {
    var si = {}, clave = "", van = 0;
    botones.forEach(function (b) {
      var de = b.getAttribute("data-de");
      si[de] = b.getAttribute("aria-checked") === "true";
      clave += si[de] ? "1" : "0";
    });
    barras.forEach(function (b, i) {
      var op = D.ops[i], dentro = si[op[1]];
      b.classList.toggle("fuera", !dentro);
      pon(b, van, dentro ? van + op[2] : van);
      if (dentro) van += op[2];
    });
    pon(fin, 0, van);
    fin.querySelector("b").textContent = signo(van);
    fin.classList.toggle("baja", van < 0);
    titular.textContent = (clave === "000" ? D.nada : clave === "111" ? D.todo : D.asi).replace("{x}", signo(van) + D.moneda);
    frase.textContent = D.frases[clave];
  }

  botones.forEach(function (b) {
    b.disabled = false;
    b.addEventListener("click", function () {
      b.setAttribute("aria-checked", b.getAttribute("aria-checked") === "true" ? "false" : "true");
      pinta();
    });
  });
})();
