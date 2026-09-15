const fs = require('node:fs');
const path = require('node:path');
const db = require('./connection');

function migrate() {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
}

if (require.main === module) {
  migrate();
  process.exit(0);
}

module.exports = migrate;
