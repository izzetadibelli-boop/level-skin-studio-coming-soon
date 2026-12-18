# Level Skin Studio

Site du studio de soins Level Skin Studio à Bruxelles : vitrine en français, néerlandais et anglais, réservation en ligne, espace client et administration.

Le logo officiel est utilisé tel quel. Le fichier source est `public/brand/logo.source.pdf`. Il a été converti en tracés vectoriels (`public/brand/logo.svg`) et en PNG haute définition (`public/brand/logo.png`, `public/brand/logo-print.png`) sans redessin, recadrage ni recoloration. La couleur d'encre du logo, après conversion du noir CMJN, est `#1A1A18`. La palette du site en est dérivée : encre, papier chaud, gris pierre.

Les textes, tarifs, horaires, photos et coordonnées livrés sont des **exemples**, signalés sur le site et modifiables dans l'administration.

## Stack

- Next.js 15, React 19, TypeScript
- Tailwind CSS 4
- Prisma et SQLite (un fichier, aucun serveur de base à installer)
- Sessions signées (cookie httpOnly)
- E-mails via Resend, ou journal local si aucune clé n'est définie

## Démarrage

```bash
cp .env.example .env
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Le site écoute sur `http://localhost:3000` (ou sur `$PORT`). La langue par défaut est le français : `/fr`, `/nl`, `/en`.

Comptes de démonstration, créés par le seed :

| Rôle | E-mail | Mot de passe |
| --- | --- | --- |
| Administration (démo locale) | admin@levelskinstudio.be | StudioAdmin!2026 |
| Cliente | cliente@example.com | Cliente!2026 |

Si `OWNER_ADMIN_PASSWORD` est défini, le seed crée aussi le compte propriétaire : e-mail `info@levelskinstudio.be`, identifiant `izzet`, nom affiché İzzet Adibelli, avec tous les droits d'administration. Le mot de passe n'est lu que depuis cette variable.

Avec `PREVIEW_MODE=1`, le serveur remplace le mot de passe de l'admin de démo au démarrage. `StudioAdmin!2026` ne fonctionne plus. Le compte cliente de démo reste inchangé.

`npm run db:seed` efface les données de démonstration et les recrée. Ne l'exécutez pas sur une base qui contient de vraies réservations.

## Réservation

1. Choisir un soin, une praticienne (ou « sans préférence »), un jour et un créneau.
2. Les créneaux viennent des horaires d'ouverture, des jours fermés, des plages de la praticienne et des rendez-vous déjà pris.
3. Un créneau déjà confirmé ne peut pas être repris : le contrôle est refait dans une transaction au moment de l'enregistrement.
4. La cliente reçoit une page de confirmation. Elle peut annuler ou déplacer le rendez-vous jusqu'à l'heure limite (24 h par défaut), depuis cette page ou depuis son compte.
5. L'administration voit le rendez-vous dans le tableau de bord et le calendrier, avec une notification (pastille, et un son après un clic dans le panneau).

## E-mails

Variables :

| Variable | Rôle |
| --- | --- |
| `RESEND_API_KEY` | Clé API Resend. Vide = aucun envoi, le message est journalisé. |
| `EMAIL_FROM` | Expéditeur, par exemple `Level Skin Studio <bonjour@votredomaine.be>`. |
| `ADMIN_EMAIL` | Boîte qui reçoit les alertes de réservation, d'annulation et de déplacement. |
| `NEXT_PUBLIC_SITE_URL` | URL publique, sans slash final, utilisée dans les liens des e-mails. |
| `CRON_SECRET` | Secret pour `GET /api/cron/reminders`. |

Sans `RESEND_API_KEY`, la réservation aboutit quand même. Le message (confirmation cliente, alerte studio, rappel) est visible dans **Administration → Notifications**, statut `SKIPPED`.

