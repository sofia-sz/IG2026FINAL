// Validación del formulario de contacto y envío a Formspree.
const formulario = document.getElementById('form-contacto');
const estado = document.getElementById('estado-envio');

// Cada regla devuelve un mensaje de error, o un texto vacío si el valor es correcto
const reglas = {
  nombre: function (valor) {
    if (valor.trim() === '') {
      return 'Escribí tu nombre.';
    }
    if (valor.trim().length < 2) {
      return 'El nombre tiene que tener al menos 2 letras.';
    }
    return '';
  },
  correo: function (valor) {
    const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (valor.trim() === '') {
      return 'Escribí tu correo.';
    }
    if (!patron.test(valor.trim())) {
      return 'El correo no tiene un formato válido, por ejemplo nombre@dominio.com.';
    }
    return '';
  },
  motivo: function (valor) {
    if (valor === '') {
      return 'Elegí un motivo.';
    }
    return '';
  },
  mensaje: function (valor) {
    if (valor.trim() === '') {
      return 'Escribí un mensaje.';
    }
    if (valor.trim().length < 10) {
      return 'El mensaje tiene que tener al menos 10 caracteres.';
    }
    return '';
  }
};

// Revisa un campo, muestra u oculta su error y devuelve true si está bien
function validarCampo(campo) {
  const error = reglas[campo.name](campo.value);
  const mensajeError = document.getElementById('error-' + campo.name);

  campo.classList.toggle('is-invalid', error !== '');
  campo.setAttribute('aria-invalid', error !== '' ? 'true' : 'false');
  mensajeError.textContent = error;

  return error === '';
}

function mostrarEstado(texto, clase) {
  estado.textContent = texto;
  estado.className = clase;
}

formulario.addEventListener('submit', async function (evento) {
  evento.preventDefault();

  // Solo se validan los campos que tienen regla
  const campos = Array.from(formulario.elements).filter(function (elemento) {
    return elemento.name in reglas;
  });

  let primerError = null;
  campos.forEach(function (campo) {
    const esValido = validarCampo(campo);
    if (!esValido && primerError === null) {
      primerError = campo;
    }
  });

  if (primerError !== null) {
    primerError.focus();
    mostrarEstado('Revisá los campos marcados en rojo.', 'mensaje-error');
    return;
  }

    // Envío a Formspree: la dirección está en el atributo action del formulario
  const boton = formulario.querySelector('button[type="submit"]');
  boton.disabled = true;
  mostrarEstado('Enviando el mensaje...', 'mensaje-ok');

  try {
    const respuesta = await fetch(formulario.action, {
      method: 'POST',
      body: new FormData(formulario),
      headers: { 'Accept': 'application/json' }
    });

    if (!respuesta.ok) {
      throw new Error('Respuesta ' + respuesta.status);
    }

    formulario.reset();
    mostrarEstado('Mensaje enviado. Gracias por escribir.', 'mensaje-ok');
  } catch (error) {
    mostrarEstado('No pudimos enviar el mensaje. Revisá tu conexión e intentá de nuevo.', 'mensaje-error');
  } finally {
    boton.disabled = false;
  }
});

// Revalida cada campo al salir de él, y corrige el error mientras se escribe
formulario.querySelectorAll('input, select, textarea').forEach(function (campo) {
  campo.addEventListener('blur', function () {
    validarCampo(campo);
  });

  campo.addEventListener('input', function () {
    if (campo.classList.contains('is-invalid')) {
      validarCampo(campo);
    }
  });
});