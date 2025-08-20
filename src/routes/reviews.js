const express = require('express');
const { CONNECTION_STRING } = require('../config');
const { esc, withConnection } = require('../utils/db');

const router = express.Router({ mergeParams: true });

router.post('/', async (req, res) => {
  const patientId = Number(req.params.patientId || req.params.id);
  const { doctorId, comment } = req.body;
  if (!doctorId) return res.status(400).json({ error: 'doctorId is required' });
  try {
    const countRows = await withConnection(CONNECTION_STRING, (conn) => conn.query(`SELECT COUNT(*) AS Cnt FROM [Reviews] WHERE [PatientID] = ${patientId}`));
    const currentCount = Number(countRows[0]?.Cnt || 0);
    if (currentCount >= 3) return res.status(400).json({ error: 'Patient already has 3 reviews' });

    await withConnection(CONNECTION_STRING, async (conn) => {
      await conn.query(
        "INSERT INTO [Reviews] ([PatientID], [DoctorID], [Comment]) " +
        `VALUES (${patientId}, ${Number(doctorId)}, '${esc(comment || '')}')`
      );
    });
    const afterRows = await withConnection(CONNECTION_STRING, (conn) => conn.query(`SELECT COUNT(*) AS Cnt FROM [Reviews] WHERE [PatientID] = ${patientId}`));
    res.status(201).json({ ok: true, totalReviews: Number(afterRows[0]?.Cnt || 0) });
  } catch (e) {
    const msg = String(e && e.message || e || '');
    if (/duplicate|unique/i.test(msg)) return res.status(400).json({ error: 'This doctor has already reviewed this patient' });
    res.status(500).json({ error: msg });
  }
});

router.get('/', async (req, res) => {
  const patientId = Number(req.params.patientId || req.params.id);
  try {
    const rows = await withConnection(CONNECTION_STRING, (conn) => conn.query(
      `SELECT r.*, d.[Name] AS DoctorName FROM [Reviews] r LEFT JOIN [Doctors] d ON d.[DoctorID] = r.[DoctorID] WHERE r.[PatientID] = ${patientId} ORDER BY r.[ReviewID] DESC`
    ));
    res.json(rows);
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

module.exports = router;


