// Términos del glosario y su artículo en Wikipedia (español)
const terminos = [
  { nombre: 'Animación tradicional', articulo: 'Dibujo_animado' },
  { nombre: 'Animación cutout', articulo: 'Animación_con_recortes' },
  { nombre: 'Stop motion', articulo: 'Animación_en_volumen' },
  { nombre: 'Storyboard', articulo: 'Guion_gráfico' },
  { nombre: 'Compositing', articulo: 'Composición_digital' },
  { nombre: 'Edición', articulo: 'Edición_de_video' },
  { nombre: 'VFX', articulo: 'Efectos_visuales' },
  { nombre: 'Foley', articulo: 'Efecto_de_sala' },
  { nombre: 'Soundtrack', articulo: 'Banda_sonora' },
  { nombre: 'Actores de voz', articulo: 'Actor_de_voz' }
];

const boton = document.getElementById('glosario-boton');
const definicion = document.getElementById('glosario-definicion');

// Términos que todavía no se mostraron en esta vuelta
let pendientes = [];
// Último término mostrado, para no repetirlo al empezar una vuelta nueva
let ultimo = null;

// Mezcla una lista al azar (algoritmo Fisher-Yates)
function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temporal = lista[i];
    lista[i] = lista[j];
    lista[j] = temporal;
  }
  return lista;
}

// Devuelve el próximo término; cuando se terminan, empieza otra vuelta mezclada
function siguienteTermino() {
  if (pendientes.length === 0) {
    pendientes = mezclar(terminos.slice());
    // Evita que el primer término de la vuelta nueva sea el último mostrado
    if (pendientes.length > 1 && pendientes[pendientes.length - 1] === ultimo) {
      const temporal = pendientes[0];
      pendientes[0] = pendientes[pendientes.length - 1];
      pendientes[pendientes.length - 1] = temporal;
    }
  }
  ultimo = pendientes.pop();
  return ultimo;
}

boton.addEventListener('click', async function () {
  await mostrarDefinicion(siguienteTermino());
  definicion.scrollIntoView({ block: 'start' });
});

// Crea un botón por término
terminos.forEach(function (termino) {
  const item = document.createElement('li');
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'glosario-termino';
  boton.textContent = termino.nombre;
  boton.addEventListener('click', function () {
    mostrarDefinicion(termino);
  });
  item.appendChild(boton);
  lista.appendChild(item);
});

// Pide el resumen del artículo a Wikipedia y lo muestra
async function mostrarDefinicion(termino) {
  try {
    const url = 'https://es.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(termino.articulo);
    const respuesta = await fetch(url);

    if (respuesta.status === 404) {
      definicion.textContent = 'No encontramos una explicación para este término.';
      return;
    }
    if (!respuesta.ok) {
      throw new Error('Respuesta ' + respuesta.status);
    }

    const datos = await respuesta.json();
    if (!datos.extract) {
      definicion.textContent = 'No encontramos una explicación para este término.';
      return;
    }
    mostrarResultado(termino, datos);
  } catch (error) {
    definicion.textContent = 'No pudimos consultar Wikipedia en este momento.';
  }
}

// Muestra el término, el resumen y la atribución con enlace al artículo
function mostrarResultado(termino, datos) {
  definicion.textContent = '';

  const titulo = document.createElement('h3');
  titulo.textContent = termino.nombre;

  const texto = document.createElement('p');
  texto.textContent = datos.extract;

  const fuente = document.createElement('p');
  const enlace = document.createElement('a');
  enlace.href = datos.content_urls.desktop.page;
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  enlace.textContent = 'Artículo completo en Wikipedia';
  fuente.appendChild(enlace);
  fuente.appendChild(document.createTextNode('. Texto de Wikipedia, licencia CC BY-SA 4.0.'));

  definicion.appendChild(titulo);
  definicion.appendChild(texto);
  definicion.appendChild(fuente);
}