// Uji end-to-end: backend sungguhan + ML service palsu (tanpa TensorFlow).
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

process.env.RIWAYAT_FILE = path.join(os.tmpdir(), `riwayat-test-${process.pid}.json`);
process.env.ML_TIMEOUT_MS = '1500';

let mlMode = 'ok';
const fakeMl = http.createServer((req, res) => {
  const json = (code, obj) => {
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify(obj));
  };
  if (req.url === '/health') return json(200, { status: 'ok', model_siap: true });
  if (req.url === '/predict') {
    req.resume();
    req.on('end', () => {
      if (mlMode === 'ok') return json(200, { warna: 'hitam_pekat', confidence: 0.93, yakin: true });
      if (mlMode === 'bukan-gambar') return json(400, { detail: 'File bukan gambar yang valid.' });
      if (mlMode === 'rusak') return json(200, { foo: 'bar' });
      if (mlMode === 'lambat') return; // tidak pernah menjawab -> timeout
    });
    return;
  }
  json(404, {});
});

let server, base;

test.before(async () => {
  await new Promise((r) => fakeMl.listen(0, r));
  process.env.ML_SERVICE_URL = `http://127.0.0.1:${fakeMl.address().port}`;
  const app = require('../src/app');
  server = await new Promise((r) => {
    const s = app.listen(0, () => r(s));
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => {
  server.close();
  fakeMl.closeAllConnections?.();
  fakeMl.close();
});

function form({ foto = true, level = 'middle', km = '1200', tipe = 'image/jpeg' } = {}) {
  const f = new FormData();
  if (foto) f.append('foto', new Blob([Buffer.from('fake-image-bytes')], { type: tipe }), 'a.jpg');
  if (level !== null) f.append('level', level);
  if (km !== null) f.append('km', km);
  return f;
}
const kirim = (f) => fetch(`${base}/api/cek-oli`, { method: 'POST', body: f });

test('health menampilkan status ML', async () => {
  const r = await (await fetch(`${base}/api/health`)).json();
  assert.equal(r.status, 'ok');
  assert.equal(r.ml.status, 'ok');
});

test('cek-oli sukses -> keputusan GANTI untuk oli hitam', async () => {
  mlMode = 'ok';
  const r = await kirim(form());
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.warna, 'hitam_pekat');
  assert.equal(d.keputusan, 'GANTI');
  assert.equal(d.level, 'middle');
  assert.equal(d.km, 1200);
  assert.ok(d.id);
});

test('riwayat tersimpan lalu bisa dihapus', async () => {
  let list = await (await fetch(`${base}/api/riwayat`)).json();
  assert.ok(list.length >= 1);
  assert.equal(list[0].keputusan, 'GANTI');
  const del = await fetch(`${base}/api/riwayat`, { method: 'DELETE' });
  assert.equal(del.status, 204);
  list = await (await fetch(`${base}/api/riwayat`)).json();
  assert.equal(list.length, 0);
});

test('tanpa foto -> 400 dengan {message}', async () => {
  const r = await kirim(form({ foto: false }));
  assert.equal(r.status, 400);
  assert.match((await r.json()).message, /foto/i);
});

test('level tidak valid -> 400', async () => {
  const r = await kirim(form({ level: 'penuh' }));
  assert.equal(r.status, 400);
});

test('KM negatif / bukan angka -> 400', async () => {
  assert.equal((await kirim(form({ km: '-5' }))).status, 400);
  assert.equal((await kirim(form({ km: 'abc' }))).status, 400);
  assert.equal((await kirim(form({ km: null }))).status, 400);
});

test('file bukan gambar -> 400', async () => {
  const r = await kirim(form({ tipe: 'text/plain' }));
  assert.equal(r.status, 400);
});

test('error dari ML (detail) diteruskan sebagai message', async () => {
  mlMode = 'bukan-gambar';
  const r = await kirim(form());
  assert.equal(r.status, 400);
  assert.equal((await r.json()).message, 'File bukan gambar yang valid.');
});

test('respons ML tidak valid -> 502', async () => {
  mlMode = 'rusak';
  assert.equal((await kirim(form())).status, 502);
});

test('ML timeout -> 504', async () => {
  mlMode = 'lambat';
  assert.equal((await kirim(form())).status, 504);
});

test('ML mati -> 503', async () => {
  mlMode = 'ok';
  const lama = process.env.ML_SERVICE_URL;
  // Ganti URL lewat modul config yang sudah dimuat.
  const config = require('../src/config');
  const asli = config.mlServiceUrl;
  config.mlServiceUrl = 'http://127.0.0.1:1';
  const r = await kirim(form());
  config.mlServiceUrl = asli;
  assert.equal(r.status, 503);
  assert.ok(lama);
});

test('endpoint tidak ada -> 404 JSON', async () => {
  const r = await fetch(`${base}/api/tidak-ada`);
  assert.equal(r.status, 404);
  assert.ok((await r.json()).message);
});
