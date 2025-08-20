const express = require('express');
const { upload } = require('../middleware/uploads');
const { CONNECTION_STRING } = require('../config');
const { esc, odbcDate, odbcTimestamp, withConnection } = require('../utils/db');

const router = express.Router();

router.get('/health', async (req, res) => {
  try { await withConnection(CONNECTION_STRING, (c) => c.query('SELECT 1')); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ ok: false, error: String(e.message || e) }); }
});

router.post('/', upload.single('image'), async (req, res) => {
  const { name, dob, email, mobile, bloodGroup } = req.body;
  const filePath = req.file ? ('/uploads/' + req.file.filename) : null;
  if (!name) return res.status(400).json({ error: 'name is required' });
  try {
    const sql =
      "INSERT INTO [Patients] ([Name], [DOB], [Email], [Mobile], [BloodGroup], [ImagePath], [IsActive]) " +
      `VALUES ('${esc(name)}', ${dob ? odbcDate(dob) : 'NULL'}, '${esc(email || '')}', '${esc(mobile || '')}', ` +
      `'${esc(bloodGroup || '')}', ${filePath ? `'${esc(filePath)}'` : 'NULL'}, TRUE)`;
    const newId = await withConnection(CONNECTION_STRING, async (conn) => {
      await conn.query(sql);
      const [{ NewID }] = await conn.query('SELECT @@IDENTITY AS NewID');
      return NewID;
    });
    res.status(201).json({ id: newId, imagePath: filePath });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

router.get('/', async (req, res) => {
  const active = req.query.active;
  const where = active === '1' || active === 'true' ? 'WHERE [IsActive] = TRUE' : '';
  try {
    const rows = await withConnection(CONNECTION_STRING, (conn) => conn.query(`SELECT * FROM [Patients] ${where} ORDER BY [PatientID] DESC`));
    res.json(rows);
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

router.get("/", async (req, res) => {
  try {
    const rows = await withConnection(CONNECTION_STRING, (conn) => conn.query(`SELECT * FROM [Patients] WHERE [IsActive] = TRUE ORDER BY [PatientID] DESC`));
    res.json(rows);
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

router.put('/:id', upload.single('image'), async (req, res) => {
  const id = Number(req.params.id);
  const { name, dob, email, mobile, bloodGroup, isActive } = req.body;
  const filePath = req.file ? ('/uploads/' + req.file.filename) : null;
  const updates = [];
  if (name != null) updates.push(`[Name] = '${esc(name)}'`);
  if (dob != null) updates.push(`[DOB] = ${dob ? odbcDate(dob) : 'NULL'}`);
  if (email != null) updates.push(`[Email] = '${esc(email)}'`);
  if (mobile != null) updates.push(`[Mobile] = '${esc(mobile)}'`);
  if (bloodGroup != null) updates.push(`[BloodGroup] = '${esc(bloodGroup)}'`);
  if (filePath) updates.push(`[ImagePath] = '${esc(filePath)}'`);
  if (isActive != null) updates.push(`[IsActive] = ${String(isActive) === 'false' ? 'FALSE' : 'TRUE'}`);
  if (!updates.length) return res.status(400).json({ error: 'No fields to update' });
  try {
    await withConnection(CONNECTION_STRING, (conn) => conn.query(`UPDATE [Patients] SET ${updates.join(', ')} WHERE [PatientID] = ${id}`));
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  try { await withConnection(CONNECTION_STRING, (conn) => conn.query(`DELETE FROM [Patients] WHERE [PatientID] = ${id}`)); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

router.post('/:id/discharge', async (req, res) => {
  const id = Number(req.params.id);
  const { doctorId } = req.body;
  if (!doctorId) return res.status(400).json({ error: 'doctorId is required' });
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const ts = `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
  try {
    await withConnection(CONNECTION_STRING, (conn) => conn.query(
      `UPDATE [Patients] SET [IsActive] = FALSE, [DischargedByDoctorID] = ${Number(doctorId)}, [DischargeDate] = ${odbcTimestamp(ts)} WHERE [PatientID] = ${id}`
    ));
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

module.exports = router;


