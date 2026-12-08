# Pitch Prophet

Free football score predictor. Plain HTML/JS + Bootstrap + Firebase (Auth, Firestore, Hosting).

## Run it
- Demo mode (no setup): `npx serve .` then open the shown URL. Sample data, predictions saved in your browser.
- Real mode: paste your web config into `firebase-config.js`, enable Email/Password in Firebase Auth, create Firestore, then deploy rules and hosting:
  `firebase deploy --only firestore:rules,hosting`

## Data model
- `matches/{id}`: `{comp, home, away, date (ms), status: "NS"|"FT", hg, ag}`. Add fixtures and results here (console or a scheduled function). Form, head-to-head and tables are all computed from finished matches.
- `users/{uid}`: `{username, points, created}`. `points` can only be changed by the server.
- `predictions/{uid_matchId}`: `{uid, matchId, h, a, at}`. Rules reject saves after kickoff.

## To do
Points awarding (scheduled function), private leagues, settings and delete account, fixtures API sync, push notifications.

