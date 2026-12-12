// Paneles de Instrucciones y Referencias del tablero (página Aprender > Tablero)

// Datos de cada referencia. Los archivos son provisorios (PROVISORIO):
// reemplazar src por los dibujos y gifs definitivos. La velocidad es fija.
const REFERENCIAS = {
  pelota: {
    titulo: 'Pelota que rebota',
    tira: '../img/referencias/pelota-tira.png',
    gif: '../img/referencias/pelota.gif',
    fps: 12, // Velocidad del gif: 80 ms por frame (≈12 fps)
    descripcionTira: 'PROVISORIO: descripción de la tira de frames'
  },
  caminar: {
    titulo: 'Persona caminando',
    tira: '../img/referencias/caminar-tira.png',
    gif: '../img/referencias/caminar.gif',
    fps: 6, // PROVISORIO: velocidad fija del gif
    descripcionTira: 'PROVISORIO: descripción de la tira de frames'
  }
};

const paneles = document.querySelectorAll('.panel');
const contenedorPaneles = document.querySelector('.paneles-tablero');
const botonesPanel = document.querySelectorAll('.boton-panel[aria-controls]');
const botonesReferencia = document.querySelectorAll('.boton-referencia');
const visor = document.getElementById('referencia');
const tituloReferencia = document.getElementById('ref-titulo');
const imagenTira = document.getElementById('ref-tira');
const imagenGif = document.getElementById('ref-gif');
const velocidadReferencia = document.getElementById('ref-velocidad');
const botonCerrarReferencia = document.getElementById('cerrar-referencia');

// Abre un panel y cierra el otro: solo puede estar abierto uno a la vez
function cambiarPanel(boton) {
  const panel = boton.closest('.panel');
  const estabaAbierto = panel.classList.contains('abierto');

  paneles.forEach(function (p) {
    p.classList.remove('abierto');
    p.querySelector('.boton-panel[aria-controls]').setAttribute('aria-expanded', 'false');
  });

  if (!estabaAbierto) {
    panel.classList.add('abierto');
    boton.setAttribute('aria-expanded', 'true');
  }

  // Avisa al contenedor si hay un panel abierto, para repartir el ancho
  contenedorPaneles.classList.toggle('hay-abierto', !estabaAbierto);
}

botonesPanel.forEach(function (boton) {
  boton.addEventListener('click', function () {
    cambiarPanel(boton);
  });
});

// Muestra la referencia elegida debajo de los paneles
function mostrarReferencia(clave) {
  const datos = REFERENCIAS[clave];
  if (!datos) {
    return;
  }

  tituloReferencia.textContent = datos.titulo;
  imagenTira.src = datos.tira;
  imagenTira.alt = datos.descripcionTira;
  imagenGif.src = datos.gif;
  imagenGif.alt = 'Gif animado de ' + datos.titulo.toLowerCase();
  velocidadReferencia.textContent = 'Velocidad: ' + datos.fps + ' fps';

  visor.hidden = false;
}

botonesReferencia.forEach(function (boton) {
  boton.addEventListener('click', function () {
    mostrarReferencia(boton.dataset.referencia);
  });
});

botonCerrarReferencia.addEventListener('click', function () {
  visor.hidden = true;
});