/**
 * Valida que un campo tenga contenido (no null, undefined ni solo espacios).
 */
function isRequired(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

/**
 * Verifica formato basico de email para formularios de autenticacion o perfil.
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(String(email).trim().toLowerCase());
}

/**
 * Evalua fortaleza minima de contrasena para flujos de registro y seguridad.
 */
export function isStrongPassword(password) {
  const value = String(password);
  const hasMinLength = value.length >= 8;
  const hasUpper = /[A-Z]/.test(value);
  const hasNumber = /\d/.test(value);
  return hasMinLength && hasUpper && hasNumber;
}

/**
 * Validaciones del login antes de llamar a la API.
 * @returns {{isValid: boolean, errors: string[]}}
 */
export function validateLoginForm(formData) {
  const errors = [];

  if (!isValidEmail(formData.email)) {
    errors.push("Ingresa un email válido.");
  }

  if (!isRequired(formData.password)) {
    errors.push("La contraseña es obligatoria.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Ejecuta validaciones completas del registro segun rol y reglas de negocio.
 * Deja lista la salida para UI (mensajes) o validaciones backend simuladas.
 */
export function validateRegisterForm(formData) {
  const errors = [];

  if (!isRequired(formData.fullName)) {
    errors.push("El nombre completo es obligatorio.");
  }

  if (!isValidEmail(formData.email)) {
    errors.push("Ingresa un email válido.");
  }

  if (!isStrongPassword(formData.password)) {
    errors.push(
      "La contraseña debe tener al menos 8 caracteres, una mayúscula y un número."
    );
  }

  if (formData.password !== formData.confirmPassword) {
    errors.push("Las contraseñas no coinciden.");
  }

  if (!formData.acceptTerms) {
    errors.push("Debes aceptar términos y condiciones.");
  }

  if (formData.role === "asesor") {
    if (!isRequired(formData.licenseNumber)) {
      errors.push("El número de cédula profesional es obligatorio para asesores.");
    }

    if (!isRequired(formData.specialty)) {
      errors.push("Selecciona una especialidad para el perfil asesor.");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
