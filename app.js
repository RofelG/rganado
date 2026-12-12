const express = require('express');
const path = require('node:path');
const projects = require('./data/projects');

function createApp({ tagId = process.env.GOOGLE_TAG_ID || '' } = {}) {
  if (tagId && !/^(?:G|GT|AW)-[A-Z0-9]+$/.test(tagId)) {
    throw new Error('GOOGLE_TAG_ID must be a Google tag ID, such as G-XXXXXXXXXX');
  }

  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "script-src 'self' https://www.googletagmanager.com",
        "connect-src 'self' https://*.google-analytics.com",
        "style-src 'self' https://cdn.jsdelivr.net https://fonts.googleapis.com",
        "style-src-attr 'unsafe-inline'",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com",
        "media-src 'self'",
      ].join('; '),
      'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    });
    next();
  });

  app.get('/api/projects', (req, res) => {
    res.json(projects);
  });

  app.get('/api/config', (req, res) => {
    res.json({ tagId });
  });

  const clientBuild = path.join(__dirname, 'client', 'dist');

  // The React/Vite production build owns every non-API route.
  app.use(express.static(clientBuild));
  app.get('{*splat}', (req, res) => {
    res.sendFile(path.join(clientBuild, 'index.html'));
  });

  return app;
}

const app = createApp();
module.exports = app;
module.exports.createApp = createApp;
