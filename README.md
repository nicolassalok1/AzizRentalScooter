# Aziz Scooter Rental — Site vitrine

Rework du site du client (location de scooters à Kuta Lombok), rebrandé **Aziz Scooter Rental**. One-page marketing : hero, avantages, flotte de 14 scooters avec réservation WhatsApp, avis, à propos, localisation.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **TanStack Router** (code-based, une route `/` — prêt à évoluer en multi-pages)
- **Tailwind CSS v4** (plugin Vite, design tokens dans `src/index.css`)
- **lucide-react** pour les icônes

## Démarrer

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # build de prod dans dist/
npm run preview   # sert le build
```

## ⚠️ À faire avant la mise en ligne

1. **Coordonnées** — tout est centralisé dans `src/site.config.ts` :
   - `whatsappNumber` (format international sans `+`, ex. `62813XXXXXXX`) — alimente TOUS les boutons de réservation
   - `phoneDisplay`, `email`, `mapsLink`, `mapsEmbedSrc`, `socials`
2. **Avis clients** — `src/data/reviews.ts` contient des avis d'exemple. Les remplacer par les vrais avis Google du client.
3. **Photo "À propos"** — le bloc visuel de la section About est une illustration ; remplacer par une vraie photo d'Aziz si dispo.
4. **Note Google (4.9)** — affichée dans le hero et la section Reviews ; ajuster à la vraie note.

## Données de la flotte

`src/data/scooters.ts` — les 14 modèles avec prix/jour, cylindrée, type de clé, coffre, freins (repris des fiches fournies par le client). Les photos détourées (fond transparent) sont dans `public/scooters/`.

## Design

Direction « Tropic Editorial » : fond ivoire/sable, teal profond `#0c4a42`, orange sunset `#e8632c`, ambre `#f5a524`. Typo : **Fraunces** (titres), **Instrument Sans** (texte), **IBM Plex Mono** (specs/labels). Tokens modifiables dans `@theme` (`src/index.css`).

## Déploiement

Build statique classique (`dist/`) : Vercel, Netlify, Cloudflare Pages ou n'importe quel hébergeur statique. Aucune variable d'environnement requise.
