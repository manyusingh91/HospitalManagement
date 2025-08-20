const express = require('express');
const { upload } = require('../middleware/uploads');
const { CONNECTION_STRING } = require('../config');
const { esc, odbcDate, withConnection } = require('../utils/db');

const router = express.Router();

router.post('/', upload.single('image'), async (req, res) => {
  const { name, dob, email, mobile, bloodGroup } = req.body;
  const filePath = req.file ? ('/uploads/' + req.file.filename) : null;
  if (!name) return res.status(400).json({ error: 'name is required' });
  try {
    const sql =
      "INSERT INTO [Doctors] ([Name], [DOB], [Email], [Mobile], [BloodGroup], [ImagePath], [IsActive]) " +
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
    const rows = await withConnection(CONNECTION_STRING, (conn) => conn.query(`SELECT * FROM [Doctors] ${where} ORDER BY [DoctorID] DESC`));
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
    await withConnection(CONNECTION_STRING, (conn) => conn.query(`UPDATE [Doctors] SET ${updates.join(', ')} WHERE [DoctorID] = ${id}`));
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  try { await withConnection(CONNECTION_STRING, (conn) => conn.query(`DELETE FROM [Doctors] WHERE [DoctorID] = ${id}`)); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

module.exports = router;


