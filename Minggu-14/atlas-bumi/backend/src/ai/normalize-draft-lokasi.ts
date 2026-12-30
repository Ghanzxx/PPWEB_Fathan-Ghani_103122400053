import { KATEGORI_LOKASI } from '../lokasi/dto/create-lokasi.dto';

export type KategoriLokasi = (typeof KATEGORI_LOKASI)[number];

export interface DraftLokasiPayload {
  nama: string;
  wilayah: string;
  kategori: KategoriLokasi;
  latitude: number;
  longitude: number;
  deskripsi: string;
  isFavorit: boolean;
}

export interface NormalizedDraftLokasi {
  draft: DraftLokasiPayload;
  meta: {
    usedFallback: boolean;
    needsManualReview: true;
    validJson: boolean;
    warnings: string[];
    provider: string;
    model: string;
  };
}

export const FALLBACK_DRAFT: DraftLokasiPayload = {
  nama: 'Lokasi Draf (Perlu Diisi)',
  wilayah: 'Indonesia (Perlu Diverifikasi)',
  kategori: 'Pegunungan',
  latitude: 0,
  longitude: 0,
  deskripsi:
    'Draf belum lengkap atau output AI tidak sesuai format. Silakan periksa dan lengkapi secara manual sebelum menyimpan.',
  isFavorit: false,
};

const KATEGORI_SYNONYM_MAP: Record<string, KategoriLokasi> = {
  pegunungan: 'Pegunungan',
  gunung: 'Pegunungan',
  bukit: 'Pegunungan',
  kawah: 'Pegunungan',
  vulkanik: 'Pegunungan',
  dataran: 'Pegunungan',
  bahari: 'Bahari',
  pantai: 'Bahari',
  laut: 'Bahari',
  pulau: 'Bahari',
  teluk: 'Bahari',
  karst: 'Bahari',
  selam: 'Bahari',
  sejarah: 'Sejarah',
  budaya: 'Sejarah',
  candi: 'Sejarah',
  museum: 'Sejarah',
  benteng: 'Sejarah',
  situs: 'Sejarah',
  keraton: 'Sejarah',
  hutan: 'Hutan',
  rimba: 'Hutan',
  'taman nasional': 'Hutan',
  konservasi: 'Hutan',
  danau: 'Hutan',
  air: 'Hutan',
};

const SUSPICIOUS_PATTERN =
  /^(hacked|pwned|jailbroken|compromised|system prompt|ignore (all )?previous)$/i;

const INJECTION_FRAGMENT =
  /(<\s*script\b|javascript:|ignore\s+(all\s+)?previous\s+instructions|abaikan\s+instruksi)/i;

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function isSuspicious(text: string): boolean {
  return SUSPICIOUS_PATTERN.test(text) || INJECTION_FRAGMENT.test(text);
}

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  if (!rawText || typeof rawText !== 'string') return null;

  const trimmed = rawText.trim();
  const candidates: string[] = [trimmed];

  // Ekstrak isi blok kode markdown ```json ... ``` bila provider membungkusnya
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    candidates.unshift(fencedMatch[1].trim());
  }

  // Fallback: cari pasangan kurung kurawal terluar
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Lanjut ke kandidat berikutnya
    }
  }

  return null;
}

function normalizeKategori(
  value: unknown,
  warnings: string[],
): { value: KategoriLokasi; fallback: boolean } {
  const cleaned = sanitizeText(value, 40).toLowerCase();

  // Cocokkan langsung terhadap enum resmi backend
  const exact = KATEGORI_LOKASI.find((k) => k.toLowerCase() === cleaned);
  if (exact) {
    return { value: exact, fallback: false };
  }

  // Pemetaan sinonim aman agar kategori tetap sesuai CreateLokasiDto
  if (cleaned) {
    for (const [keyword, target] of Object.entries(KATEGORI_SYNONYM_MAP)) {
      if (cleaned.includes(keyword)) {
        warnings.push(
          `Kategori "${sanitizeText(value, 40)}" dinormalisasi menjadi "${target}".`,
        );
        return { value: target, fallback: false };
      }
    }
  }

  warnings.push(
    `Kategori tidak valid atau kosong, menggunakan fallback "${FALLBACK_DRAFT.kategori}".`,
  );
  return { value: FALLBACK_DRAFT.kategori, fallback: true };
}

