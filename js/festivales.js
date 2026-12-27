// Festivales por región: al elegir una región del mapa (o su botón), se listan sus festivales
// ordenados por seguidores y agrupados por provincia. Los datos están en el HTML (#festivales-datos).

const vistaMapa = document.getElementById('vista-mapa');
const vistaLista = document.getElementById('vista-lista');
const tituloRegion = document.getElementById('titulo-region');
const listaFestivales = document.getElementById('lista-festivales');
const botonVolver = document.getElementById('volver-mapa');
const datosFestivales = document.getElementById('festivales-datos');

const NOMBRES_REGION = {
  pampeana: 'Región Pampeana',
  noa: 'Noroeste (NOA)',
  cuyo: 'Cuyo',
  nea: 'Noreste (NEA)',
  patagonia: 'Patagonia'
};

let regionActual = null;

// Devuelve los festivales a su lugar en los datos, para poder volver a listarlos
function devolverFestivales() {
  const festivales = listaFestivales.querySelectorAll('.festival');
  datosFestivales.append(...festivales);
  listaFestivales.replaceChildren();
}

// Agrupa una lista de festivales por provincia, respetando el orden recibido
function agruparPorProvincia(festivales) {
  const grupos = {};
  festivales.forEach(function (festival) {
    const provincia = festival.dataset.provincia;
    if (!grupos[provincia]) {
      grupos[provincia] = [];
    }
    grupos[provincia].push(festival);
  });
  return grupos;
}

function mostrarRegion(region) {
  devolverFestivales();
  regionActual = region;

  const festivales = [...datosFestivales.querySelectorAll('.festival')]
    .filter(function (f) { return f.dataset.region === region; })
    .sort(function (a, b) { return Number(b.dataset.seguidores) - Number(a.dataset.seguidores); });

  tituloRegion.textContent = NOMBRES_REGION[region];

  if (festivales.length === 0) {
    const mensaje = document.createElement('p');
    mensaje.className = 'mensaje-vacio';
    mensaje.textContent = 'Todavía no hay festivales cargados en esta región.';
    listaFestivales.append(mensaje);
  } else {
    const grupos = agruparPorProvincia(festivales);
    Object.keys(grupos).forEach(function (provincia) {
      const titulo = document.createElement('h3');
      titulo.className = 'provincia-titulo';
      titulo.textContent = provincia;

      const grilla = document.createElement('div');
      grilla.className = 'festivales';
      grilla.append(...grupos[provincia]);

      listaFestivales.append(titulo, grilla);
    });
  }

  vistaMapa.hidden = true;
  vistaLista.hidden = false;
  tituloRegion.focus();
}

function volverAlMapa() {
  devolverFestivales();
  vistaLista.hidden = true;
  vistaMapa.hidden = false;
  const origen = document.querySelector('[data-region="' + regionActual + '"]');
  if (origen) {
    origen.focus();
  }
}

// Clic en el mapa o en los botones de región
vistaMapa.addEventListener('click', function (evento) {
  const elegida = evento.target.closest('[data-region]');
  if (elegida) {
    mostrarRegion(elegida.dataset.region);
  }
});

// Las regiones del mapa también se eligen con teclado (Enter o Espacio)
vistaMapa.addEventListener('keydown', function (evento) {
  const region = evento.target.closest('.mapa-region');
  if (region && (evento.key === 'Enter' || evento.key === ' ')) {
    evento.preventDefault();
    mostrarRegion(region.dataset.region);
  }
});

botonVolver.addEventListener('click', volverAlMapa);