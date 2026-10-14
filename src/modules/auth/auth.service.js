const db = require('../../db/connection');
const { comparePassword, hashPassword } = require('../../utils/password');
const usersService = require('../users/users.service');
const { ROLES } = require('../../config/constants');

function authenticateUser(email, plainPassword) {
  const user = usersService.getUserByEmail(email);
  if (!user) {
    return { error: 'Credenciales invalidas' };
  }

  if (!user.is_active) {
    return { error: 'La cuenta se encuentra inactiva. Contacte a administracion' };
  }

  const isValid = comparePassword(plainPassword, user.password_hash);
  if (!isValid) {
    return { error: 'Credenciales invalidas' };
  }

  const { password_hash, ...safeUser } = user;
  return { user: safeUser };
}

function registerConsumer({ name, email, password, campus_id, phone, student_or_staff_id }) {
  const existing = usersService.getUserByEmail(email);
  if (existing) {
    return { error: 'El correo electronico ya esta registrado' };
  }

  const user = usersService.createUser({
    name,
    email,
    password,
    role: ROLES.CONSUMER,
    campus_id,
    phone,
    student_or_staff_id
  });

  return { user };
}

function getUserContext(userId) {
  const user = usersService.getUserById(userId);
  if (!user) {
    return null;
  }

  let store = null;
  if (user.role === ROLES.STORE_OWNER) {
    store = db.prepare('SELECT id, name, slug, campus_id, is_open FROM stores WHERE owner_id = ?').get(user.id);
  } else if (user.role === ROLES.STORE_STAFF) {
    store = db.prepare(`
      SELECT s.id, s.name, s.slug, s.campus_id, s.is_open 
      FROM store_staff ss
      JOIN stores s ON ss.store_id = s.id
      WHERE ss.user_id = ?
    `).get(user.id);
  }

  return {
    ...user,
    store: store || null
  };
}

function changePassword(userId, currentPassword, newPassword) {
  const user = db.prepare('SELECT id, password_hash FROM users WHERE id = ?').get(userId);
  if (!user) {
    return { error: 'Usuario no encontrado' };
  }

  const valid = comparePassword(currentPassword, user.password_hash);
  if (!valid) {
    return { error: 'La contrasena actual es incorrecta' };
  }

  const newHash = hashPassword(newPassword);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(newHash, userId);
  return { success: true };
}

module.exports = {
  authenticateUser,
  registerConsumer,
  getUserContext,
  changePassword
};
