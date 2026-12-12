// Tablero de animación: grilla de dibujo, lista de frames y papel cebolla

const TAMANO = 32;
const COLOR_FONDO = '#FFFFFF';

// Opacidad del papel cebolla según la distancia al frame actual (1, 2 y 3 frames)
const OPACIDAD_CEBOLLA = [0.4, 0.25, 0.1];

// Color del papel cebolla: rojo para los frames anteriores, verde para los siguientes
const COLOR_ANTERIOR = '#933E42';
const COLOR_SIGUIENTE = '#2E7D32';

// Cada píxel del tablero ocupa 8 x 8 píxeles en el GIF
const TAMANO_GIF = 8;
// gif.js necesita un worker; su código se descarga desde este enlace
const URL_GIF_WORKER = 'https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js';

// Cada frame es una matriz de TAMANO x TAMANO colores. Los frames van en un array.
let frames = [crearFrame()];
let frameActual = 0;
let pintando = false;
// Herramienta activa: 'lapiz', 'borrador' o 'relleno'
let herramienta = 'lapiz';
// Herramienta que estaba elegida antes de mantener apretada la tecla B (null si no está apretada)
let herramientaAntesDeB = null;
// Guarda el temporizador mientras se reproduce; si es null, no se está reproduciendo
let intervalo = null;
// Historial de trazos para deshacer. Cada trazo es la lista de celdas que cambió
// al apretar y soltar el puntero, con el color que tenían antes.
const historial = [];
let trazoActual = null;

const grilla = document.getElementById('grilla');
const colorInput = document.getElementById('color');
const radiosHerramienta = document.querySelectorAll('input[name="herramienta"]');
const listaFrames = document.getElementById('lista-frames');
const botonAgregar = document.getElementById('agregar-frame');
const botonBorrar = document.getElementById('borrar-frame');
const papelCebolla = document.getElementById('papel-cebolla');
const botonReproducir = document.getElementById('reproducir');
const botonDeshacer = document.getElementById('deshacer');
const botonGif = document.getElementById('descargar-gif');
const estadoGif = document.getElementById('estado-gif');
const velocidad = document.getElementById('velocidad');
const velocidadValor = document.getElementById('velocidad-valor');

// Crea una matriz llena con el color de fondo
function crearFrame() {
  const matriz = [];
  for (let fila = 0; fila < TAMANO; fila++) {
    matriz.push(new Array(TAMANO).fill(COLOR_FONDO));
  }
  return matriz;
}

// Crea las celdas en el DOM, una sola vez
function crearGrilla() {
  for (let fila = 0; fila < TAMANO; fila++) {
    for (let col = 0; col < TAMANO; col++) {
      const celda = document.createElement('div');
      celda.className = 'celda';
      celda.dataset.fila = fila;
      celda.dataset.col = col;
      grilla.appendChild(celda);
    }
  }
}

// Convierte "#RRGGBB" en un array [r, g, b]
function hexARgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16)
  ];
}

// Dibuja un color con transparencia sobre un fondo (mezcla simple)
function superponer(fondo, hex, opacidad) {
  const color = hexARgb(hex);
  return fondo.map(function (valor, i) {
    return Math.round(color[i] * opacidad + valor * (1 - opacidad));
  });
}

// Devuelve el color que se ve en una celda: el frame actual y, si está activo,
// los frames vecinos como papel cebolla
function colorVisible(fila, col) {
  let resultado = hexARgb(COLOR_FONDO);

  // Durante la reproducción no se muestra el papel cebolla
  if (papelCebolla.checked && intervalo === null) {
    for (let distancia = 3; distancia >= 1; distancia--) {
      const anterior = frames[frameActual - distancia];
      const siguiente = frames[frameActual + distancia];
      const opacidad = OPACIDAD_CEBOLLA[distancia - 1];
      if (anterior && anterior[fila][col].toUpperCase() !== COLOR_FONDO) {
        resultado = superponer(resultado, COLOR_ANTERIOR, opacidad);
      }
      if (siguiente && siguiente[fila][col].toUpperCase() !== COLOR_FONDO) {
        resultado = superponer(resultado, COLOR_SIGUIENTE, opacidad);
      }
    }
  }

  const actual = frames[frameActual][fila][col];
  if (actual.toUpperCase() !== COLOR_FONDO) {
    resultado = hexARgb(actual);
  }

  return 'rgb(' + resultado.join(', ') + ')';
}

