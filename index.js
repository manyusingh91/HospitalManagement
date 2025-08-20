const odbc = require('odbc');

async function main() {
  const dbPath = 'C:\\Users\\DELL\\OneDrive\\Desktop\\New folder\\Hospital Manegment.accdb';
  const connectionString = `Driver={Microsoft Access Driver (*.mdb, *.accdb)};DBQ=${dbPath};Uid=Admin;Pwd=;`;

  let connection;
  try {
    connection = await odbc.connect(connectionString);

    const patient = {
      name: 'Abhishek ',
      dob: '1985-07-12',
      email: 'john@example.com',
      mobile: '1234567890',
      bloodGroup: 'A+',
      imagePath: 'C:\\images\\john.jpg',
      isActive: 1
    };

    // Manually build SQL (Access requires dates in #date# format)
    const sql = `
      INSERT INTO Patients ([Name], DOB, Email, Mobile, BloodGroup, ImagePath, IsActive)
      VALUES (
        '${patient.name.replace(/'/g, "''")}', 
        #${patient.dob}#, 
        '${patient.email.replace(/'/g, "''")}', 
        '${patient.mobile}', 
        '${patient.bloodGroup}', 
        '${patient.imagePath.replace(/'/g, "''")}', 
        ${patient.isActive}
      )
    `;

    await connection.query(sql);

    const result = await connection.query('SELECT * FROM Patients');
    console.log(result);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    if (connection) {
      try { await connection.close(); } catch (e) {}
    }
  }
}

main();
