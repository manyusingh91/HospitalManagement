const express = require('express');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { CONNECTION_STRING } = require('../config');
const { withConnection } = require('../utils/db');

const router = express.Router();

router.get('/active/:type', async (req, res) => {
  const type = (req.params.type || '').toLowerCase();
  const format = (req.query.format || 'pdf').toLowerCase();
  if (!['patients', 'doctors'].includes(type)) return res.status(400).json({ error: 'type must be patients or doctors' });
  if (!['pdf', 'excel', 'xlsx'].includes(format)) return res.status(400).json({ error: 'format must be pdf or excel' });
  try {
    const rows = await withConnection(CONNECTION_STRING, (conn) => conn.query(
      `SELECT * FROM [${type === 'patients' ? 'Patients' : 'Doctors'}] WHERE [IsActive] = TRUE ORDER BY [${type === 'patients' ? 'PatientID' : 'DoctorID'}] DESC`
    ));

    if (format === 'pdf') {
      const doc = new PDFDocument({ margin: 30, size: 'A4' });
      const filename = `${type}_active_${Date.now()}.pdf`;
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'application/pdf');
      doc.pipe(res);
      doc.fontSize(18).text(`Active ${type.charAt(0).toUpperCase() + type.slice(1)}`, { align: 'center' });
      doc.moveDown();
      rows.forEach((r, idx) => {
        doc.fontSize(11).text(`${idx + 1}. Name: ${r.Name || ''}`);
        if (r.Email) doc.text(`   Email: ${r.Email}`);
        if (r.Mobile) doc.text(`   Mobile: ${r.Mobile}`);
        if (r.BloodGroup) doc.text(`   Blood Group: ${r.BloodGroup}`);
        if (r.DOB) doc.text(`   DOB: ${new Date(r.DOB).toLocaleDateString()}`);
        doc.moveDown(0.5);
      });
      doc.end();
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Active');
    sheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'DOB', key: 'dob', width: 15 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Mobile', key: 'mobile', width: 18 },
      { header: 'Blood Group', key: 'bloodGroup', width: 12 },
    ];
    rows.forEach((r) => {
      sheet.addRow({
        id: r.PatientID || r.DoctorID,
        name: r.Name,
        dob: r.DOB ? new Date(r.DOB).toISOString().slice(0, 10) : '',
        email: r.Email || '',
        mobile: r.Mobile || '',
        bloodGroup: r.BloodGroup || ''
      });
    });
    const filename = `${type}_active_${Date.now()}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    await workbook.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

module.exports = router;


