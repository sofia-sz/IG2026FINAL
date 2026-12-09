// Código común a todas las páginas

// Pausa y reanuda el video del inicio con un clic (o un toque) sobre él
const hero = document.querySelector('.hero');
const videoInicio = document.querySelector('.hero-video');
const botonPausa = document.getElementById('pausa-video');

if (hero && videoInicio && botonPausa) {
  // Un clic en cualquier parte del contenedor alterna la reproducción.
  // En celular, un arrastre para hacer scroll no dispara el evento click.
  hero.addEventListener('click', function () {
    if (videoInicio.paused) {
      videoInicio.play();
    } else {
      videoInicio.pause();
    }
  });

  // Muestra u oculta el símbolo según el estado real del video
  function actualizarPausa() {
    const pausado = videoInicio.paused;
    hero.classList.toggle('en-pausa', pausado);
    botonPausa.setAttribute('aria-label', pausado ? 'Reproducir video' : 'Pausar video');
  }

  videoInicio.addEventListener('play', actualizarPausa);
  videoInicio.addEventListener('pause', actualizarPausa);
}