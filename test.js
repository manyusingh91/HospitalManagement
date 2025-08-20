const odbc = require('odbc');

function esc(text) {
  return String(text).replace(/'/g, "''");
}
function odbcDate(yyyyMmDd) {
  // ODBC date literal
  return `{d '${yyyyMmDd}'}`;
}

(async () => {
  const dbPath = 'C:\\Users\\DELL\\OneDrive\\Desktop\\New folder\\Hospital Manegment.accdb';
  const connectionString = `Driver={Microsoft Access Driver (*.mdb, *.accdb)};DBQ=${dbPath};Uid=Admin;Pwd=;`;

  let conn;
  try {
    conn = await odbc.connect(connectionString);

    const patient = {
      name: 'Jane Smith',
      dob: '1990-03-25',
      email: 'jane@example.com',
      mobile: '9876543210',
      bloodGroup: 'O+',
      imagePath: 'C:\\images\\john.jpeg',
      isActive: 1
    };

    const insertSql =
      "INSERT INTO [Patients] ([Name], [DOB], [Email], [Mobile], [BloodGroup], [ImagePath], [IsActive]) " +
      `VALUES ('${esc(patient.name)}', ${odbcDate(patient.dob)}, '${esc(patient.email)}', ` +
      `'${esc(patient.mobile)}', '${esc(patient.bloodGroup)}', '${esc(patient.imagePath)}', ${patient.isActive})`;

    await conn.query(insertSql);

    const [{ NewPatientID }] = await conn.query('SELECT @@IDENTITY AS NewPatientID');
    console.log('Inserted PatientID:', NewPatientID);

    const rows = await conn.query('SELECT * FROM [Patients] WHERE [PatientID] = ' + Number(NewPatientID));
    console.log('Inserted row:', rows);
  } catch (err) {
    console.error('Insert/query error:', err);
  } finally {
    if (conn) { try { await conn.close(); } catch {} }
  }
})();