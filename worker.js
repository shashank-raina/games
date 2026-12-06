// Live tables for Tile Score.
//
// Every request outside /api/ goes straight to the static files, so the games
// behave exactly as before. /api/table/* is handled here: each table is one
// Durable Object holding one copy of the game and a version number. Phones
// send a change against the version they last saw; if someone else got in
// first they get a 409 with the newer game, replay their change, and resend.
//
// Tables are anonymous and expire after three days without a change.

var CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // no I, O, 0 or 1 to misread
var CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/;
var MAX_BYTES = 120000;
var IDLE_MS = 3 * 24 * 60 * 60 * 1000;

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store'}
  });
}

function newCode() {
  var bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  var code = '';
  for (var i = 0; i < bytes.length; i++) code += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  return code;
}

function validGame(s) {
  return !!s && typeof s === 'object' && Array.isArray(s.players) &&
         s.players.length >= 1 && s.players.length <= 8 && Array.isArray(s.log);
}

async function readBody(request) {
  var text = await request.text();
  if (text.length > MAX_BYTES) return {error: 413};
  try { return {body: JSON.parse(text), text: text}; } catch (e) { return {error: 400}; }
}

function room(env, code) {
  return env.TABLES.get(env.TABLES.idFromName(code));
}

export default {
  async fetch(request, env) {
    var url = new URL(request.url);
    if (url.pathname.indexOf('/api/') !== 0) return env.ASSETS.fetch(request);

    if (url.pathname === '/api/table') {
      if (request.method !== 'POST') return json({error: 'method not allowed'}, 405);
      var read = await readBody(request);
      if (read.error) return json({error: 'bad request'}, read.error);
      if (!read.body || !validGame(read.body.state)) return json({error: 'bad game'}, 400);
      for (var i = 0; i < 6; i++) {
        var code = newCode();
        var res = await room(env, code).fetch('https://table/create', {method: 'POST', body: read.text});
        if (res.status === 409) continue;   // that code is in use, roll again
        var data = await res.json();
        data.code = code;
        return json(data, res.status);
      }
      return json({error: 'busy'}, 503);
    }

    var m = /^\/api\/table\/([A-Za-z0-9]+)$/.exec(url.pathname);
    if (!m) return json({error: 'not found'}, 404);
    var code = m[1].toUpperCase();
    if (!CODE_RE.test(code)) return json({error: 'no such table'}, 404);
    if (request.method !== 'GET' && request.method !== 'PUT') return json({error: 'method not allowed'}, 405);

    var init = {method: request.method};
    if (request.method === 'PUT') {
      var put = await readBody(request);
      if (put.error) return json({error: 'bad request'}, put.error);
      init.body = put.text;
    }
    return room(env, code).fetch('https://table/room' + url.search, init);
  }
};

export class TableRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    var url = new URL(request.url);
    var store = this.ctx.storage;
    var table = await store.get('table');
    var now = Date.now();

    if (url.pathname === '/create') {
      if (table) return json({error: 'taken'}, 409);
      var created = await request.json();
      table = {version: 1, state: created.state, created: now, updated: now};
      await store.put('table', table);
      await store.setAlarm(now + IDLE_MS);
      return json({version: 1, now: now});
    }

    if (!table) return json({error: 'no such table'}, 404);

    if (request.method === 'GET') {
      var seen = parseInt(url.searchParams.get('v'), 10);
      if (seen === table.version) return json({version: table.version, same: true, now: now});
      return json({version: table.version, state: table.state, now: now});
    }

    var body;
    try { body = await request.json(); } catch (e) { return json({error: 'bad request'}, 400); }
    if (!body || typeof body.base !== 'number' || !validGame(body.state)) return json({error: 'bad game'}, 400);
    if (body.base !== table.version) {
      return json({version: table.version, state: table.state, now: now}, 409);
    }
    table.version += 1;
    table.state = body.state;
    table.updated = now;
    await store.put('table', table);
    await store.setAlarm(now + IDLE_MS);
    return json({version: table.version, now: now});
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}