Avec une clé, l'envoi passe par Resend. Le SDK ne lève pas d'exception : le statut `FAILED` est journalisé si Resend refuse le message (domaine non vérifié, par exemple) et le rendez-vous reste enregistré. En développement, `onboarding@resend.dev` ne délivre qu'à l'adresse du compte Resend.

Les rappels partent dans la fenêtre réglée (24 h par défaut) :

- automatiquement, toutes les 10 minutes, tant que le serveur Node tourne ;
- ou via `GET /api/cron/reminders` avec l'en-tête `Authorization: Bearer $CRON_SECRET`.

## Variables d'environnement

Voir `.env.example`.

| Variable | Requis | Description |
| --- | --- | --- |
| `DATABASE_URL` | oui | SQLite, `file:./dev.db` (résolu depuis `prisma/`). |
| `AUTH_SECRET` | oui en production | Secret des cookies de session. |
| `RESEND_API_KEY` | non | Vide en local. |
| `EMAIL_FROM` | non | Expéditeur Resend. |
| `ADMIN_EMAIL` | non | Destinataire des alertes. |
| `NEXT_PUBLIC_SITE_URL` | non | URL du site. |
| `CRON_SECRET` | pour le cron HTTP | Protège la route de rappel. |
| `PORT` | non | Port d'écoute, 3000 par défaut. Le serveur se lie à `0.0.0.0`. |

## Administration

`/admin`

- Tableau de bord du jour, statistiques
- Calendrier hebdomadaire
- Création, modification, annulation des rendez-vous
- Soins (nom, texte, prix, durée, catégorie, image, praticiennes)
- Équipe et horaires de travail
- Ouverture du studio et jours fermés
- Clients et historique
- Centre de notifications et journal d'e-mails
- Contenus du site, coordonnées, galerie

Les images envoyées depuis l'admin sont stockées dans `public/uploads`.

## Déploiement

Le processus est un serveur Node long (pas une fonction sans état) : SQLite et le rappel interne en ont besoin. Le disque doit persister, sinon les rendez-vous disparaissent à chaque redémarrage.

```bash
npm ci
npx prisma migrate deploy
npm run build
npm start
```

Au premier démarrage sur une base vide, créez les données avec `npm run db:seed` ou insérez un compte admin vous-même. Changez `AUTH_SECRET`, les mots de passe et les contenus d'exemple avant d'ouvrir le site.

### Render

`render.yaml` décrit un service web Node avec un disque persistant monté sur `/var/data`. Définissez alors :

```
DATABASE_URL=file:/var/data/prod.db
```

Le build doit exécuter `prisma migrate deploy` avant `next build` n'est pas obligatoire, mais la migration doit avoir lieu avant le premier `npm start`. Exemple de commande de build :

```bash
npm ci && npx prisma generate && npx prisma migrate deploy && npm run build
```

Ajoutez un cron Render qui appelle `/api/cron/reminders` si vous ne voulez pas dépendre uniquement de la boucle interne. Liez le port via `$PORT` (déjà le cas dans `npm start`).

### Docker, en bref

```bash
docker build -t level-skin-studio .
```

Un `Dockerfile` simple est fourni. Montez un volume sur `/data` et passez `DATABASE_URL=file:/data/prod.db`.

## Scripts

| Script | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Client Prisma + build de production |
| `npm start` | Serveur de production |
| `npm run db:deploy` | Applique les migrations |
| `npm run db:seed` | Recharge les données d'exemple |
| `npm run lint` | ESLint |

## Captures

Les écrans de vérification sont dans `docs/screenshots/` : accueil bureau et mobile, réservation, confirmation, espace client, tableau de bord, calendrier et notifications.

## Logo

Ne remplacez pas `public/brand/logo.svg` par un autre dessin. Pour régénérer les dérivés à partir du PDF source :

```bash
pdftocairo -svg public/brand/logo.source.pdf public/brand/logo.svg
rsvg-convert -w 2400 -h 2400 public/brand/logo.svg -o public/brand/logo.png
pdftocairo -png -r 300 public/brand/logo.source.pdf public/brand/logo-print
```
