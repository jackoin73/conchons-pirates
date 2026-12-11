// Test rapide : lance le serveur, connecte 3 joueurs, vérifie qu'ils jouent ensemble et qu'une manche se termine.
'use strict';
process.env.PORT = process.env.PORT || 8765;
const { server, rooms } = require('./index.js');
const WebSocket = require('ws');
const url = 'ws://localhost:' + process.env.PORT + '/ws';
const bots = [];
let fail = m => { console.error('ÉCHEC :', m); process.exit(1); };
function client(name) {
  const c = { name, ws: new WebSocket(url), snaps: 0, init: null, dead: null, ended: false };
  c.ws.on('open', () => c.ws.send(JSON.stringify({ t: 'hello', name })));
  c.ws.on('message', d => {
    const m = JSON.parse(d);
    if (m.t === 'init') c.init = m;
    else if (m.t === 'dead') c.dead = m;
    else if (m.me !== undefined) { c.snaps++; if (m.e.some(e => e[0] === 'end')) c.ended = true; }
  });
  // tourne en rond en tirant
  c.iv = setInterval(() => { if (c.ws.readyState === 1) c.ws.send(JSON.stringify({ t: 'i', x: Math.cos(Date.now() / 900), y: Math.sin(Date.now() / 900), f: 1, d: 0 })); }, 100);
  bots.push(c); return c;
}
const a = client('Alice'), b = client('Bob'), c = client('fuckface');
setTimeout(() => {
  if (rooms.size !== 1) fail('les 3 joueurs devraient être dans la même salle, salles = ' + rooms.size);
  for (const x of bots) if (!x.init || x.snaps < 10) fail(x.name + ' ne reçoit pas le jeu');
  const r = [...rooms][0];
  const names = [...r.conns.values()].map(c => c.name);
  if (names.includes('fuckface')) fail('gros mot non filtré');
  console.log('OK salle commune, pseudos :', names.join(', '), '| bateaux :', r.ships.size, '| photos reçues :', a.snaps);
  // accélère : la tempête se ferme
  r.storm.step = 3; r.storm.t = 999; r.storm.fromR = 10; for (const s of r.ships.values()) s.hp = 5;
}, 2500);
setTimeout(() => {
  if (!bots.some(x => x.ended)) fail('la manche ne se termine pas');
  if (!bots.some(x => x.dead)) fail('aucun joueur coulé');
  console.log('OK manche terminée, morts :', bots.map(x => x.name + '#' + (x.dead ? x.dead.rank : '-')).join(' '));
  for (const x of bots) { clearInterval(x.iv); x.ws.close(); }
  setTimeout(() => { if (rooms.size) fail('salle vide pas fermée'); console.log('OK salles fermées'); server.close(); process.exit(0); }, 300);
}, 6500);