// Actualiza una sola celda
function dibujarCelda(celda) {
  const fila = Number(celda.dataset.fila);
  const col = Number(celda.dataset.col);
  celda.style.backgroundColor = colorVisible(fila, col);
}

// Muestra en la grilla el frame que está seleccionado
function dibujarFrame() {
  const celdas = grilla.children;
  for (let i = 0; i < celdas.length; i++) {
    dibujarCelda(celdas[i]);
  }
}

// Muestra un botón por cada frame y marca el activo
function dibujarLista() {
  listaFrames.textContent = '';
  frames.forEach(function (frame, indice) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton-frame';
    boton.textContent = 'Frame ' + (indice + 1);
    if (indice === frameActual) {
      boton.classList.add('activo');
    }
    boton.addEventListener('click', function () {
      frameActual = indice;
      dibujarFrame();
      dibujarLista();
    });
    listaFrames.appendChild(boton);
  });
}

// Guarda el color elegido en la matriz y pinta la celda
function pintarCelda(celda) {
  const fila = Number(celda.dataset.fila);
  const col = Number(celda.dataset.col);
  const matriz = frames[frameActual];
  // El borrador pinta con el color de fondo
  const nuevo = herramienta === 'borrador' ? COLOR_FONDO : colorInput.value;
  const anterior = matriz[fila][col];
  if (anterior.toUpperCase() === nuevo.toUpperCase()) {
    return;
  }
  // Guarda el cambio para poder deshacerlo
  if (trazoActual !== null) {
    trazoActual.push({ matriz: matriz, fila: fila, col: col, anterior: anterior });
  }
  matriz[fila][col] = nuevo;
  dibujarCelda(celda);
}

// Relleno: cambia todas las celdas conectadas que tienen el mismo color que la celda tocada
function rellenarArea(celda) {
  const matriz = frames[frameActual];
  const inicioFila = Number(celda.dataset.fila);
  const inicioCol = Number(celda.dataset.col);
  const colorOriginal = matriz[inicioFila][inicioCol];
  const nuevo = colorInput.value;
  if (colorOriginal.toUpperCase() === nuevo.toUpperCase()) {
    return;
  }
  const pendientes = [[inicioFila, inicioCol]];
  while (pendientes.length > 0) {
    const [fila, col] = pendientes.pop();
    if (fila < 0 || col < 0 || fila >= TAMANO || col >= TAMANO) {
      continue;
    }
    if (matriz[fila][col].toUpperCase() !== colorOriginal.toUpperCase()) {
      continue;
    }
    // Guarda el cambio para poder deshacerlo
    if (trazoActual !== null) {
      trazoActual.push({ matriz: matriz, fila: fila, col: col, anterior: matriz[fila][col] });
    }
    matriz[fila][col] = nuevo;
    pendientes.push([fila + 1, col], [fila - 1, col], [fila, col + 1], [fila, col - 1]);
  }
  dibujarFrame();
}

// Cambia la herramienta activa y lo muestra en el cursor y en los botones
function elegirHerramienta(nueva) {
  herramienta = nueva;
  grilla.dataset.herramienta = nueva;
  radiosHerramienta.forEach(function (radio) {
    radio.checked = radio.value === nueva;
  });
}

radiosHerramienta.forEach(function (radio) {
  radio.addEventListener('change', function () {
    elegirHerramienta(radio.value);
  });
});

// Cierra el trazo actual y lo guarda en el historial si cambió algo
function finalizarTrazo() {
  if (trazoActual !== null && trazoActual.length > 0) {
    historial.push(trazoActual);
  }
  trazoActual = null;
  pintando = false;
}

