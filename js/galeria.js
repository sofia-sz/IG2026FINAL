// Datos de los cortos. Para agregar uno, copiá un bloque y cambiá los valores.
const cortos = [
  { titulo: 'NICCOLO', anio: '2025', paises: ['Francia'], autoria: 'GOBELINS, Paris', tipo: 'Cortometraje', estudiantil: true, youtubeId: 'O515YeHQhYE' },
  { titulo: 'LOCOMOTION', anio: '2022', paises: ['Argentina'], autoria: 'Poti Estudio', tipo: 'Cortometraje', estudiantil: true, youtubeId: '4I95AzSIThg' },
  { titulo: 'ENTREGA ESPACIAL', anio: '2024', paises: ['Argentina'], autoria: 'Poti Estudio', tipo: 'Cortometraje', estudiantil: true, youtubeId: 'dL4pPXXSa10' },
  { titulo: 'DECORADO', anio: '2016', paises: ['España', 'Francia'], autoria: 'UniKo', tipo: 'Cortometraje', estudiantil: false, youtubeId: 'YJvK_QYEKuY' },
  { titulo: 'ELECTRO ANDES: EPISODIO 1 - La Noche de la Bestia Andina', anio: '2026', paises: ['Argentina'], autoria: 'Bellonandia Studio', tipo: 'Piloto de serie', estudiantil: false, youtubeId: 'KNNUhFe1i-0' },
  { titulo: 'KNIGHTS OF GUINEVERE: EPISODE 1', anio: '2025', paises: ['Australia'], autoria: 'GLITCH', tipo: 'Piloto de serie', estudiantil: false, youtubeId: 'MCAdbUaMlAE' },
  { titulo: 'SCAVENGERS', anio: '2019', paises: ['Estados Unidos'], autoria: 'Joseph Bennett & Charles Huettner', tipo: 'Cortometraje', estudiantil: false, youtubeId: '1TRzemJbUsw' },
  { titulo: 'FALSE MEMORY', anio: '2020', paises: ['China'], autoria: 'Flint Sugar', tipo: 'Cortometraje', estudiantil: false, youtubeId: 'WPabB9vv_ks' },
  { titulo: 'THE WOLF', anio: '2017', paises: ['Argentina'], autoria: 'Rudo Co', tipo: 'Videoclip', estudiantil: false, youtubeId: 'lX44CAz-JhU' },
  { titulo: 'SUMMER NIGHTS', anio: '2019', paises: ['Argentina'], autoria: 'Rudo Co', tipo: 'Videoclip', estudiantil: false, youtubeId: 'hM7Eh0gGNKA' },
];

const selectAnio = document.getElementById('filtro-anio');
const selectPais = document.getElementById('filtro-pais');
const selectTipo = document.getElementById('filtro-tipo');
const galeria = document.getElementById('galeria');
const sinResultados = document.getElementById('sin-resultados');
const selectEstudiantil = document.getElementById('filtro-estudiantil');

// Visor: se crea una sola vez y se reutiliza para todos los cortos
const visor = crearVisor();
let tarjetaActiva = null;

function crearVisor() {
  const fondo = document.createElement('div');
  fondo.className = 'visor';
  fondo.hidden = true;

  const caja = document.createElement('div');
  caja.className = 'visor-caja';
  caja.setAttribute('role', 'dialog');
  caja.setAttribute('aria-modal', 'true');
  caja.setAttribute('aria-label', 'Reproductor de video');

  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.className = 'visor-cerrar';
  cerrar.textContent = 'Cerrar';
  cerrar.addEventListener('click', cerrarVisor);

  const marco = document.createElement('div');
  marco.className = 'visor-video';

  caja.appendChild(cerrar);
  const detalles = document.createElement('div');
  detalles.className = 'visor-detalles';

  caja.appendChild(marco);
  caja.appendChild(detalles);
  fondo.appendChild(caja);
  document.body.appendChild(fondo);

  // Un clic fuera de la caja también cierra el visor
  fondo.addEventListener('click', function (evento) {
    if (evento.target === fondo) {
      cerrarVisor();
    }
  });

  return { fondo: fondo, marco: marco, cerrar: cerrar, detalles: detalles };
}

function abrirVisor(corto, tarjeta) {
  tarjetaActiva = tarjeta;
  visor.marco.textContent = '';

  const iframe = document.createElement('iframe');
  iframe.src = 'https://www.youtube.com/embed/' + corto.youtubeId + '?autoplay=1';
  iframe.title = corto.titulo + ' (' + corto.anio + ')';
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';

  visor.marco.appendChild(iframe);
  mostrarDetalles(corto);
  visor.fondo.hidden = false;
  document.body.classList.add('sin-scroll');
  visor.cerrar.focus();
}

