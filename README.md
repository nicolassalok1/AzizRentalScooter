# Aziz Scooter Rental

Site de location de scooters à Kuta Lombok : vitrine, disponibilité en temps réel, réservation par WhatsApp et back-office de gestion de flotte.

> **Mode actuel : cash only.** Le paiement en ligne et l'acompte sont désactivés
> (`settings.online_booking_enabled = false`). Le code Midtrans reste en place :
> une case à cocher dans `/admin/settings` → *Payment* rallume tout.

## Stack

| Couche | Techno |
|---|---|
| Front | React 19, TypeScript, Vite, TanStack Router, TanStack Query, Tailwind v4 |
| Back | Supabase (Postgres + Auth + RLS + Edge Functions Deno) |
| Paiement | Cash à la livraison. Midtrans Snap prêt mais désactivé |
| Hébergement | Vercel (build statique) |

## Démarrer

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # build de prod dans dist/
```

Le build lance `scripts/fetch-images.mjs`, qui récupère les photos produits, détoure le fond blanc (sharp) et les convertit en WebP dans `public/scooters/`.

## Connexion au back-office

`/admin` — connexion réservée aux comptes autorisés.

Les identifiants ne doivent jamais être enregistrés dans ce dépôt. Gérer les comptes et les mots de passe dans Supabase → Authentication → Users ; conserver les secrets dans un gestionnaire de mots de passe.

**Incident de sécurité :** un ancien mot de passe propriétaire figurait dans l'historique Git. Le retirer de la documentation ne le révoque pas : il faut le remplacer et révoquer les sessions existantes dans Supabase. Ne jamais réutiliser un identifiant secret présent dans une ancienne révision.

Pour ajouter un employé : il crée un compte, puis passer son `role` de `pending` à `staff` dans la table `profiles`. Tant que le rôle est `pending`, il n'a accès à aucune donnée (RLS).

## Base de données

Projet Supabase : `aziz-scooter-rental` (région Singapour, `ktqqkrsnrlbhevmuarny`).

| Table | Rôle |
|---|---|
| `models` | Catalogue des 14 modèles (public en lecture) |
| `vehicles` | Exemplaires physiques, une ligne par plaque (**privé**, staff seulement) |
| `bookings` | Réservations (**privé** — données personnelles, aucune lecture publique) |
| `maintenance_blocks` | Immobilisations atelier / usage perso |
| `services` | Les 3 prestations (location, taxi, cours), éditables depuis `/admin/services` |
| `service_rates` | Grille tarifaire du taxi, une ligne par destination |
| `reviews` | Avis clients, éditables depuis `/admin/reviews` |
| `settings` | Coordonnées et règles commerciales, éditables depuis `/admin/settings` |
| `profiles` | Utilisateurs du back-office et leur rôle |

### Le point critique : pas de double réservation

Une contrainte d'exclusion GiST rend le double-booking **impossible au niveau de la base**, même en cas de requêtes simultanées :

```sql
exclude using gist (vehicle_id with =, period with &&)
  where (status in ('pending_payment', 'confirmed', 'active'))
