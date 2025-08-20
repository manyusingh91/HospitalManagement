const odbc = require('odbc');

function esc(text) { return String(text ?? '').replace(/'/g, "''"); }
function odbcDate(yyyyMmDd) { return `{d '${yyyyMmDd}'}`; }
function odbcTimestamp(yyyyMmDdHhMmSs) { return `{ts '${yyyyMmDdHhMmSs}'}`; }

async function withConnection(connectionString, run) {
  let conn;
  try {
    conn = await odbc.connect(connectionString);
    return await run(conn);
  } finally {
    if (conn) { try { await conn.close(); } catch (e) {} }
  }
}

async function tableExists(conn, tableName) {
  try {
    await conn.query(`SELECT TOP 1 * FROM [${tableName}]`);
    return true;
  } catch (_) {
    return false;
  }
}

module.exports = { esc, odbcDate, odbcTimestamp, withConnection, tableExists };


