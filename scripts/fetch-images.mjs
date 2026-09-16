/**
 * Récupère les photos produits depuis le site actuel du client (même propriétaire)
 * et les traite pour le nouveau site : fond blanc → transparent (flood-fill depuis
 * les bords), trim, resize, WebP.
 *
 * Utilisé par le build Vercel (buildCommand: "node scripts/fetch-images.mjs && npm run build").
 * En local, `public/scooters/` contient déjà les images — ce script les régénère
 * en meilleure qualité si besoin : `node scripts/fetch-images.mjs`.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const BASE = 'https://tarascooterrental.com/wp-content/uploads'

const IMAGES = {
  'honda-genio': `${BASE}/2025/12/Honda-genio-tara-scooter-rental-lombok.webp`,
  'honda-vario-110': `${BASE}/2025/12/honda-vario-110-tara-scooter-rental-lombok.webp`,
  'honda-beat': `${BASE}/2025/12/Honda-beat-Street-tara-scooter-rental-lombok2.webp`,
  'honda-scoopy': `${BASE}/2025/12/honda-scoopy-tara-scooter-rental-lombok.webp`,
  'honda-vario-125': `${BASE}/2025/12/honda-vario-125-tara-scooter-rental-lombok.webp`,
  'vario-125-street': `${BASE}/2025/12/Honda-Vario-125-Street-tara-scooter-rental-lombok.webp`,
  'vario-160': `${BASE}/2025/06/vario-160cc-keyless-scooter-to-rent-kuta-lombok.webp`,
  'yamaha-lexi': `${BASE}/2025/12/Lexi-155cc-tara-scooter-rental-lombok.webp`,
  'yamaha-nmax': `${BASE}/2025/03/yamaha-nmax-scooter-rental-kuta-lombok.webp`,
  'honda-pcx-160': `${BASE}/2025/12/Honda-PCX-160-tara-scooter-rental-lombok.webp`,
  'honda-adv': `${BASE}/2025/03/honda-adv-160cc-scooter-rental-kuta-lombok.webp`,
  'honda-crf-150': `${BASE}/2025/12/honda-crf150cc-tara-scooter-rental-lombok.webp`,
  'yamaha-wr': `${BASE}/2025/03/yamaha-wr-155cc-scooter-rental-kuta-lombok.webp`,
  'yamaha-xsr': `${BASE}/2025/12/YAMAHA-XSR-155-tara-scooter-rental-lombok.webp`,
  'yamaha-xmax': `${BASE}/2025/12/Yahama-Xmax-250-tara-scooter-rental-lombok-1.webp`,
}

const OUT_DIR = fileURLToPath(new URL('../public/scooters/', import.meta.url))
const NEAR_WHITE = 236

/** Fond blanc (connecté aux bords) → alpha 0. Préserve les blancs intérieurs. */
function whiteToAlpha(data, width, height) {
  const idx = (x, y) => (y * width + x) * 4
  const isBg = (x, y) => {
    const i = idx(x, y)
    return data[i] >= NEAR_WHITE && data[i + 1] >= NEAR_WHITE && data[i + 2] >= NEAR_WHITE && data[i + 3] > 0
  }
  const visited = new Uint8Array(width * height)
  const queue = []
  const push = (x, y) => {
    const v = y * width + x
    if (!visited[v] && isBg(x, y)) {
      visited[v] = 1
      queue.push(x, y)
    }
  }
  for (let x = 0; x < width; x++) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    push(0, y)
    push(width - 1, y)
  }
  while (queue.length) {
    const y = queue.pop()
    const x = queue.pop()
    data[idx(x, y) + 3] = 0
    if (x > 0) push(x - 1, y)
    if (x < width - 1) push(x + 1, y)
    if (y > 0) push(x, y - 1)
    if (y < height - 1) push(x, y + 1)
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchWithRetry(url, attempts = 4) {
  let lastErr
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' },
        redirect: 'follow',
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return Buffer.from(await res.arrayBuffer())
    } catch (e) {
      lastErr = e
      await sleep(800 * (i + 1))
    }
  }
  throw new Error(`${lastErr?.message ?? lastErr} for ${url}`)
}

async function processOne(slug, url) {
  const input = await fetchWithRetry(url)

  // Alpha réelle déjà présente ?
  const meta = await sharp(input).metadata()
  let stats = null
  if (meta.hasAlpha) stats = await sharp(input).stats()
  const hasRealAlpha = meta.hasAlpha && stats.channels[3] && stats.channels[3].min < 250

  let pipeline
  if (hasRealAlpha) {
    pipeline = sharp(input).ensureAlpha()
  } else {
    const { data, info } = await sharp(input)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    whiteToAlpha(data, info.width, info.height)
    pipeline = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  }

  const out = await pipeline
    .trim({ threshold: 10 })
    .resize({ width: 720, height: 560, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer()

  await writeFile(`${OUT_DIR}${slug}.webp`, out)
  console.log(`✓ ${slug}.webp (${Math.round(out.length / 1024)} KB, alpha ${hasRealAlpha ? 'native' : 'computed'})`)
}

await mkdir(OUT_DIR, { recursive: true })

// Séquentiel : le serveur source coupe les connexions en cas de burst parallèle,
// et la toute première connexion est parfois rejetée (warm-up) → 2 passes.
async function runPass(slugs) {
  const failed = []
  for (const slug of slugs) {
    try {
      await processOne(slug, IMAGES[slug])
    } catch (e) {
      console.error('✗', slug, '—', e?.message ?? e)
      failed.push(slug)
    }
    await sleep(150)
  }
  return failed
}

let failed = await runPass(Object.keys(IMAGES))
if (failed.length) {
  console.log(`Second pass for ${failed.length} image(s)...`)
  await sleep(2000)
  failed = await runPass(failed)
}
if (failed.length) {
  console.error(`${failed.length}/${Object.keys(IMAGES).length} images failed — aborting build.`)
  process.exit(1)
}
console.log(`All ${Object.keys(IMAGES).length} scooter images ready.`)