// Vuelve atrás el último trazo. Ignora los trazos de frames que ya se borraron.
function deshacer() {
  if (intervalo !== null) {
    return;
  }
  while (historial.length > 0) {
    const trazo = historial.pop();
    const matriz = trazo[0].matriz;
    if (!frames.includes(matriz)) {
      continue;
    }
    for (let i = trazo.length - 1; i >= 0; i--) {
      const cambio = trazo[i];
      cambio.matriz[cambio.fila][cambio.col] = cambio.anterior;
    }
    frameActual = frames.indexOf(matriz);
    dibujarFrame();
    dibujarLista();
    return;
  }
}

// Evita que el navegador arrastre la grilla como si fuera una imagen
grilla.addEventListener('dragstart', function (evento) {
  evento.preventDefault();
});

// Al apretar el puntero sobre una celda, empieza a pintar
grilla.addEventListener('pointerdown', function (evento) {
  // No se puede pintar mientras se reproduce
  if (intervalo !== null || !evento.target.classList.contains('celda')) {
    return;
  }
  // Al empezar a dibujar, se borra el mensaje de estado
  estadoGif.textContent = '';
  trazoActual = [];
  // El relleno se hace con un solo toque, y no pinta mientras se arrastra
  if (herramienta === 'relleno') {
    rellenarArea(evento.target);
    return;
  }
  pintando = true;
  pintarCelda(evento.target);
});

// Mientras está apretado, pinta cada celda por la que pasa el puntero
grilla.addEventListener('pointermove', function (evento) {
  if (!pintando) {
    return;
  }
  const debajo = document.elementFromPoint(evento.clientX, evento.clientY);
  if (debajo && debajo.classList.contains('celda')) {
    pintarCelda(debajo);
  }
});

// Al soltar, deja de pintar
document.addEventListener('pointerup', finalizarTrazo);
document.addEventListener('pointercancel', finalizarTrazo);

// Al cambiar el papel cebolla, vuelve a dibujar el frame
papelCebolla.addEventListener('change', dibujarFrame);

botonAgregar.addEventListener('click', function () {
  // El frame nuevo va a la derecha del frame actual
  frames.splice(frameActual + 1, 0, crearFrame());
  frameActual = frameActual + 1;
  dibujarFrame();
  dibujarLista();
});

botonBorrar.addEventListener('click', function () {
  // Por ahora no se borra el último frame, así siempre queda uno
  if (frames.length === 1) {
    return;
  }
  frames.splice(frameActual, 1);
  if (frameActual >= frames.length) {
    frameActual = frames.length - 1;
  }
  dibujarFrame();
  dibujarLista();
});

// Pasa al frame siguiente y vuelve al primero al llegar al final
function avanzarFrame() {
  frameActual = (frameActual + 1) % frames.length;
  dibujarFrame();
  dibujarLista();
}

// Arranca la reproducción. La velocidad son frames por segundo.
function reproducir() {
  intervalo = setInterval(avanzarFrame, 1000 / Number(velocidad.value));
  botonReproducir.classList.add('reproduciendo');
  botonReproducir.setAttribute('aria-label', 'Detener');
  botonReproducir.title = 'Detener';
  dibujarFrame();
}

// Detiene la reproducción
function detener() {
  clearInterval(intervalo);
  intervalo = null;
  botonReproducir.classList.remove('reproduciendo');
  botonReproducir.setAttribute('aria-label', 'Reproducir');
  botonReproducir.title = 'Reproducir';
  dibujarFrame();
}

botonReproducir.addEventListener('click', function () {
  if (intervalo === null) {
    reproducir();
  } else {
    detener();
  }
});

// Si se cambia la velocidad mientras se reproduce, se reinicia el temporizador con la nueva
velocidad.addEventListener('input', function () {
  if (intervalo !== null) {
    clearInterval(intervalo);
    intervalo = setInterval(avanzarFrame, 1000 / Number(velocidad.value));
  }
});

botonDeshacer.addEventListener('click', deshacer);