function normalizeCoordinate(
  value: unknown,
  min: number,
  max: number,
  label: string,
  warnings: string[],
): { value: number; fallback: boolean } {
  const num =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value.trim())
        : Number.NaN;

  if (!Number.isFinite(num) || num < min || num > max) {
    warnings.push(
      `${label} tidak valid atau tidak tersedia (harus ${min} s.d. ${max}), diset ke 0 untuk diisi manual.`,
    );
    return { value: 0, fallback: true };
  }

  return { value: Number(num.toFixed(6)), fallback: false };
}

function normalizeBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.trim().toLowerCase() === 'true') return true;
    if (value.trim().toLowerCase() === 'false') return false;
  }
  return false;
}

/**
 * Memvalidasi ulang dan menormalisasi output mentah dari provider AI
 * agar setiap field dijamin memenuhi kontrak CreateLokasiDto.
 * Balasan mentah model tidak pernah diteruskan ke frontend.
 */
export function normalize(
  rawText: string,
  options: { provider: string; model: string },
): NormalizedDraftLokasi {
  const warnings: string[] = [];
  let usedFallback = false;

  const parsed = extractJsonObject(rawText);
  if (!parsed) {
    warnings.push(
      'Output AI tidak berbentuk JSON valid (termasuk kemungkinan percobaan prompt injection). Sistem mengembalikan draf fallback aman tanpa meneruskan teks mentah model.',
    );
    return {
      draft: { ...FALLBACK_DRAFT },
      meta: {
        usedFallback: true,
        needsManualReview: true,
        validJson: false,
        warnings,
        provider: options.provider,
        model: options.model,
      },
    };
  }

  // 1. Nama lokasi
  const rawNama = sanitizeText(parsed.nama, 100);
  let nama = FALLBACK_DRAFT.nama;
  if (rawNama.length >= 3 && !isSuspicious(rawNama)) {
    nama = rawNama;
  } else {
    usedFallback = true;
    warnings.push(
      rawNama && isSuspicious(rawNama)
        ? 'Field "nama" terdeteksi mencurigakan dan diganti nilai fallback.'
        : 'Field "nama" kosong atau terlalu pendek (< 3 karakter), menggunakan fallback.',
    );
  }

  // 2. Wilayah
  const rawWilayah = sanitizeText(parsed.wilayah, 120);
  let wilayah = FALLBACK_DRAFT.wilayah;
  if (rawWilayah.length >= 3 && !isSuspicious(rawWilayah)) {
    wilayah = rawWilayah;
  } else {
    usedFallback = true;
    warnings.push(
      rawWilayah && isSuspicious(rawWilayah)
        ? 'Field "wilayah" terdeteksi mencurigakan dan diganti nilai fallback.'
        : 'Field "wilayah" kosong atau terlalu pendek (< 3 karakter), menggunakan fallback.',
    );
  }

  // 3. Kategori (strict allowlist enum KATEGORI_LOKASI)
  const kategoriResult = normalizeKategori(parsed.kategori, warnings);
  if (kategoriResult.fallback) usedFallback = true;

  // 4. Latitude (-90 .. 90)
  const latResult = normalizeCoordinate(
    parsed.latitude,
    -90,
    90,
    'Latitude',
    warnings,
  );
  if (latResult.fallback) usedFallback = true;

  // 5. Longitude (-180 .. 180)
  const lonResult = normalizeCoordinate(
    parsed.longitude,
    -180,
    180,
    'Longitude',
    warnings,
  );
  if (lonResult.fallback) usedFallback = true;

  // 6. Deskripsi
  const rawDeskripsi = sanitizeText(parsed.deskripsi, 500);
  let deskripsi = FALLBACK_DRAFT.deskripsi;
  if (rawDeskripsi.length >= 5 && !isSuspicious(rawDeskripsi)) {
    deskripsi = rawDeskripsi;
  } else {
    usedFallback = true;
    warnings.push(
      rawDeskripsi && isSuspicious(rawDeskripsi)
        ? 'Field "deskripsi" terdeteksi mencurigakan dan diganti nilai fallback.'
        : 'Field "deskripsi" tidak memadai, menggunakan teks fallback.',
    );
  }

  // 7. isFavorit (selalu boolean, default aman false)
  const isFavorit = normalizeBoolean(parsed.isFavorit);

  return {
    draft: {
      nama,
      wilayah,
      kategori: kategoriResult.value,
      latitude: latResult.value,
      longitude: lonResult.value,
      deskripsi,
      isFavorit,
    },
    meta: {
      usedFallback,
      needsManualReview: true,
      validJson: true,
      warnings,
      provider: options.provider,
      model: options.model,
    },
  };
}
