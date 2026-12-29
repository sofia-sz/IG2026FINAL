// Desplazamiento horizontal de la línea de tiempo con la rueda del mouse.
function iniciarLineaDeTiempo() {
  const lineaDeTiempo = document.querySelector('.linea-tiempo');

  if (!lineaDeTiempo) {
    return;
  }

  lineaDeTiempo.addEventListener('wheel', function (evento) {
    // Si el movimiento es más horizontal que vertical, dejamos que actúe normal
    if (Math.abs(evento.deltaY) <= Math.abs(evento.deltaX)) {
      return;
    }

    const posicionAnterior = lineaDeTiempo.scrollLeft;
    lineaDeTiempo.scrollLeft += evento.deltaY;

    // Solo frenamos el scroll de la página si la línea de tiempo se movió
    if (lineaDeTiempo.scrollLeft !== posicionAnterior) {
      evento.preventDefault();
    }
  }, { passive: false });
}

// Las imágenes más altas que anchas ocupan menos ancho (clase cron-imagen-vertical)
function marcarImagenesVerticales() {
  const imagenes = document.querySelectorAll('.cron-imagen');

  imagenes.forEach(function (imagen) {
    function revisar() {
      if (imagen.naturalHeight > imagen.naturalWidth) {
        imagen.classList.add('cron-imagen-vertical');
      }
    }

    if (imagen.complete) {
      revisar();
    } else {
      imagen.addEventListener('load', revisar);
    }
  });
}

iniciarLineaDeTiempo();
marcarImagenesVerticales();