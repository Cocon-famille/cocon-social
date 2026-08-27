# Cocon

Réseau social familial privé, sur invitation uniquement. Fil d'actu, réactions, commentaires, photos et vidéos "Instants" — conforme aux brand guidelines Cocon.

## Stack

- [Next.js](https://nextjs.org) (App Router, TypeScript)
- [Tailwind CSS v4](https://tailwindcss.com), thème aux couleurs de la marque (terre cuite, sauge, crème, miel)
- [Supabase](https://supabase.com) — auth (magic link, invitation uniquement), Postgres avec RLS, storage pour les photos/Instants

## Développement

```bash
npm install
cp .env.example .env.local # renseigner NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Fonctionnement de l'invitation

- Personne ne peut créer de compte librement : `/login` vérifie via la fonction Postgres `check_invited` que l'adresse a bien été invitée (ou qu'aucune famille n'existe encore, pour le tout premier compte).
- Le premier compte crée sa famille sur `/onboarding` (fonction `create_household`).
- Un membre invite ensuite les autres depuis l'onglet Famille ; à la première connexion, `accept_pending_invitations` rattache le nouvel arrivant à la famille.

## Structure

- `src/app/(app)` — écrans de l'application (fil, album, dates, famille) derrière l'authentification
- `src/app/login`, `src/app/onboarding`, `src/app/auth/callback` — parcours d'invitation/connexion
- `src/components` — composants d'interface (logo, carte de post, composer, etc.)
- `src/lib/supabase` — clients Supabase (navigateur/serveur) et contexte de session