```

`period` est une colonne générée (`daterange(start_date, end_date, '[]')`). Si deux clients réservent le dernier scooter à la même seconde, Postgres rejette le second insert (`23P01`) et l'Edge Function réessaie automatiquement avec un autre exemplaire, ou renvoie « plus de disponibilité ».

### Fonctions SQL

- `check_availability(start, end)` → nombre d'exemplaires libres par modèle. `SECURITY DEFINER` : le public obtient les compteurs **sans jamais voir** la table `vehicles`.
- `model_day_availability(model_id, from, to)` → dispo jour par jour.
- `find_available_vehicle(model_id, start, end)` → choisit l'exemplaire le moins sollicité (lissage de l'usure). Réservée au `service_role`.
- `lookup_booking(reference, email)` → suivi client sans authentification, référence **et** email requis.
- `expire_stale_bookings()` → libère les créneaux non payés au bout de 2 h.

## Edge Functions

### `create-booking` (public)
Refuse tout avec un **403** tant que `online_booking_enabled` est faux : le front masque déjà le tunnel, mais l'endpoint est public et un POST direct créerait des réservations `pending_payment` qui bloqueraient des véhicules pour rien.

Une fois rallumé : valide les dates, relit les tarifs **côté serveur** (le prix n'est jamais fixé par le client), affecte un véhicule, calcule l'acompte, crée la réservation puis ouvre une transaction Midtrans Snap.

### `midtrans-webhook` (public, signé)
Vérifie la signature `sha512(order_id + status_code + gross_amount + server_key)` en comparaison à temps constant, contrôle que le montant encaissé correspond bien à l'acompte attendu, puis met à jour le statut. Idempotent : une notification rejouée ne change rien.

## Repasser en paiement en ligne

Trois étapes, dans cet ordre :

1. Poser les secrets Midtrans (voir plus bas) et déclarer l'URL de notification.
2. Cocher **Take bookings and deposits online** dans `/admin/settings` → *Payment*.
3. Vérifier un paiement de bout en bout en sandbox.

La case pilote tout : boutons de la flotte, tunnel `/book/:slug`, mentions d'acompte
dans le hero et le bandeau final, et le garde-fou de l'Edge Function.

## ⚠️ À faire avant l'ouverture au public

1. **Coordonnées** — tout se règle dans `/admin/settings` (numéro WhatsApp, téléphone, email, lien Maps, réseaux, zones de livraison, % d'acompte, prix du rack de surf). Plus aucune valeur en dur dans le code.
2. **Clés Midtrans** — dans Supabase → Edge Functions → Secrets :
   ```
   MIDTRANS_SERVER_KEY=Mid-server-xxxxx
   MIDTRANS_CLIENT_KEY=Mid-client-xxxxx
   MIDTRANS_IS_PRODUCTION=false        # true en production
   SITE_URL=https://aziz-rental-scooter-kuta-lombok.com   # doit suivre le domaine de prod
   ```
   `SITE_URL` construit le callback de fin de paiement (`$SITE_URL/booking/<référence>`) :
   s'il pointe ailleurs que le site en ligne, le client qui a payé tombe sur une erreur.
   Puis dans le dashboard Midtrans → Settings → Configuration → **Payment Notification URL** :
   `https://ktqqkrsnrlbhevmuarny.supabase.co/functions/v1/midtrans-webhook`
3. **Flotte réelle** — les 23 véhicules sont des exemples avec des plaques générées. Corriger les vraies plaques dans `/admin/fleet`.
4. **Avis clients** — 6 avis d'exemple sont en base (marqués `source = 'placeholder'` et signalés en orange dans `/admin/reviews`). À remplacer par les vrais avis de la fiche Google.
5. **Tarifs taxi** — trois destinations confirmées par Aziz (Tanjung Aan, Gerupuk, Selong Belanak : 200 000 chacune). Les autres estimations sont **désactivées** en base : elles restent visibles dans `/admin/services` pour être corrigées puis réactivées. Ne pas les remettre en ligne sans le vrai prix.
6. **Mot de passe admin** et activation de la protection contre les mots de passe compromis (Supabase → Authentication → Policies).

## Structure

```
src/
├── lib/          supabase, types, api, hooks, auth, search (contexte dates)
├── components/   sections publiques (dont Services) + DateRangeBar
├── pages/        Home, BookingPage (tunnel), BookingStatusPage (suivi)
├── admin/        AdminLayout, Login, Dashboard, Schedule, Bookings, Fleet,
│                 Services, Reviews, Settings
└── data/         replis hors-ligne (catalogue, services, avis)
scripts/
└── fetch-images.mjs   pipeline images au build
```

## Déploiement

Build statique classique. Variables d'environnement optionnelles (des valeurs par défaut publiques sont intégrées, la sécurité reposant entièrement sur les RLS) :

```
VITE_SUPABASE_URL=https://ktqqkrsnrlbhevmuarny.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_…
```

## Les trois services

La fiche Google du client (« Rental scooter lombok dan taxi scooter lesson ») couvre trois
prestations, présentées dans la section « Three ways to get around », juste sous le hero :

| Service | Réservation | Où le modifier |
|---|---|---|
| Location de scooters | WhatsApp, cash à la livraison | `/admin/fleet` et `/admin/services` |
| Taxi-scooter | WhatsApp, message pré-rempli | `/admin/services` (grille par destination) |
| Cours de conduite | WhatsApp, message pré-rempli | `/admin/services` |

Taxi et cours ne passent volontairement pas par le moteur de réservation : ce sont des
prestations à la demande, mal servies par un calendrier et un acompte. Si le besoin apparaît,
le modèle de données est prêt à accueillir des créneaux (`services` porte déjà une clé stable).
