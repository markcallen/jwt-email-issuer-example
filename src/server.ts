import express from 'express';
import cors from 'cors';
import path from 'path';
import 'dotenv/config';
import { createJwtRouter } from 'jwt-email-issuer/express';
import { verifyToken } from 'jwt-email-issuer';

import { OpenFeature } from '@openfeature/server-sdk';
import { DevCycleProvider } from '@devcycle/nodejs-server-sdk';

const DVC_KEY = process.env.DVC_SERVER_SDK_KEY || '';
const FLAG_KEY = 'beta-experience';

OpenFeature.setProviderAndWait(new DevCycleProvider(DVC_KEY));
const client = OpenFeature.getClient();

const app = express();
app.use(cors({ origin: ['http://localhost:5173'], credentials: true }));
app.use(express.json());

const JWT_OPTIONS = {
  issuer: 'com.example.issuer',
  audience: 'com.example.web',
  expiresIn: '10m',
}

app.use(
  createJwtRouter(JWT_OPTIONS),
);

app.get('/api/experience', async (req, res) => {
  const auth = req.header('authorization') || '';
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = auth.substring('Bearer '.length);

  // Demo only: decode instead of verify. For production, use jwt.verify and validate iss/aud/exp.
  const payload = await verifyToken(token, JWT_OPTIONS);
  const email = payload?.email;
  if (!email) return res.status(400).json({ error: 'Token missing email' });

  const context = { targetingKey: email, email };
  const enabled = await client.getBooleanValue(FLAG_KEY, false, context);

  if (enabled) {
    return res.json({
      email, flag: FLAG_KEY, enabled, variant: 'beta',
      message: `Welcome to the new experience, ${email}!`,
      ui: { theme: 'v2', showNewDashboard: true, quickActions: ['Create Project','Invite Teammate','AI Assist'] },
    });
  }

  return res.json({
    email, flag: FLAG_KEY, enabled, variant: 'classic',
    message: `Hello ${email}. You're on the stable experience.`,
    ui: { theme: 'v1', showNewDashboard: false, quickActions: ['Create Project'] },
  });
});

// Serve static files from web/dist
app.use(express.static(path.join(__dirname, '../web/dist')));

// Catch-all handler for SPA routing - serve index.html for all non-API routes
app.use((req, res, next) => {
  // Don't serve index.html for API routes
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Not found' });
  }
  // Serve index.html for all other routes (SPA fallback)
  res.sendFile(path.join(__dirname, '../web/dist/index.html'));
});

app.listen(3000, () => console.log('Server on http://localhost:3000'));
