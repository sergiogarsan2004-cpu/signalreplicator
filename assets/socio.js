/* Enlace de afiliado (19 dic 2026).
 *
 * Whop reparte los enlaces de sus afiliados pegando «?a=<usuario>» a la dirección
 * (signalreplicator.com/?a=ahmed). La comisión solo llega si ese código acaba en el
 * pago, y el pago sale del panel (app.signalreplicator.com), que es otro dominio:
 * sin esto el código se quedaba en la barra de direcciones de la web y se perdía.
 *
 * Aquí se apunta el código 30 días en este navegador (lo mismo que cuenta Whop) y,
 * al pulsar cualquier enlace al panel o a la tienda de Whop, se le pega «a=<código>».
 * El panel lo guarda en su cookie, el alta lo apunta en la cuenta y el pago se lo
 * pasa a Whop. No cambia nada más: sin código, no toca ningún enlace.
 */
(function () {
  "use strict";
  var RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{1,39}$/, CLAVE = "sr_socio", DIAS = 30;

  function guardado() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE) || "null");
      if (v && RE.test(v.c) && Date.now() - v.t < DIAS * 864e5) return v.c;
    } catch (e) {}
    return "";
  }

  var cod = "";
  try {
    var q = new URLSearchParams(location.search);
    cod = q.get("a") || "";
    // /r/<código> del panel vuelve aquí con utm_source=socio&utm_campaign=<código>.
    if (!cod && q.get("utm_source") === "socio") cod = q.get("utm_campaign") || "";
  } catch (e) {}
  if (RE.test(cod)) {
    try { localStorage.setItem(CLAVE, JSON.stringify({ c: cod, t: Date.now() })); } catch (e) {}
  } else {
    cod = guardado();
  }
  if (!cod) return;

  function marcar(a) {
    try {
      var u = new URL(a.getAttribute("href"), location.href);
      var panel = u.hostname === "app.signalreplicator.com";
      var tienda = u.hostname === "whop.com" && u.pathname.indexOf("/@me/") !== 0;
      if (!(panel || tienda) || u.searchParams.get("a")) return;
      u.searchParams.set("a", cod);
      a.setAttribute("href", u.toString());
    } catch (e) {}
  }

  // Al tocar el enlace, antes de que el navegador lo siga (también con el botón
  // central, Ctrl/Cmd+clic, el teclado o el menú de «abrir en pestaña nueva»).
  function alPulsar(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (a) marcar(a);
  }
  ["pointerdown", "mousedown", "touchstart", "focusin", "click", "auxclick", "contextmenu"]
    .forEach(function (t) { document.addEventListener(t, alPulsar, { capture: true, passive: true }); });
})();

/* De dónde viene la visita (2 ene 2027).
 *
 * El alta se hace en otro dominio (app.signalreplicator.com), y allí solo se veía que
 * la gente llegaba desde nuestra propia web: no si antes venía de Google, de YouTube o
 * de un enlace nuestro. Aquí se lee de dónde llega (utm_source o el sitio anterior) y se
 * pega «o=<sitio>» al pulsar un enlace al panel o a otra página nuestra. No guarda nada
 * en el equipo del visitante: va de página en página en la dirección y se quita al llegar.
 */
(function () {
  "use strict";
  var RE = /^[a-z0-9][a-z0-9.-]{1,39}$/, de = "";

  function sitio(ref) {
    try {
      var h = new URL(ref).hostname.replace(/^www\.|^m\.|^l\.|^lm\./, "");
      if (/(^|\.)signalreplicator\.com$|^localhost$|^127\./.test(h)) return "";
      if (/(^|\.)google\.[a-z.]+$/.test(h)) return "google";
      if (/(^|\.)youtube\.com$|^youtu\.be$/.test(h)) return "youtube";
      if (/(^|\.)t\.me$|(^|\.)telegram\.(org|me)$/.test(h)) return "telegram";
      if (/(^|\.)instagram\.com$/.test(h)) return "instagram";
      if (/(^|\.)whop\.com$/.test(h)) return "whop";
      return RE.test(h) ? h : "";
    } catch (e) { return ""; }
  }

  try {
    var u = new URL(location.href);
    var q = u.searchParams, fuente = q.get("utm_source") || "";
    // En el X-Ray la campaña es el nombre del canal mirado: ahí basta con «xray».
    de = (q.get("o") || (fuente === "xray" ? fuente : q.get("utm_campaign")) || fuente).toLowerCase();
    if (u.searchParams.has("o")) {
      u.searchParams.delete("o");
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    }
  } catch (e) {}
  if (!RE.test(de)) de = sitio(document.referrer);
  if (!de) return;

  function marcar(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a || (a.getAttribute("href") || "").charAt(0) === "#") return;
    try {
      var d = new URL(a.getAttribute("href"), location.href);
      var nuestro = d.hostname === "app.signalreplicator.com" || d.hostname === location.hostname;
      if (!nuestro || !/^https?:$/.test(d.protocol) || d.searchParams.has("o")) return;
      if (d.hostname === location.hostname && d.pathname === location.pathname) return;
      d.searchParams.set("o", de);
      a.setAttribute("href", d.toString());
    } catch (e) {}
  }
  ["pointerdown", "mousedown", "touchstart", "click", "auxclick"]
    .forEach(function (t) { document.addEventListener(t, marcar, { capture: true, passive: true }); });
})();
