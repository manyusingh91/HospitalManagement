const express = require('express');
const { checkSchemaStatus } = require('../db/ensureSchema');

const router = express.Router();

router.get('/schema-status', async (req, res) => {
  try {
    const status = await checkSchemaStatus();
    res.json({ ok: true, ...status });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e.message || e) });
  }
});

module.exports = router;


