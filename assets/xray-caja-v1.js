// Las cajas «mide tu canal»: el canal que se escribe viaja a la web del X-Ray detrás de la # (no llega
// a ningún servidor por la dirección) y allí se mide solo. Sin JavaScript, el formulario abre el X-Ray.
document.querySelectorAll("form[data-xray]").forEach(function(f){
  f.addEventListener("submit",function(ev){
    ev.preventDefault();
    var v=f.querySelector("input").value.trim().slice(0,120);
    if(!v){f.querySelector("input").focus();return}
    location.href=f.getAttribute("data-xray")+"#c="+encodeURIComponent(v);
  });
});
