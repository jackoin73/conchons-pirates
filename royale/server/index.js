// ---------- Cochon Royale : serveur multijoueur ----------
// Un seul process Node : sert le jeu (dossier public/) et les parties en WebSocket sur /ws.
// Lancer : npm install && npm start   (port : variable PORT, 8080 par défaut)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { Room, C } = require('../public/sim.js');

const PORT = +process.env.PORT || 8080;
const PUBLIC = path.join(__dirname, '..', 'public');
const MAX_CONN = +process.env.MAX_CONN || 400;      // garde-fou pour un petit serveur
const MAX_PER_IP = 6;

const rooms = new Set();
const byCode = new Map();
let totalGames = 0;

// ---------- fichiers du jeu ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
  if (url.pathname === '/stats') {
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
    let humans = 0; for (const r of rooms) humans += r.humans();
    return res.end(JSON.stringify({ rooms: rooms.size, players: humans, games: totalGames, uptime: Math.round(process.uptime()) }));
  }
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(data);
  });
});

// ---------- matchmaking ----------
function findRoom(code, avoid) {
  if (code) {
    code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (code) {
      let r = byCode.get(code);
      if (!r) { r = new Room({ code }); rooms.add(r); byCode.set(code, r); totalGames++; }
      return r;
    }
  }
  // la salle publique la plus remplie qui accepte encore du monde : les joueurs se retrouvent ensemble
  let best = null;
  for (const r of rooms) {
    if (r === avoid || !r.joinable()) continue;
    if (!best || r.humans() > best.humans()) best = r;
  }
  if (!best) { best = new Room(); rooms.add(best); totalGames++; }
  return best;
}

function closeIfEmpty(r) {
  if (r.humans() > 0) return;
  rooms.delete(r);
  if (r.code) byCode.delete(r.code);
}

// ---------- WebSocket ----------
// Messages compressés : environ 1,5 Ko/s par joueur au lieu de 6, car l'offre gratuite de Render s'arrête à 5 Go par mois.
const wss = new WebSocketServer({
  server, path: '/ws', maxPayload: 1024,
  perMessageDeflate: { threshold: 200, zlibDeflateOptions: { level: 3, memLevel: 6, windowBits: 13 }, clientNoContextTakeover: true },
});
// Limite de connexions par adresse IP, sans garder l'adresse : la clé est une empreinte (HMAC tronqué)
// salée au hasard à chaque démarrage. Rien n'est écrit sur disque ni dans les logs.
const perIp = new Map();
const IP_SALT = crypto.randomBytes(32);
function ipKey(req) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  return crypto.createHmac('sha256', IP_SALT).update(ip).digest('hex').slice(0, 16);
}

wss.on('connection', (ws, req) => {
  const key = ipKey(req);
  if (wss.clients.size > MAX_CONN || (perIp.get(key) || 0) >= MAX_PER_IP) { ws.close(1013, 'full'); return; }
  perIp.set(key, (perIp.get(key) || 0) + 1);

  let room = null, id = 0, msgs = 0, name = '';
  const conn = { send: s => { if (ws.readyState === 1 && ws.bufferedAmount < 256 * 1024) ws.send(s); } };
  const enter = (code, avoid) => {
    if (room) { room.leave(id); closeIfEmpty(room); }
    room = findRoom(code, avoid);
    id = room.join(conn, name);
  };

  ws.on('message', data => {
    if (++msgs > 80) return; // anti-spam : 80 messages par seconde max
    let m;
    try { m = JSON.parse(data); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hello') {
      if (room) return;
      name = String(m.name || '').slice(0, 24);
      enter(m.room);
    } else if (m.t === 'next') {
      // rejouer tout de suite : nouvelle salle publique (ou la même salle privée)
      if (room && room.code) return;
      enter(null, room);
    } else if (m.t === 'ping') {
      ws.send(JSON.stringify({ t: 'pong', c: m.c }));
    } else if (room) room.input(id, m);
  });
  const timer = setInterval(() => { msgs = 0; }, 1000);
  ws.on('close', () => {
    clearInterval(timer);
    perIp.set(key, perIp.get(key) - 1); if (perIp.get(key) <= 0) perIp.delete(key);
    if (room) { room.leave(id); closeIfEmpty(room); }
  });
  ws.on('error', () => {});
});

// ---------- boucle de jeu ----------
let last = Date.now(), acc = 0;
const STEP = 1000 / C.TICK;
setInterval(() => {
  const now = Date.now();
  acc += Math.min(250, now - last); last = now;
  while (acc >= STEP) {
    acc -= STEP;
    for (const r of rooms) r.tick();
  }
}, STEP / 2);

server.listen(PORT, () => console.log('Cochon Royale sur le port ' + PORT));
module.exports = { server, rooms };
