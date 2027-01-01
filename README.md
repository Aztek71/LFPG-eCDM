# LFPG eCDM : gestion des départs sur IVAO

Application web pour gérer les départs depuis la position Sol de Paris Charles-de-Gaulle (LFPG) sur le réseau IVAO. Un seul fichier HTML, sans installation ni compilation.

> ⚠️ Réservé à la simulation, ne pas utiliser pour le contrôle aérien réel. Projet indépendant, non affilié à IVAO.

## Fonctionnalités

- Import des départs LFPG encore au sol depuis le flux Whazzup d’IVAO, et ajout manuel
- Tableau de départs : EOBT, TOBT, CTOT, EXOT, TSAT, TTOT, ASRT, ASAT, AOBT, ATOT
- Alertes de couleur et sonores (TSAT proche ou dépassé, CTOT intenable)
- Frise de séquence piste sur 60 minutes avec détection des conflits de TTOT (RECAT-EU)
- Poste déduit de la position, AOBT et ATOT proposés (à confirmer)
- ATIS, QNH, vent et suggestion de configuration Ouest / Est
- Bilan de session, strips imprimables, export CSV, historique local, mode sombre

## Utilisation

1. Téléchargez le dépôt.
2. Ouvrez `index.html` dans un navigateur récent.
3. Si l’appel à IVAO est bloqué, lancez `python proxy.py` (Python 3), puis choisissez la source « Proxy local ».

## Sessions partagées (facultatif)

1. Créez un projet gratuit sur supabase.com.
2. Dans **SQL Editor**, exécutez `supabase/setup.sql`.
3. Dans `index.html`, renseignez `SUPA={url:'https://xxxx.supabase.co',key:'...'}` avec la clé **publique** (`publishable` ou `anon`). Ne publiez jamais la clé `secret` / `service_role`.
4. « Créer une session », puis transmettez le code à vos collègues.

Synchronisation toutes les 3 s, champ par champ (la dernière saisie l’emporte). Les sessions expirent après 24 h. Toute personne ayant le code peut modifier les vols. Un projet Supabase gratuit est mis en pause après une semaine d’inactivité.

## Règles de calcul

| Valeur | Calcul |
|---|---|
| TOBT | EOBT, sauf saisie manuelle |
| TSAT | TOBT, ou le plus tard entre TOBT et CTOT − EXOT |
| TTOT | TSAT + EXOT |
| Fenêtre CTOT | CTOT − 5 à CTOT + 10 min |
| Mise en route | TSAT ± 5 min |

## Données et vie privée

Les vols sont enregistrés uniquement dans votre navigateur (localStorage et IndexedDB). Ils ne sont partagés que si vous rejoignez une session (ils sont alors stockés sur Supabase), et chaque adresse (fichier local, GitHub Pages) a sa propre base. L’application interroge IVAO, OpenStreetMap (Overpass) et, à défaut d’ATIS, VATSIM.

## Déploiement avec GitHub Pages

**Settings > Pages > Deploy from a branch**, puis `main` et `/ (root)`.

## Tests

```bash
node tests/logique.test.js
```

## Limites connues

- Les champs des vols ont été vérifiés sur un échantillon réel du flux IVAO. La lecture de l’ATIS reste à valider, et le reste a surtout été testé avec des données simulées.
- La table des catégories RECAT-EU est indicative.
- La détection des postes dépend de la couverture d’OpenStreetMap et de la précision de la position du pilote.

## Contribuer

Les signalements et les propositions sont bienvenus via les *issues* et les *pull requests*. Ne joignez pas de données personnelles de pilotes aux rapports.

## Licence et sources

Code sous licence MIT (voir `LICENSE`). Positions des postes : © contributeurs OpenStreetMap (ODbL). Données réseau : IVAO et VATSIM, soumises à leurs conditions d’utilisation.
