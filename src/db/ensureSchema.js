const { withConnection, tableExists } = require('../utils/db');
const { CONNECTION_STRING } = require('../config');

async function ensureSchema() {
  await withConnection(CONNECTION_STRING, async (conn) => {
    const patientsExists = await tableExists(conn, 'Patients');
    console.log('[schema] Patients exists:', patientsExists);
    if (!patientsExists) {
      await conn.query(
        "CREATE TABLE [Patients] (" +
          "[PatientID] AUTOINCREMENT PRIMARY KEY, " +
          "[Name] TEXT(255) NOT NULL, " +
          "[DOB] DATETIME, " +
          "[Email] TEXT(255), " +
          "[Mobile] TEXT(50), " +
          "[BloodGroup] TEXT(5), " +
          "[ImagePath] TEXT(255), " +
          "[IsActive] YESNO, " +
          "[DischargedByDoctorID] LONG, " +
          "[DischargeDate] DATETIME, " +
          "[CreatedAt] DATETIME" +
        ")"
      );
      console.log('[schema] Created Patients table');
    }

    const doctorsExists = await tableExists(conn, 'Doctors');
    console.log('[schema] Doctors exists:', doctorsExists);
    if (!doctorsExists) {
      await conn.query(
        "CREATE TABLE [Doctors] (" +
          "[DoctorID] AUTOINCREMENT PRIMARY KEY, " +
          "[Name] TEXT(255) NOT NULL, " +
          "[DOB] DATETIME, " +
          "[Email] TEXT(255), " +
          "[Mobile] TEXT(50), " +
          "[BloodGroup] TEXT(5), " +
          "[ImagePath] TEXT(255), " +
          "[IsActive] YESNO, " +
          "[CreatedAt] DATETIME" +
        ")"
      );
      console.log('[schema] Created Doctors table');
    }

    const reviewsExists = await tableExists(conn, 'Reviews');
    console.log('[schema] Reviews exists:', reviewsExists);
    if (!reviewsExists) {
      await conn.query(
        "CREATE TABLE [Reviews] (" +
          "[ReviewID] AUTOINCREMENT PRIMARY KEY, " +
          "[PatientID] LONG NOT NULL, " +
          "[DoctorID] LONG NOT NULL, " +
          "[Comment] MEMO, " +
          "[CreatedAt] DATETIME" +
        ")"
      );
      try { await conn.query("CREATE UNIQUE INDEX idx_unique_review ON [Reviews] ([PatientID], [DoctorID])"); } catch (_) {}
      console.log('[schema] Created Reviews table');
    }
  });
}

async function checkSchemaStatus() {
  return await withConnection(CONNECTION_STRING, async (conn) => {
    const patientsExists = await tableExists(conn, 'Patients');
    const doctorsExists = await tableExists(conn, 'Doctors');
    const reviewsExists = await tableExists(conn, 'Reviews');
    return { patientsExists, doctorsExists, reviewsExists };
  });
}

module.exports = { ensureSchema, checkSchemaStatus };



