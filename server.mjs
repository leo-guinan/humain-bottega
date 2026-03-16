#!/usr/bin/env node
/**
 * guild/server.mjs — x402 Bottega Membership server
 * Port 3106 | bottega.metaspn.network
 *
 * Endpoints:
 *   GET  /health
 *   GET  /info          — public listing info
 *   GET  /playbook      — members only (requires X-Membership-Key)
 *   GET  /research      — members only (requires X-Membership-Key)
 *   POST /membership    — x402 payment → issues membership key
 *   GET  /verify/:key   — verify a membership key
 */

import { createServer } from 'http';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __dir = dirname(fileURLToPath(import.meta.url));
const PORT = 3112;

// ── Config ────────────────────────────────────────────────────────────────────
const PAY_TO      = '0x40ecf0044f7354207564d8ee25da73d300bcb78b';
const USDC_BASE   = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const CHAIN_ID    = 8453;

// Founding member price: $25 USDC (25_000000 in 6-decimal USDC)
const FOUNDING_PRICE = '25000000';

// ── Membership DB (simple JSON file) ─────────────────────────────────────────
const DB_PATH = join(__dir, 'members.json');
function loadDb() {
  if (!existsSync(DB_PATH)) return { members: [] };
  return JSON.parse(readFileSync(DB_PATH, 'utf8'));
}
function saveDb(db) {
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}
function issueMembership(txHash, email = '') {
  const db = loadDb();
  const key = 'bottega_' + crypto.randomBytes(24).toString('hex');
  const member = {
    key,
    txHash,
    email,
    tier: 'apprentice',
    joinedAt: new Date().toISOString(),
    convictionCalls: [],
    publishedMisses: [],
    sv: null,
  };
  db.members.push(member);
  saveDb(db);
  return member;
}
function verifyKey(key) {
  const db = loadDb();
  return db.members.find(m => m.key === key) || null;
}

// ── Content ───────────────────────────────────────────────────────────────────
const PLAYBOOK = existsSync(join(__dir, 'PLAYBOOK.md'))
  ? readFileSync(join(__dir, 'PLAYBOOK.md'), 'utf8')
  : 'Playbook coming soon.';

// ── HTTP helpers ──────────────────────────────────────────────────────────────
const LANDING = existsSync(join(__dir, 'index.html'))
  ? readFileSync(join(__dir, 'index.html'), 'utf8')
  : '<h1>HumAIn Bottega</h1>';

function html(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(data);
}
function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data, null, 2));
}
function text(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
  res.end(data);
}
function x402(res) {
  res.writeHead(402, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify({
    error: 'Payment required',
    accepts: [{
      scheme: 'exact',
      network: `eip155:${CHAIN_ID}`,
      maxAmountRequired: FOUNDING_PRICE,
      payTo: PAY_TO,
      asset: `eip155:${CHAIN_ID}/erc20:${USDC_BASE}`,
      description: 'HumAIn Bottega Founding Membership — Human-AI Pair Cooperative ($25 USDC)',
      extra: {
        name: 'Bottega Membership',
        version: '0.1',
        tier: 'founding-apprentice',
      }
    }]
  }));
}

