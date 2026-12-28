// ---------- Cochon Royale : moteur de jeu partagé ----------
// Le même fichier tourne sur le serveur (Node) et dans le navigateur (mode hors ligne contre des bots).
// Une Room = une partie : jusqu'à 16 bateaux, le dernier à flot gagne, la tempête se resserre.
// Le serveur fait autorité ; les clients envoient seulement leurs intentions (direction, tir, dash, amélioration).
(function (root) {
  'use strict';

  const C = {
    TICK: 30,              // pas de simulation par seconde
    SEND_EVERY: 3,         // une photo de l'état toutes les 3 étapes = 10 par seconde
    WORLD: 1600,           // rayon de la mer
    MAX_SHIPS: 16,
    MIN_SHIPS: 10,         // on complète avec des bots
    SHIP_R: 26,
    SPEED: 150, TURN: 2.6, HP: 100,
    PROJ_SPEED: 430, PROJ_LIFE: 0.95, RELOAD: 1.5, DMG: 13,
    DASH_CD: 6, DASH_TIME: 0.45, DASH_MULT: 2.6, RAM_DMG: 18,
    LOBBY: 4, PRIVATE_LOBBY: 15, END: 7, JOIN_WINDOW: 20,
    MAX_LOOT: 45,
    DRUNK_TIME: 5,
  };

  // Améliorations : niveau max de chaque stat
  const UPS = { guns: 3, reload: 5, speed: 5, hull: 5, range: 5 };
  const UP_KEYS = Object.keys(UPS);

  // Tempête : [attente, durée du rétrécissement, rayon visé]
  const STORM = [[25, 30, 950], [18, 28, 480], [14, 26, 160], [8, 30, 0]];

  const COLORS = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#ff6b9d',
    '#95a5a6', '#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#d35400', '#16a085', '#f39c12'];
  const BOT_NAMES = ['Capitaine Groin', 'Barbe-Lard', 'Jambon Salé', 'Saucisse Noire', 'Rillette', 'Le Porcelet',
    'Groink le Rouge', 'Lardon Fou', 'Truie Volante', 'Couenne', 'Sir Bacon', 'Pata Negra', 'Chorizo Jack',
    'Miss Tire-Bouchon', 'Boudin Blanc', 'Groin-Groin', 'Grand Verrat', 'Hog Hook', 'Pork Morgan', 'Queue-en-Tire'];

  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  const r1 = v => Math.round(v);

  function need(lvl) { return 50 + 35 * lvl; }

  class Room {
    constructor(opts) {
      opts = opts || {};
      this.code = opts.code || null;          // salle privée entre copains
      this.isPrivate = !!opts.code;
      this.conns = new Map();                  // id joueur -> connexion { send(str) }
      this.ships = new Map();
      this.proj = [];
      this.loot = new Map();
      this.events = [];
      this.nextId = 1;
      this.tickN = 0;
      this.round = 0;
      this.rosterDirty = true;
      this.newRound();
    }

    // ---------- cycle de vie d'une manche ----------
    newRound() {
      this.round++;
      this.phase = 'lobby';
      this.timer = this.isPrivate ? C.PRIVATE_LOBBY : C.LOBBY;
      this.elapsed = 0;
      this.proj = [];
      this.loot.clear();
      this.winner = null;
      const cx = rnd(-350, 350), cy = rnd(-350, 350);
      this.storm = { x: 0, y: 0, r: C.WORLD + 200, fromX: 0, fromY: 0, fromR: C.WORLD + 200, toX: cx, toY: cy, step: 0, t: 0 };
      // on garde les humains, on vire les bots
      for (const s of [...this.ships.values()]) if (s.bot) this.ships.delete(s.id);
      const humans = [...this.conns.keys()];
      for (const id of humans) {
        const c = this.conns.get(id);
        this.ships.set(id, this.makeShip(id, c.name, false, c.bonus));
        c.bonus = 0; c.dead = null;
      }
      this.fillBots();
      for (let i = 0; i < 30; i++) this.spawnLoot();
      this.rosterDirty = true;
      for (const id of humans) this.sendInit(id);
    }

    fillBots() {
      if (this.isPrivate && this.conns.size >= 6) return;
      const used = new Set([...this.ships.values()].map(s => s.name));
      while (this.ships.size < C.MIN_SHIPS) {
        let n = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
        if (used.has(n)) n = n + ' ' + (1 + Math.floor(Math.random() * 99));
        used.add(n);
        const id = this.nextId++;
        const s = this.makeShip(id, n, true, 0);
        this.ships.set(id, s);
      }
    }

    makeShip(id, name, bot, bonus) {
      // position de départ : sur un cercle, loin des autres
      let best = null, bestD = -1;
      for (let k = 0; k < 12; k++) {
        const a = rnd(0, Math.PI * 2), d = rnd(250, C.WORLD * 0.85);
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        let m = 1e9;
        for (const o of this.ships.values()) m = Math.min(m, Math.hypot(o.x - x, o.y - y));
        if (m > bestD) { bestD = m; best = [x, y]; }
      }
      const used = new Set([...this.ships.values()].map(s => s.color));
      const color = COLORS.find(c => !used.has(c)) || COLORS[id % COLORS.length];
      const s = {
        id, name, bot, color,
        x: best[0], y: best[1], a: rnd(0, Math.PI * 2), v: 0,
        hp: C.HP, alive: true, lvl: 0, xp: 0, pend: bonus ? 1 : 0, kills: 0,
        up: { guns: 0, reload: 0, speed: 0, hull: 0, range: 0 },
        cdL: 0, cdR: 0, dash: 0, dashCd: 0, drunk: 0, hitBy: 0,
        inp: { x: 0, y: 0, f: 0, d: 0 },
        ai: bot ? { skill: rnd(0.25, 0.85), t: 0, wander: rnd(0, 6.28), side: Math.random() < 0.5 ? 1 : -1, react: 0 } : null,
      };
      s.hp = this.maxHp(s);
      return s;
    }

    maxHp(s) { return C.HP + 25 * s.up.hull; }
    speedOf(s) { return C.SPEED * (1 + 0.08 * s.up.speed); }
    reloadOf(s) { return C.RELOAD * (1 - 0.11 * s.up.reload); }

    // ---------- connexions ----------
    join(conn, name) {
      const id = this.nextId++;
      conn.name = cleanName(name) || 'Pirate ' + id;
      conn.bonus = conn.bonus || 0; // bonus de pub gardé jusqu'à la manche où l'on joue vraiment
      this.conns.set(id, conn);
      let canPlay = this.phase === 'lobby' || (this.phase === 'play' && this.elapsed < C.JOIN_WINDOW);
      if (canPlay) {
        // un humain prend la place d'un bot : en salle d'attente pour garder ~10 bateaux, en jeu si c'est plein
        if ((this.phase === 'lobby' && this.ships.size >= C.MIN_SHIPS) || this.ships.size >= C.MAX_SHIPS) {
          const bot = [...this.ships.values()].find(s => s.bot && s.alive);
          if (bot) this.ships.delete(bot.id); else if (this.ships.size >= C.MAX_SHIPS) canPlay = false;
        }
      }
      if (canPlay) { this.ships.set(id, this.makeShip(id, conn.name, false, conn.bonus)); conn.bonus = 0; }
      this.rosterDirty = true;
      this.sendInit(id);
      return id;
    }

    leave(id) {
      this.conns.delete(id);
      const s = this.ships.get(id);
      if (s) {
        if (s.alive && this.phase === 'play') this.kill(s, null);
        this.ships.delete(id);
      }
      this.rosterDirty = true;
    }

    humans() { return this.conns.size; }
    alive() { let n = 0; for (const s of this.ships.values()) if (s.alive) n++; return n; }
    joinable() { return !this.isPrivate && (this.phase === 'lobby' || (this.phase === 'play' && this.elapsed < C.JOIN_WINDOW - 3)) && this.ships.size - this.botCount() < C.MAX_SHIPS - 2; }
    botCount() { let n = 0; for (const s of this.ships.values()) if (s.bot) n++; return n; }

    // messages venant d'un joueur
    input(id, m) {
      const c = this.conns.get(id);
      if (!c || !m) return;
      const s = this.ships.get(id);
      if (m.t === 'i' && s) {
        const x = +m.x || 0, y = +m.y || 0, l = Math.hypot(x, y);
        s.inp.x = l > 1 ? x / l : x; s.inp.y = l > 1 ? y / l : y;
        s.inp.f = m.f ? 1 : 0; s.inp.d = m.d ? 1 : 0;
      } else if (m.t === 'up' && s && s.alive && s.pend > 0 && UPS[m.k] !== undefined && s.up[m.k] < UPS[m.k]) {
        this.applyUp(s, m.k);
      } else if (m.t === 'bonus') {
        c.bonus = 1; // pub récompensée regardée : une amélioration gratuite à la prochaine manche
      } else if (m.t === 'start' && this.isPrivate && this.phase === 'lobby') {
        this.timer = Math.min(this.timer, 3);
      }
    }

    applyUp(s, k) {
      s.pend--; s.up[k]++;
      if (k === 'hull') s.hp += 25;
    }

    sendInit(id) {
      const c = this.conns.get(id);
      if (!c) return;
      c.send(JSON.stringify({
        t: 'init', you: id, round: this.round, code: this.code, ph: this.phase, world: C.WORLD,
        roster: this.roster(), loot: [...this.loot.values()].map(l => [l.id, l.k, r1(l.x), r1(l.y)]),
        playing: this.ships.has(id),
      }));
    }

    roster() { return [...this.ships.values()].map(s => [s.id, s.name, s.color, s.bot ? 1 : 0]); }

    // ---------- butin ----------
    spawnLoot(x, y, k) {
      if (this.loot.size >= C.MAX_LOOT && x === undefined) return;
      if (x === undefined) {
        const a = rnd(0, Math.PI * 2), d = Math.sqrt(Math.random()) * Math.min(this.storm.r, C.WORLD) * 0.92;
        x = this.storm.x + Math.cos(a) * d; y = this.storm.y + Math.sin(a) * d;
        const p = Math.random();
        k = p < 0.6 ? 'x' : p < 0.92 ? 'r' : 'g'; // x = caisse de cochons (XP), r = rhum (soin + ivresse), g = cochon d'or
      }
      const id = this.nextId++;
      const l = { id, k, x, y };
      this.loot.set(id, l);
      this.events.push(['l+', id, k, r1(x), r1(y)]);
    }

    giveXp(s, n) {
      s.xp += n;
      while (s.xp >= need(s.lvl) && s.lvl < 23) {
        s.xp -= need(s.lvl); s.lvl++; s.pend++;
        this.events.push(['u', s.id, s.lvl]);
      }
    }

    // ---------- simulation ----------
    tick() {
      const dt = 1 / C.TICK;
      this.tickN++;
      this.timer -= dt;
      if (this.phase === 'lobby') {
        if (this.timer <= 0) { this.phase = 'play'; this.elapsed = 0; this.events.push(['go']); }
      } else if (this.phase === 'play') {
        this.elapsed += dt;
        this.updateStorm(dt);
        for (const s of this.ships.values()) if (s.alive) { if (s.bot) this.bot(s, dt); this.move(s, dt); }
        this.collide();
        this.updateProj(dt);
        this.pickLoot();
        if (this.tickN % (C.TICK * 2) === 0 && this.loot.size < C.MAX_LOOT) this.spawnLoot();
        const al = this.alive();
        if (al <= 1) {
          const w = [...this.ships.values()].find(s => s.alive);
          this.endRound(w);
        }
      } else if (this.phase === 'end') {
        this.updateProj(dt);
        if (this.timer <= 0) this.newRound();
      }
      if (this.tickN % C.SEND_EVERY === 0) this.broadcast();
    }

    endRound(w) {
      this.phase = 'end';
      this.timer = C.END;
      this.winner = w ? w.id : 0;
      if (w) {
        const c = this.conns.get(w.id);
        if (c) c.send(JSON.stringify({ t: 'dead', win: 1, rank: 1, kills: w.kills, lvl: w.lvl, of: this.ships.size }));
      }
      this.events.push(['end', this.winner, w ? w.name : '']);
    }

    updateStorm(dt) {
      const st = this.storm;
      const ph = STORM[Math.min(st.step, STORM.length - 1)];
      st.t += dt;
      const [wait, dur, target] = ph;
      if (st.t > wait) {
        const k = clamp((st.t - wait) / dur, 0, 1);
        st.r = st.fromR + (target - st.fromR) * k;
        st.x = st.fromX + (st.toX - st.fromX) * k;
        st.y = st.fromY + (st.toY - st.fromY) * k;
        if (k >= 1 && st.step < STORM.length - 1) {
          st.step++; st.t = 0; st.fromR = st.r; st.fromX = st.x; st.fromY = st.y;
          const nr = STORM[st.step][2];
          const a = rnd(0, Math.PI * 2), d = rnd(0, Math.max(0, st.r - nr) * 0.8);
          st.toX = st.x + Math.cos(a) * d; st.toY = st.y + Math.sin(a) * d;
        }
      }
      const dps = 5 + 5 * st.step;
      for (const s of this.ships.values()) {
        if (!s.alive) continue;
        if (Math.hypot(s.x - st.x, s.y - st.y) > st.r) {
          s.hp -= dps * dt;
          if (s.hp <= 0) this.kill(s, s.hitBy && this.ships.get(s.hitBy) && Date.now() - (s.hitAt || 0) < 4000 ? this.ships.get(s.hitBy) : null);
        }
      }
    }

    move(s, dt) {
      const inp = s.inp;
      const mag = Math.min(1, Math.hypot(inp.x, inp.y));
      if (s.drunk > 0) s.drunk -= dt;
      if (mag > 0.1) {
        let want = Math.atan2(inp.y, inp.x);
        if (s.drunk > 0) want += Math.sin(this.tickN * 0.09 + s.id) * 0.6; // le rhum fait tanguer
        const turn = C.TURN * (s.dash > 0 ? 0.5 : 1) * dt;
        s.a += clamp(angDiff(s.a, want), -turn, turn);
      }
      const max = this.speedOf(s) * (s.dash > 0 ? C.DASH_MULT : 1);
      const target = max * (s.dash > 0 ? 1 : mag);
      s.v += (target - s.v) * Math.min(1, dt * (s.dash > 0 ? 8 : 2.2));
      s.x += Math.cos(s.a) * s.v * dt;
      s.y += Math.sin(s.a) * s.v * dt;
      const d = Math.hypot(s.x, s.y);
      if (d > C.WORLD) { s.x *= C.WORLD / d; s.y *= C.WORLD / d; s.v *= 0.9; }
      // tirs et dash
      s.cdL -= dt; s.cdR -= dt; s.dashCd -= dt; s.dash -= dt;
      if (inp.d && s.dashCd <= 0) { s.dash = C.DASH_TIME; s.dashCd = C.DASH_CD; this.events.push(['d', s.id]); }
      if (inp.f) {
        if (s.cdL <= 0) { this.broadside(s, -1); s.cdL = this.reloadOf(s); }
        if (s.cdR <= 0) { this.broadside(s, 1); s.cdR = this.reloadOf(s); }
      }
    }

    // bordée : les canons tirent sur le côté, avec un peu d'aide à la visée vers l'ennemi le plus proche
    broadside(s, side) {
      const base = s.a + side * Math.PI / 2;
      const range = C.PROJ_SPEED * C.PROJ_LIFE * (1 + 0.12 * s.up.range);
      let aim = base, best = 0.65;
      for (const o of this.ships.values()) {
        if (o === s || !o.alive) continue;
        const dx = o.x - s.x, dy = o.y - s.y, dist = Math.hypot(dx, dy);
        if (dist > range * 1.1) continue;
        const da = Math.abs(angDiff(base, Math.atan2(dy, dx)));
        if (da < best) { best = da; aim = Math.atan2(dy + o.v * Math.sin(o.a) * dist / C.PROJ_SPEED, dx + o.v * Math.cos(o.a) * dist / C.PROJ_SPEED); }
      }
      const n = 1 + s.up.guns;
      const spd = C.PROJ_SPEED * (1 + 0.05 * s.up.range);
      const life = C.PROJ_LIFE * (1 + 0.12 * s.up.range);
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * 15; // canons répartis le long de la coque
        const ox = s.x + Math.cos(s.a) * off + Math.cos(base) * 18;
        const oy = s.y + Math.sin(s.a) * off + Math.sin(base) * 18;
        const ang = aim + (i - (n - 1) / 2) * 0.05 + rnd(-0.03, 0.03);
        const vx = Math.cos(ang) * spd + Math.cos(s.a) * s.v * 0.5;
        const vy = Math.sin(ang) * spd + Math.sin(s.a) * s.v * 0.5;
        const p = { id: this.nextId++, x: ox, y: oy, vx, vy, life, max: life, own: s.id };
        this.proj.push(p);
        this.events.push(['f', p.id, r1(ox), r1(oy), r1(vx), r1(vy), Math.round(life * 100), s.id]);
      }
    }

    updateProj(dt) {
      const keep = [];
      for (const p of this.proj) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) { this.events.push(['s', p.id, r1(p.x), r1(p.y)]); continue; } // plouf
        let hit = null;
        if (this.phase === 'play') for (const s of this.ships.values()) {
          if (!s.alive || s.id === p.own) continue;
          if ((s.x - p.x) ** 2 + (s.y - p.y) ** 2 < (C.SHIP_R + 6) ** 2) { hit = s; break; }
        }
        if (hit) { this.damage(hit, C.DMG, this.ships.get(p.own)); this.events.push(['h', p.id, r1(p.x), r1(p.y), hit.id]); continue; }
        keep.push(p);
      }
      this.proj = keep;
    }

    damage(s, dmg, by) {
      if (!s.alive) return;
      s.hp -= dmg;
      if (by) { s.hitBy = by.id; s.hitAt = Date.now(); }
      if (s.bot && by) s.ai.foe = by.id;
      if (s.hp <= 0) this.kill(s, by);
    }

    kill(s, by) {
      if (!s.alive) return;
      s.alive = false; s.hp = 0;
      const rank = this.alive() + 1;
      if (by && by !== s && by.alive) { by.kills++; this.giveXp(by, 60 + Math.floor(s.lvl * 12)); }
      this.events.push(['k', by ? by.id : 0, s.id]);
      // l'épave lâche son butin
      const drops = 2 + Math.min(4, Math.floor(s.lvl / 2));
      for (let i = 0; i < drops; i++) this.spawnLoot(s.x + rnd(-40, 40), s.y + rnd(-40, 40), i === 0 && s.lvl >= 6 ? 'g' : 'x');
      const c = this.conns.get(s.id);
      if (c) { c.dead = { rank, by: by ? by.id : 0 }; c.send(JSON.stringify({ t: 'dead', rank, by: by ? by.id : 0, byName: by ? by.name : '', kills: s.kills, lvl: s.lvl, of: this.ships.size })); }
    }

    collide() {
      const arr = [...this.ships.values()].filter(s => s.alive);
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
        const a = arr[i], b = arr[j];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = C.SHIP_R * 1.7;
        if (d < min && d > 0.01) {
          const push = (min - d) / 2, nx = dx / d, ny = dy / d;
          a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
          // éperonnage pendant un dash
          if (a.dash > 0 && !a.rammed) { this.damage(b, C.RAM_DMG, a); a.rammed = 1; a.dash = 0; this.events.push(['h', 0, r1(b.x), r1(b.y), b.id]); }
          if (b.dash > 0 && !b.rammed) { this.damage(a, C.RAM_DMG, b); b.rammed = 1; b.dash = 0; this.events.push(['h', 0, r1(a.x), r1(a.y), a.id]); }
        }
      }
      for (const s of arr) if (s.dash <= 0) s.rammed = 0;
    }

    pickLoot() {
      for (const s of this.ships.values()) {
        if (!s.alive) continue;
        for (const l of this.loot.values()) {
          if ((s.x - l.x) ** 2 + (s.y - l.y) ** 2 > (C.SHIP_R + 14) ** 2) continue;
          this.loot.delete(l.id);
          this.events.push(['l-', l.id, s.id]);
          if (l.k === 'x') this.giveXp(s, 25);
          else if (l.k === 'g') this.giveXp(s, 90);
          else if (l.k === 'r') { s.hp = Math.min(this.maxHp(s), s.hp + 35); s.drunk = C.DRUNK_TIME; }
        }
      }
    }

    // ---------- bots ----------
    bot(s, dt) {
      const ai = s.ai;
      ai.t -= dt;
      if (s.pend > 0) {
        const opts = UP_KEYS.filter(k => s.up[k] < UPS[k]);
        if (opts.length) this.applyUp(s, opts[Math.floor(Math.random() * opts.length)]); else s.pend = 0;
      }
      if (ai.t > 0) return;
      ai.t = 0.15 + (1 - ai.skill) * 0.35; // les bots moins doués réagissent plus lentement
      const st = this.storm;
      const dc = Math.hypot(s.x - st.x, s.y - st.y);
      let tx = null, ty = null, fire = 0, dash = 0;
      // 1. fuir la tempête
      if (dc > st.r * 0.82 && st.r < C.WORLD) { tx = st.x - s.x; ty = st.y - s.y; }
      // 2. chercher un ennemi
      let foe = ai.foe ? this.ships.get(ai.foe) : null;
      if (!foe || !foe.alive) foe = null;
      let fd = 1e9;
      for (const o of this.ships.values()) {
        if (o === s || !o.alive) continue;
        const d = Math.hypot(o.x - s.x, o.y - s.y);
        if (d < fd && d < 650 + 300 * ai.skill) { fd = d; if (!ai.foe || !foe) foe = o; }
      }
      if (foe) fd = Math.hypot(foe.x - s.x, foe.y - s.y);
      const lowHp = s.hp < this.maxHp(s) * 0.35;
      // 3. butin proche
      let near = null, nd = 1e9;
      for (const l of this.loot.values()) {
        const d = Math.hypot(l.x - s.x, l.y - s.y) * (lowHp && l.k === 'r' ? 0.3 : 1);
        if (d < nd) { nd = d; near = l; }
      }
      if (tx === null) {
        if (foe && !(lowHp && near && nd < 300)) {
          const ang = Math.atan2(foe.y - s.y, foe.x - s.x);
          const range = C.PROJ_SPEED * C.PROJ_LIFE * (1 + 0.12 * s.up.range);
          let h;
          if (fd > range * 0.85) h = ang + ai.side * 0.35;              // s'approcher
          else if (fd < range * 0.35) h = ang + ai.side * 2.1;          // trop près : s'écarter
          else h = ang + ai.side * Math.PI / 2;                          // tourner autour, flanc offert
          if (Math.random() < 0.02) ai.side *= -1;
          tx = Math.cos(h); ty = Math.sin(h);
          const rel = Math.abs(Math.abs(angDiff(s.a, ang)) - Math.PI / 2);
          fire = fd < range && rel < 0.5 + 0.3 * (1 - ai.skill) && Math.random() < 0.4 + ai.skill * 0.6 ? 1 : 0;
          if (fd < 140 && Math.abs(angDiff(s.a, ang)) < 0.35 && Math.random() < ai.skill * 0.5) dash = 1;
        } else if (near) { tx = near.x - s.x; ty = near.y - s.y; }
        else { ai.wander += rnd(-0.6, 0.6); tx = Math.cos(ai.wander); ty = Math.sin(ai.wander); }
      }
      const l = Math.hypot(tx, ty) || 1;
      s.inp.x = tx / l; s.inp.y = ty / l; s.inp.f = fire; s.inp.d = dash;
      if (foe) ai.foe = foe.id;
    }

    // ---------- envoi de l'état ----------
    broadcast() {
      if (!this.conns.size) { this.events = []; return; }
      const st = this.storm;
      const ships = [];
      for (const s of this.ships.values()) {
        const fl = (s.alive ? 1 : 0) | (s.dash > 0 ? 2 : 0) | (s.drunk > 0 ? 4 : 0);
        ships.push([s.id, r1(s.x), r1(s.y), Math.round(s.a * 100), Math.ceil(s.hp), this.maxHp(s), fl, s.lvl, s.kills]);
      }
      const shared = {
        t: 's', ph: this.phase, tm: Math.max(0, Math.ceil(this.timer)), al: this.alive(),
        st: [r1(st.x), r1(st.y), r1(st.r)], s: ships, e: this.events,
      };
      if (this.rosterDirty) { shared.ro = this.roster(); this.rosterDirty = false; }
      const body = JSON.stringify(shared).slice(1);
      this.events = [];
      for (const [id, c] of this.conns) {
        const s = this.ships.get(id);
        const me = s ? [s.xp, need(s.lvl), s.pend, s.up.guns, s.up.reload, s.up.speed, s.up.hull, s.up.range, Math.max(0, s.dashCd).toFixed(1) * 1, Math.max(0, Math.min(s.cdL, s.cdR)).toFixed(1) * 1] : null;
        try { c.send('{"me":' + JSON.stringify(me) + ',' + body); } catch (e) { /* connexion fermée */ }
      }
    }
  }

  // pseudos : longueur, caractères, gros mots
  const BAD = /(fuck|shit|bitch|nigg|fag|cunt|whore|pute|salope|encul|connard|connasse|bite|pd\b|nazi|hitler|porn|sex)/i;
  function cleanName(n) {
    n = String(n || '').replace(/[^\p{L}\p{N} _\-'.!]/gu, '').trim().slice(0, 16);
    if (BAD.test(n.replace(/[\s_.\-]/g, ''))) return '';
    return n;
  }

  const api = { Room, C, UPS, UP_KEYS, need, cleanName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Royale = api;
})(typeof self !== 'undefined' ? self : this);
