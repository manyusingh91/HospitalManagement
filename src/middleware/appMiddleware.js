const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const { PUBLIC_DIR, UPLOADS_DIR } = require('../config');

function applyAppMiddleware(app) {
  if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR);
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

  app.use(cors());
  app.use(express.json({ limit: '5mb' }));
  app.use(morgan('dev'));
  app.use('/uploads', express.static(UPLOADS_DIR));
  app.use(express.static(PUBLIC_DIR));
}

module.exports = { applyAppMiddleware };