function mostrarDetalles(corto) {
  visor.detalles.textContent = '';

  const titulo = document.createElement('h2');
  titulo.textContent = corto.titulo;

  let texto = corto.anio + ' · ' + corto.paises.join(', ') + ' · ' + corto.autoria + ' · ' + corto.tipo;
  if (corto.estudiantil) {
    texto = texto + ' · Proyecto estudiantil';
  }

  const linea = document.createElement('p');
  linea.textContent = texto;

  visor.detalles.appendChild(titulo);
  visor.detalles.appendChild(linea);
}

function cerrarVisor() {
  // Vaciar el marco quita el iframe y detiene el video
  visor.marco.textContent = '';
  visor.fondo.hidden = true;
  document.body.classList.remove('sin-scroll');
  if (tarjetaActiva !== null) {
    tarjetaActiva.focus();
  }
}

document.addEventListener('keydown', function (evento) {
  if (evento.key === 'Escape' && !visor.fondo.hidden) {
    cerrarVisor();
  }
});

// Devuelve los valores distintos de una lista, ordenados
function valoresUnicos(lista) {
  const unicos = [];
  lista.forEach(function (valor) {
    if (unicos.indexOf(valor) === -1) {
      unicos.push(valor);
    }
  });
  return unicos.sort();
}

// Agrega una opción por cada valor al selector
function llenarSelector(select, valores) {
  valores.forEach(function (valor) {
    const opcion = document.createElement('option');
    opcion.value = valor;
    opcion.textContent = valor;
    select.appendChild(opcion);
  });
}

// Crea la tarjeta de un corto: miniatura y, al pasar el mouse, nombre y productora
function crearTarjeta(corto) {
  const enlace = document.createElement('a');
  enlace.className = 'corto';
  enlace.href = 'https://www.youtube.com/watch?v=' + corto.youtubeId;
  enlace.setAttribute('aria-label', corto.titulo + ', ' + corto.autoria);

  const imagen = document.createElement('img');
  // PROVISORIO: reemplazar por el frame propio en img/cortos/
  imagen.src = 'https://img.youtube.com/vi/' + corto.youtubeId + '/hqdefault.jpg';
  imagen.alt = '';
  imagen.loading = 'lazy';

  const info = document.createElement('span');
  info.className = 'corto-info';

  const titulo = document.createElement('strong');
  titulo.textContent = corto.titulo;

  const productora = document.createElement('span');
  productora.textContent = corto.autoria;

  info.appendChild(titulo);
  info.appendChild(productora);
  enlace.appendChild(imagen);
  enlace.appendChild(info);

  enlace.addEventListener('click', function (evento) {
    evento.preventDefault();
    abrirVisor(corto, enlace);
  });
  return enlace;
}

// Muestra solo los cortos que cumplen los filtros elegidos
function mostrarGaleria() {
  const anio = selectAnio.value;
  const pais = selectPais.value;
  const tipo = selectTipo.value;
  const estudiantil = selectEstudiantil.value;

  const filtrados = cortos.filter(function (corto) {
    const coincideAnio = anio === '' || corto.anio === anio;
    const coincidePais = pais === '' || corto.paises.indexOf(pais) !== -1;
    const coincideTipo = tipo === '' || corto.tipo === tipo;
    const coincideEstudiantil = estudiantil === '' || String(corto.estudiantil) === estudiantil;
    return coincideAnio && coincidePais && coincideTipo && coincideEstudiantil;
  });

  galeria.textContent = '';
  filtrados.forEach(function (corto) {
    galeria.appendChild(crearTarjeta(corto));
  });

  sinResultados.hidden = filtrados.length > 0;
}

// Arma las opciones de los filtros a partir de los datos
const anios = cortos.map(function (corto) {
  return corto.anio;
});
const tipos = cortos.map(function (corto) {
  return corto.tipo;
});
let paises = [];
cortos.forEach(function (corto) {
  paises = paises.concat(corto.paises);
});

llenarSelector(selectAnio, valoresUnicos(anios));
llenarSelector(selectPais, valoresUnicos(paises));
llenarSelector(selectTipo, valoresUnicos(tipos));

selectAnio.addEventListener('change', mostrarGaleria);
selectPais.addEventListener('change', mostrarGaleria);
selectTipo.addEventListener('change', mostrarGaleria);
selectEstudiantil.addEventListener('change', mostrarGaleria);

mostrarGaleria();