// Convierte una matriz de colores en píxeles RGBA, escalando cada celda
function matrizAImageData(matriz) {
  const lado = TAMANO * TAMANO_GIF;
  const imagen = new ImageData(lado, lado);
  const datos = imagen.data;
  for (let fila = 0; fila < TAMANO; fila++) {
    for (let col = 0; col < TAMANO; col++) {
      const rgb = hexARgb(matriz[fila][col]);
      for (let dy = 0; dy < TAMANO_GIF; dy++) {
        for (let dx = 0; dx < TAMANO_GIF; dx++) {
          const x = col * TAMANO_GIF + dx;
          const y = fila * TAMANO_GIF + dy;
          const indice = (y * lado + x) * 4;
          datos[indice] = rgb[0];
          datos[indice + 1] = rgb[1];
          datos[indice + 2] = rgb[2];
          datos[indice + 3] = 255;
        }
      }
    }
  }
  return imagen;
}

// gif.js necesita un worker del mismo origen. Descargamos su código y lo
// convertimos en una URL local (blob).
async function crearWorkerLocal() {
  const respuesta = await fetch(URL_GIF_WORKER);
  if (!respuesta.ok) {
    throw new Error('No se pudo descargar el worker');
  }
  const codigo = await respuesta.text();
  return URL.createObjectURL(new Blob([codigo], { type: 'application/javascript' }));
}

// Descarga el archivo generado como animacion.gif
function descargarGif(blob) {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = 'animacion.gif';
  enlace.click();
}

// Devuelve true si ningún frame tiene celdas pintadas
function tableroVacio() {
  return frames.every(function (matriz) {
    return matriz.every(function (fila) {
      return fila.every(function (color) {
        return color.toUpperCase() === COLOR_FONDO;
      });
    });
  });
}

// Genera el GIF con todos los frames, en el orden del tablero
async function exportarGif() {
  if (tableroVacio()) {
    estadoGif.textContent = 'Todavía no dibujaste nada. Pintá al menos una celda para generar el GIF.';
    return;
  }

  if (typeof GIF === 'undefined') {
    estadoGif.textContent = 'No se pudo cargar la librería para generar el GIF.';
    return;
  }

  botonGif.disabled = true;
  estadoGif.textContent = 'Generando GIF...';

  try {
    const lado = TAMANO * TAMANO_GIF;
    const workerScript = await crearWorkerLocal();
    const gif = new GIF({
      workers: 2,
      quality: 10,
      width: lado,
      height: lado,
      workerScript: workerScript
    });

    // La velocidad del slider se usa como duración de cada frame
    const retardo = 1000 / Number(velocidad.value);
    frames.forEach(function (matriz) {
      gif.addFrame(matrizAImageData(matriz), { delay: retardo });
    });

    gif.on('finished', function (blob) {
      descargarGif(blob);
      estadoGif.textContent = '';
      botonGif.disabled = false;
    });
    gif.render();
  } catch (error) {
    estadoGif.textContent = 'No se pudo generar el GIF. Revisá la conexión e intentá de nuevo.';
    botonGif.disabled = false;
  }
}

botonGif.addEventListener('click', exportarGif);

// Muestra los fps que está usando el slider de velocidad
function mostrarVelocidad() {
  velocidadValor.textContent = velocidad.value + ' fps';
}
velocidad.addEventListener('input', mostrarVelocidad);
mostrarVelocidad();

// Ctrl+Z (o Cmd+Z en Mac) deshace el último trazo
document.addEventListener('keydown', function (evento) {
  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'z') {
    evento.preventDefault();
    deshacer();
    return;
  }
  // Mantener apretada la B activa el borrador, y al soltarla vuelve al lápiz
  if (evento.key.toLowerCase() === 'b' && !evento.repeat && !evento.ctrlKey && !evento.metaKey) {
    if (herramientaAntesDeB === null) {
      herramientaAntesDeB = herramienta;
    }
    elegirHerramienta('borrador');
  }
});

document.addEventListener('keyup', function (evento) {
  if (evento.key.toLowerCase() === 'b' && herramientaAntesDeB !== null) {
    elegirHerramienta('lapiz');
    herramientaAntesDeB = null;
  }
});

// Si la ventana pierde el foco mientras la B está apretada, también vuelve al lápiz
window.addEventListener('blur', function () {
  if (herramientaAntesDeB !== null) {
    elegirHerramienta('lapiz');
    herramientaAntesDeB = null;
  }
});

elegirHerramienta('lapiz');

crearGrilla();
dibujarFrame();
dibujarLista();