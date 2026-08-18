import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { activeConfig, pool } from './db/pool.js';
import { calculateEstimate, validateAnswers } from './services/calculator.js';
import { toPublicConfig } from './services/public-config.js';
import { validateConfigUpdate } from './services/config-validation.js';
import { issueToken, requireOwner } from './middleware/auth.js';

const app = express();
const allowedOrigins = new Set([process.env.CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173']);
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)), credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_, res) => res.json({ ok: true }));
app.get('/api/config', async (_, res, next) => {
  try { res.json(toPublicConfig(await activeConfig())); }
  catch (error) { next(error); }
});
app.post('/api/estimate', async (req, res, next) => {
  try {
    const { name, phone, email, answers } = req.body;
    const contactErrors = { ...(!name?.trim() ? { name: 'Name is required.' } : {}), ...(!phone?.trim() ? { phone: 'Phone is required.' } : {}), ...(!/^\S+@\S+\.\S+$/.test(email || '') ? { email: 'Enter a valid email.' } : {}) };
    const config = await activeConfig();
    const answerErrors = validateAnswers(config, answers);
    if (Object.keys(contactErrors).length || Object.keys(answerErrors).length) return res.status(422).json({ error: 'Please correct the highlighted fields.', fields: { ...contactErrors, ...answerErrors } });
    const estimate = calculateEstimate(config, answers);
    const id = `ld_${randomUUID().replaceAll('-', '').slice(0, 10)}`;
    await pool.query('INSERT INTO leads (id,config_version,name,phone,email,answers,estimate_low,estimate_high) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [id, config.config_version, name.trim(), phone.trim(), email.trim(), answers, estimate.estimate_low, estimate.estimate_high]);
    res.status(201).json({ ...estimate, currency: config.business.currency });
  } catch (error) { next(error); }
});
app.post('/api/auth/login', (req, res) => {
  const valid = req.body.username === process.env.ADMIN_USERNAME && req.body.password === process.env.ADMIN_PASSWORD;
  if (!valid) return res.status(401).json({ error: 'Incorrect username or password.' });
  res.cookie('northline_owner', issueToken(req.body.username), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000 });
  res.json({ ok: true });
});
app.post('/api/auth/logout', (_, res) => { res.clearCookie('northline_owner'); res.status(204).end(); });
app.get('/api/admin/config', requireOwner, async (_, res, next) => { try { res.json(await activeConfig()); } catch (error) { next(error); } });
app.put('/api/admin/config', requireOwner, async (req, res, next) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: currentRows } = await client.query('SELECT * FROM configs WHERE is_active = true FOR UPDATE');
    const current = currentRows[0];
    if (!current) { await client.query('ROLLBACK'); return res.status(503).json({ error: 'No active configuration exists.' }); }
    const nextConfig = req.body;
    const validationError = validateConfigUpdate(nextConfig);
    if (validationError) { await client.query('ROLLBACK'); return res.status(422).json({ error: validationError }); }
    await client.query('UPDATE configs SET is_active=false WHERE id=$1', [current.id]);
    const { rows } = await client.query('INSERT INTO configs (config_version,business,questions,modifiers,is_active) VALUES ($1,$2,$3,$4,true) RETURNING *', [current.config_version + 1, JSON.stringify(nextConfig.business), JSON.stringify(nextConfig.questions), JSON.stringify(nextConfig.modifiers)]);
    await client.query('COMMIT'); res.json(rows[0]);
  } catch (error) { await client.query('ROLLBACK'); next(error); }
  finally { client.release(); }
});
app.get('/api/admin/leads', requireOwner, async (_, res, next) => { try { const { rows } = await pool.query('SELECT * FROM leads ORDER BY captured_at DESC'); res.json(rows); } catch (error) { next(error); } });
app.get('/api/admin/leads.csv', requireOwner, async (_, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM leads ORDER BY captured_at DESC');
    const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const columns = ['id', 'captured_at', 'config_version', 'name', 'phone', 'email', 'estimate_low', 'estimate_high', 'answers'];
    const csv = [columns.join(','), ...rows.map(lead => columns.map(column => quote(column === 'answers' ? JSON.stringify(lead.answers) : lead[column])).join(','))].join('\n');
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="northline-leads.csv"' }).send(csv);
  } catch (error) { next(error); }
});
if (process.env.NODE_ENV === 'production') {
  const clientBuild = resolve(dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  app.use(express.static(clientBuild));
  app.get('*', (_, res) => res.sendFile(resolve(clientBuild, 'index.html')));
}
app.use((error, _, res, __) => { console.error(error); res.status(500).json({ error: 'Something went wrong. Please try again.' }); });
if (!process.env.VERCEL) app.listen(process.env.PORT || 4000, () => console.log(`API listening on ${process.env.PORT || 4000}`));

export default app;
