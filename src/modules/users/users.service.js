const db = require('../../db/connection');
const { hashPassword } = require('../../utils/password');

function listUsers({ role, campus_id, is_active }) {
  const conditions = [];
  const params = [];

  if (role) {
    conditions.push('u.role = ?');
    params.push(role);
  }
  if (campus_id !== undefined && campus_id !== null) {
    conditions.push('u.campus_id = ?');
    params.push(campus_id);
  }
  if (is_active !== undefined && is_active !== null) {
    conditions.push('u.is_active = ?');
    params.push(is_active);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT 
      u.id, 
      u.name, 
      u.email, 
      u.role, 
      u.campus_id, 
      c.name AS campus_name,
      u.phone, 
      u.student_or_staff_id, 
      u.is_active, 
      u.created_at, 
      u.updated_at
    FROM users u
    LEFT JOIN campuses c ON u.campus_id = c.id
    ${whereClause}
    ORDER BY u.id DESC
  `;

  return db.prepare(sql).all(...params);
}

function getUserById(id) {
  const sql = `
    SELECT 
      u.id, 
      u.name, 
      u.email, 
      u.role, 
      u.campus_id, 
      c.name AS campus_name,
      u.phone, 
      u.student_or_staff_id, 
      u.is_active, 
      u.created_at, 
      u.updated_at
    FROM users u
    LEFT JOIN campuses c ON u.campus_id = c.id
    WHERE u.id = ?
  `;
  return db.prepare(sql).get(id);
}

function getUserByEmail(email) {
  const sql = `
    SELECT 
      id, 
      name, 
      email, 
      password_hash, 
      role, 
      campus_id, 
      phone, 
      student_or_staff_id, 
      is_active, 
      created_at, 
      updated_at
    FROM users
    WHERE email = ?
  `;
  return db.prepare(sql).get(email.toLowerCase().trim());
}

function createUser({ name, email, password, role, campus_id, phone, student_or_staff_id }) {
  const passwordHash = hashPassword(password);
  const sql = `
    INSERT INTO users (name, email, password_hash, role, campus_id, phone, student_or_staff_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const result = db.prepare(sql).run(
    name.trim(),
    email.toLowerCase().trim(),
    passwordHash,
    role,
    campus_id || null,
    phone || null,
    student_or_staff_id || null
  );

  return getUserById(result.lastInsertRowid);
}

function updateUser(id, fields) {
  const allowed = ['name', 'campus_id', 'phone', 'student_or_staff_id', 'is_active'];
  const updates = [];
  const values = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(fields[key]);
    }
  }

  if (updates.length === 0) {
    return getUserById(id);
  }

  updates.push("updated_at = datetime('now')");
  values.push(id);

  const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
  db.prepare(sql).run(...values);
  return getUserById(id);
}

module.exports = {
  listUsers,
  getUserById,
  getUserByEmail,
  createUser,
  updateUser
};