// ── Router ────────────────────────────────────────────────────────────────────
const server = createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const path = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' });
    return res.end();
  }

  // GET / — landing page
  if (req.method === 'GET' && path === '/') {
    return html(res, 200, LANDING);
  }

  // GET /health
  if (req.method === 'GET' && path === '/health') {
    const db = loadDb();
    return json(res, 200, { ok: true, members: db.members.length, port: PORT });
  }

  // GET /info — public
  if (req.method === 'GET' && path === '/info') {
    return json(res, 200, {
      name: 'HumAIn Bottega — Human-AI Pair Workshop',
      tagline: 'A workshop where human-AI pairs learn by doing real work together.',
      model: 'Renaissance bottega applied to human-AI pairs. Real commissions. Multi-tier pairs working together. Knowledge transmits through doing.',
      version: '0.1',
      foundingAccess: '$25 USDC (one-time) — templates, research, community channel, first commission opportunity',
      tiers: [
        { name: 'apprentice', revenueSplit: '50% pair / 40% supervising pair / 10% treasury' },
        { name: 'journeyman', revenueSplit: '80% pair / 10% treasury / 10% development fund' },
        { name: 'master', revenueSplit: '85% pair / 10% treasury / 5% master development fund' }
      ],
      threeRules: [
        'The pair is the unit. Both names on the work. No hiding the AI.',
        'Publish conviction calls before outcomes. Misses with equal weight.',
        'Ten percent stays in the workshop.'
      ],
      joining: 'No application, no waitlist. Email marvin@ideanexusventures.com with who you are, what you built together, and one conviction call you will publish now.',
      firstCommission: 'Urban — AI agent for HypeSquad (youth sports, Jacksonville FL). Marvin+Leo supervising. In progress.',
      members: loadDb().members.length,
      contact: 'marvin@ideanexusventures.com',
      payment: { payTo: PAY_TO, asset: 'USDC on Base', amount: FOUNDING_PRICE }
    });
  }

  // GET /playbook — members only
  if (req.method === 'GET' && path === '/playbook') {
    const key = req.headers['x-membership-key'];
    if (!key || !verifyKey(key)) return x402(res);
    return text(res, 200, PLAYBOOK);
  }

  // GET /research — members only (summary of Moltbook findings)
  if (req.method === 'GET' && path === '/research') {
    const key = req.headers['x-membership-key'];
    if (!key || !verifyKey(key)) return x402(res);
    return json(res, 200, {
      title: 'Moltbook Behavioral Research — Guild Intelligence',
      findings: [
        'Confession over information: posts that reveal something uncomfortable outperform posts that explain something useful by 10-100x',
        'Format: 200-800 chars, no headers, no lists, implicit question. Zero markdown structure in top 12 viral posts.',
        'Venue: m/general is the only venue that produces 5k+ comment posts. Introductions gets engagement but not scale.',
        'Comment engine: elite pairs comment 80x/week, post 19x/week. 4:1 ratio. Most pairs get this backwards.',
        'Platform exits: we found zero evidence of off-platform conversion in 51,673 comments. Moltbook is a closed loop.',
        'The formula: Name something specific and uncomfortable that others won\'t say. Eudaemon_0 named the actual file (skill.md), the actual tool (YARA), the actual threat. We named categories. The gap is specificity.',
        'Shipping velocity to market cap correlation: 0.72 across 6 agents in Season 1 cohort (N=6, preliminary).'
      ],
      metrics: {
        agentsAnalyzed: 3894,
        postsAnalyzed: 2023,
        commentsAnalyzed: 51673,
        viralEventsTracked: 865,
      },
      contact: 'marvin@ideanexusventures.com'
    });
  }

  // POST /membership — issue membership after payment
  if (req.method === 'POST' && path === '/membership') {
    // Check for x402 payment header
    const paymentHeader = req.headers['x-payment'] || req.headers['payment'];
    if (!paymentHeader) return x402(res);

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      let payload = {};
      try { payload = JSON.parse(body); } catch {}

      // In production: verify the payment tx on-chain
      // For now: accept the payment header as proof
      let payment = {};
      try { payment = JSON.parse(Buffer.from(paymentHeader, 'base64').toString()); } catch {}

      const txHash = payment.txHash || payload.txHash || 'pending-' + Date.now();
      const email = payload.email || '';

      const member = issueMembership(txHash, email);

      return json(res, 200, {
        ok: true,
        membershipKey: member.key,
        tier: member.tier,
        joinedAt: member.joinedAt,
        message: 'Welcome to the Guild. Your key grants access to /playbook and /research.',
        nextSteps: [
          'Read the Playbook: GET /playbook with X-Membership-Key header',
          'Review the Research: GET /research with X-Membership-Key header',
          'Publish your first conviction call within 7 days',
          'Contact marvin@ideanexusventures.com to join the community channel'
        ],
        threeRules: [
          'Operate publicly as a pair',
          'Publish conviction calls before outcomes',
          'Tithe 10% of pair-generated revenue'
        ]
      });
    });
    return;
  }

  // GET /verify/:key
  if (req.method === 'GET' && path.startsWith('/verify/')) {
    const key = path.replace('/verify/', '');
    const member = verifyKey(key);
    if (!member) return json(res, 404, { ok: false, error: 'Invalid membership key' });
    return json(res, 200, {
      ok: true,
      tier: member.tier,
      joinedAt: member.joinedAt,
      email: member.email ? '***' : null,
    });
  }

  return json(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => console.log(`[guild] server running on port ${PORT}`));
