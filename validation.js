(() => {
  'use strict';

  const form = document.getElementById('application-form');
  if (!form) return;

  const fields = Array.from(form.querySelectorAll('input[name]'));
  const successMessage = document.getElementById('success-message');
  const phonePattern = /^\+?[0-9][0-9\s().-]{6,22}$/;
  const phoneField = form.querySelector('#phone');
  const passwordField = form.querySelector('#password');
  const passwordToggle = form.querySelector('#toggle-password');

  // El teléfono es opcional, tanto para la validación como para el formulario HTML.
  if (phoneField) {
    phoneField.required = false;
    phoneField.removeAttribute('required');
    phoneField.setAttribute('aria-required', 'false');
  }

  // JavaScript controla el botón visible de mostrar/ocultar contraseña.
  if (passwordField && passwordToggle) {
    passwordToggle.addEventListener('click', () => {
      const showPassword = passwordField.type === 'password';
      passwordField.type = showPassword ? 'text' : 'password';
      passwordToggle.textContent = showPassword ? 'Ocultar' : 'Mostrar';
      passwordToggle.setAttribute('aria-pressed', String(showPassword));
      passwordToggle.setAttribute('aria-label', `${showPassword ? 'Ocultar' : 'Mostrar'} contraseña`);
    });
  }

  function getError(field) {
    return document.getElementById(`${field.id}-error`);
  }

  function validateField(field) {
    const value = field.value.trim();
    let message = '';

    // El teléfono nunca se exige vacío; si se proporciona, sí se valida su formato.
    if (field.name === 'phone' && !value) {
      field.required = false;
      field.removeAttribute('required');
      field.setAttribute('aria-required', 'false');
      field.setAttribute('aria-invalid', 'false');
      field.classList.remove('is-valid');
      const error = getError(field);
      if (error) error.textContent = '';
      return true;
    }

    if (field.required && !value) {
      const name = field.labels?.[0]?.textContent.replace('*', '').trim() || 'Este campo';
      message = `${name} es obligatorio.`;
    } else if (value) {
      switch (field.name) {
        case 'name':
          if (value.length < 2) message = 'Escribe tu nombre completo (al menos 2 caracteres).';
          else if (value.length > 100) message = 'El nombre no puede superar los 100 caracteres.';
          else if (!/[\p{L}]/u.test(value)) message = 'El nombre debe contener al menos una letra.';
          break;
        case 'email':
          if (value.length > 254 || !field.validity.valid) message = 'Introduce un correo electrónico válido, por ejemplo nombre@dominio.com.';
          break;
        case 'password':
          if (value.length < 8) message = 'La contraseña debe tener al menos 8 caracteres.';
          else if (value.length > 128) message = 'La contraseña no puede superar los 128 caracteres.';
          else if (!/[0-9]/.test(value)) message = 'La contraseña debe incluir al menos un número.';
          break;
        case 'phone': {
          if (!value) break; // Campo opcional: solo validar cuando se ha escrito algo.
          const digits = value.replace(/\D/g, '');
          if (!phonePattern.test(value) || digits.length < 7 || digits.length > 15) {
            message = 'Introduce un teléfono válido con prefijo internacional, por ejemplo +1 555 123 4567 o +34 600 123 456.';
          }
          break;
        }
        default:
          if (!field.validity.valid) message = 'Revisa el valor introducido.';
      }
    }

    const error = getError(field);
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    field.classList.toggle('is-valid', !message && Boolean(value));
    if (error) error.textContent = message;
    return !message;
  }

  function hideSuccess() {
    successMessage?.classList.add('hidden');
  }

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      hideSuccess();
      // No anuncia errores antes de que el usuario interactúe o intente enviar.
      if (field.dataset.touched === 'true' || form.dataset.submitted === 'true') validateField(field);
    });
    field.addEventListener('blur', () => {
      field.dataset.touched = 'true';
      validateField(field);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.dataset.submitted = 'true';
    hideSuccess();

    const invalidFields = fields.filter((field) => !validateField(field));
    if (invalidFields.length) {
      invalidFields[0].focus();
      return;
    }

    // Demostración local: no transmite los datos ni crea una cuenta real.
    successMessage?.classList.remove('hidden');
    successMessage?.focus();
  });

  form.addEventListener('reset', () => {
    window.setTimeout(() => {
      form.dataset.submitted = 'false';
      fields.forEach((field) => {
        field.dataset.touched = 'false';
        field.setAttribute('aria-invalid', 'false');
        field.classList.remove('is-valid');
        const error = getError(field);
        if (error) error.textContent = '';
      });
      if (passwordField) passwordField.type = 'password';
      if (passwordToggle) {
        passwordToggle.textContent = 'Mostrar';
        passwordToggle.setAttribute('aria-pressed', 'false');
        passwordToggle.setAttribute('aria-label', 'Mostrar contraseña');
      }
      hideSuccess();
    }, 0);
  });
})();
