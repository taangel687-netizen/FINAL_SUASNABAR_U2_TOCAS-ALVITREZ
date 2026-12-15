const USERNAME_REGEX = /^[a-zA-Z0-9._@+-]{3,120}$/;
const DNI_REGEX = /^[0-9]{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getUtf8ByteLength(value) {
  return new TextEncoder().encode(value).length;
}

export function validateCredentials({ usuario, clave }) {
  const errors = {};
  const trimmedUser = (usuario ?? '').trim();
  const password = clave ?? '';

  if (!trimmedUser) {
    errors.usuario = 'Ingresa un nombre de usuario.';
  } else if (trimmedUser.length < 3 || trimmedUser.length > 120) {
    errors.usuario = 'El usuario debe tener entre 3 y 120 caracteres.';
  } else if (!USERNAME_REGEX.test(trimmedUser)) {
    errors.usuario = 'Solo se permiten letras sin tildes, números y los símbolos . _ @ + -';
  }

  if (!password.trim()) {
    errors.clave = 'Ingresa una contraseña.';
  } else if (password.length < 8) {
    errors.clave = 'La contraseña debe tener al menos 8 caracteres.';
  } else if (getUtf8ByteLength(password) > 72) {
    errors.clave = 'La contraseña no puede superar los 72 bytes UTF-8.';
  }

  return errors;
}

export function validateStudent(data) {
  const errors = {};

  const codigo = (data.codigo ?? '').trim();
  const dni = (data.dni ?? '').trim();
  const nombres = (data.nombres ?? '').trim();
  const apellidos = (data.apellidos ?? '').trim();
  const correo = (data.correo ?? '').trim();
  const carreraProfesional = (data.carreraProfesional ?? '').trim();

  if (!codigo) {
    errors.codigo = 'El código es obligatorio.';
  } else if (codigo.length > 30) {
    errors.codigo = 'El código no puede superar los 30 caracteres.';
  }

  if (!dni) {
    errors.dni = 'El DNI es obligatorio.';
  } else if (!DNI_REGEX.test(dni)) {
    errors.dni = 'Debe tener exactamente 8 dígitos numéricos.';
  }

  if (!nombres) {
    errors.nombres = 'Los nombres son obligatorios.';
  } else if (nombres.length > 100) {
    errors.nombres = 'Los nombres no pueden superar los 100 caracteres.';
  }

  if (!apellidos) {
    errors.apellidos = 'Los apellidos son obligatorios.';
  } else if (apellidos.length > 100) {
    errors.apellidos = 'Los apellidos no pueden superar los 100 caracteres.';
  }

  if (!correo) {
    errors.correo = 'El correo electrónico es obligatorio.';
  } else if (correo.length > 254) {
    errors.correo = 'El correo no puede superar los 254 caracteres.';
  } else if (!EMAIL_REGEX.test(correo)) {
    errors.correo = 'Ingresa un correo electrónico válido.';
  }

  if (!carreraProfesional) {
    errors.carreraProfesional = 'La carrera profesional es obligatoria.';
  } else if (carreraProfesional.length > 150) {
    errors.carreraProfesional = 'La carrera no puede superar los 150 caracteres.';
  }

  return errors;
}

export function normalizeStudentPayload(data) {
  return {
    codigo: (data.codigo ?? '').trim(),
    dni: (data.dni ?? '').trim(),
    nombres: (data.nombres ?? '').trim(),
    apellidos: (data.apellidos ?? '').trim(),
    correo: (data.correo ?? '').trim(),
    carreraProfesional: (data.carreraProfesional ?? '').trim(),
  };
}
