const express = require('express');
const fs = require('fs');
const { applyAppMiddleware } = require('./middleware/appMiddleware');
const { ensureSchema } = require('./db/ensureSchema');
const { DB_PATH } = require('./config');

const patients = require('./routes/patients');
const doctors = require('./routes/doctors');
const exportRoute = require('./routes/export');
const reviews = require('./routes/reviews');
const admin = require('./routes/admin');

async function createApp() {
  if (!fs.existsSync(DB_PATH)) {
    console.error('Database file not found at', DB_PATH);
  }
  await ensureSchema();

  const app = express();
  applyAppMiddleware(app);

  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.use('/api/patients', patients);
  app.use('/api/patients/:patientId/reviews', reviews);
  app.use('/api/doctors', doctors);
  app.use('/api/export', exportRoute);
  app.use('/api/admin', admin);

  return app;
}

module.exports = { createApp };


