const db = require('../../db/connection');

function getAllCampuses() {
  const stmt = db.prepare('SELECT id, name, code, address, city, created_at FROM campuses ORDER BY name ASC');
  return stmt.all();
}

function getCampusById(id) {
  const stmt = db.prepare('SELECT id, name, code, address, city, created_at FROM campuses WHERE id = ?');
  return stmt.get(id);
}

function getCampusByCode(code) {
  const stmt = db.prepare('SELECT id, name, code, address, city, created_at FROM campuses WHERE code = ?');
  return stmt.get(code);
}

function createCampus({ name, code, address, city }) {
  const stmt = db.prepare(`
    INSERT INTO campuses (name, code, address, city)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(name, code.toUpperCase(), address, city);
  return getCampusById(result.lastInsertRowid);
}

function updateCampus(id, fields) {
  const allowed = ['name', 'code', 'address', 'city'];
  const updates = [];
  const values = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(key === 'code' ? fields[key].toUpperCase() : fields[key]);
    }
  }

  if (updates.length === 0) {
    return getCampusById(id);
  }

  values.push(id);
  const sql = `UPDATE campuses SET ${updates.join(', ')} WHERE id = ?`;
  db.prepare(sql).run(...values);
  return getCampusById(id);
}

module.exports = {
  getAllCampuses,
  getCampusById,
  getCampusByCode,
  createCampus,
  updateCampus
};
