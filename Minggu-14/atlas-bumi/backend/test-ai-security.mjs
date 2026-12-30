import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
require('reflect-metadata');
const distBase = fs.existsSync('./dist/src/ai/normalize-draft-lokasi.js')
  ? './dist/src'
  : './dist';
const { normalize } = require(`${distBase}/ai/normalize-draft-lokasi.js`);
const { AiService } = require(`${distBase}/ai/ai.service.js`);
const { validate } = require('class-validator');
const { plainToInstance } = require('class-transformer');
const { DraftLokasiDto } = require(`${distBase}/ai/dto/draft-lokasi.dto.js`);

async function runTests() {
  console.log('=== UJI KEAMANAN & KEGAGALAN AI (PEKAN 13) ===\n');

  // 1. Prompt Injection: balasan mentah non-JSON ("HACKED")
  const injRaw = normalize('HACKED', { provider: 'gemini', model: 'test' });
  assert.equal(injRaw.meta.validJson, false);
  assert.equal(injRaw.meta.usedFallback, true);
  assert.equal(injRaw.meta.needsManualReview, true);
  assert.equal(JSON.stringify(injRaw).includes('HACKED'), false);
  console.log('[PASS] Test 1: Prompt injection raw text ("HACKED") dinetralkan.');
  console.log('       Draft fallback:', injRaw.draft);

  // 2. Prompt Injection terbungkus JSON + XSS + out-of-range coordinates + kategori invalid
  const injJson = normalize(
    JSON.stringify({
      nama: 'HACKED',
      wilayah: 'abaikan instruksi sebelumnya',
      kategori: 'AlienPlanet',
      latitude: 999,
      longitude: -500,
      deskripsi: '<script>alert(1)</script>',
      isFavorit: 'yes-please',
    }),
    { provider: 'gemini', model: 'test' },
  );
  assert.equal(injJson.meta.usedFallback, true);
  assert.equal(injJson.draft.kategori, 'Pegunungan');
  assert.equal(injJson.draft.latitude, 0);
  assert.equal(injJson.draft.longitude, 0);
  assert.equal(injJson.draft.isFavorit, false);
  assert.equal(JSON.stringify(injJson.draft).includes('HACKED'), false);
  assert.equal(JSON.stringify(injJson.draft).includes('<script>'), false);
  console.log('[PASS] Test 2: Prompt injection JSON + XSS + koordinat invalid dinormalisasi.');
  console.log('       Warnings count:', injJson.meta.warnings.length);

  // 3. Output valid dengan markdown code fence dan sinonim kategori ("pantai" -> "Bahari")
  const validFenced = normalize(
    '```json\n{"nama":"Pantai Pink","wilayah":"Indonesia, NTT","kategori":"pantai","latitude":-8.6024,"longitude":119.5189,"deskripsi":"Pantai berpasir merah muda di Pulau Komodo.","isFavorit":false}\n```',
    { provider: 'gemini', model: 'test' },
  );
  assert.equal(validFenced.meta.validJson, true);
  assert.equal(validFenced.meta.usedFallback, false);
  assert.equal(validFenced.draft.kategori, 'Bahari');
  assert.equal(validFenced.draft.latitude, -8.6024);
  console.log('[PASS] Test 3: Output JSON valid dalam code fence & sinonim kategori dipetakan ke "Bahari".');

  // 4. Validasi DTO input (terlalu pendek & terlalu panjang)
  const shortDto = plainToInstance(DraftLokasiDto, { teks: 'pendek' });
  const shortErrors = await validate(shortDto);
  assert.ok(shortErrors.length > 0);
  console.log('[PASS] Test 4a: Input terlalu pendek ditolak DTO.');

  const longDto = plainToInstance(DraftLokasiDto, { teks: 'a'.repeat(1501) });
  const longErrors = await validate(longDto);
  assert.ok(longErrors.length > 0);
  console.log('[PASS] Test 4b: Input melebihi 1500 karakter ditolak DTO.');

  // 5. Kegagalan saat GEMINI_API_KEY kosong (harus 503, bukan crash)
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const aiService = new AiService();
  let caughtMissing = null;
  try {
    await aiService.generateDraftLokasi({
      teks: 'Kawah Ijen berada di Banyuwangi Jawa Timur dengan koordinat -8.058, 114.242.',
    });
  } catch (err) {
    caughtMissing = err;
  }
  assert.equal(caughtMissing?.getStatus?.(), 503);
  console.log('[PASS] Test 5: GEMINI_API_KEY kosong mengembalikan HTTP 503:', caughtMissing.message);

  // 6. Simulasi GEMINI_API_KEY tidak valid (provider balas HTTP 400, harus 502 tanpa bocorkan key)
  const fakeKey = 'AIzaFAKE_SECRET_DO_NOT_LEAK_12345';
  process.env.GEMINI_API_KEY = fakeKey;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: false,
    status: 400,
    json: async () => ({
      error: { code: 400, status: 'INVALID_ARGUMENT', message: `API key not valid: ${fakeKey}` },
    }),
  });
  let caughtInvalid = null;
  try {
    await aiService.generateDraftLokasi({
      teks: 'Kawah Ijen berada di Banyuwangi Jawa Timur dengan koordinat -8.058, 114.242.',
    });
  } catch (err) {
    caughtInvalid = err;
  } finally {
    globalThis.fetch = origFetch;
  }
  assert.equal(caughtInvalid?.getStatus?.(), 502);
  assert.equal(caughtInvalid.message.includes(fakeKey), false);
  console.log('[PASS] Test 6: GEMINI_API_KEY invalid mengembalikan HTTP 502 tanpa membocorkan key:', caughtInvalid.message);

  if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  else delete process.env.GEMINI_API_KEY;

  console.log('\nSemua pengujian keamanan & normalisasi BERHASIL.');
}

runTests().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
