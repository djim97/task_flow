# TaskFlow Teams

Kanban d'équipe en React 19 + TypeScript.
Projet fil rouge du module React, M1 Génie Logiciel, ISI (2026-2027).

Trois colonnes : À faire (TODO), En cours (DOING), Terminé (DONE).

## Stack technique

| Outil | Version | Rôle |
| --- | --- | --- |
| Node.js | 24.12.0 | Exécution des outils (React Router 8 exige >= 22.22) |
| npm | 11.6.2 | Gestionnaire de paquets |
| Vite | 8 (template react-ts) | Serveur de dev, build de production |
| React / React DOM | 19 | Bibliothèque de vue |
| TypeScript | 6 (strict) | Typage statique |
| Tailwind CSS | 4 (@tailwindcss/vite) | Style |
| ESLint | flat config | Linting, dont react-hooks |
| json-server | 0.17.4 | API REST locale (J3 et J5) |
| json-server-auth | 2.1.0 | Authentification de l'API (J5) |
| concurrently | 10 | Lance Vite et l'API en une commande |

Outils ajoutés plus tard : React Router 8 (J4), TanStack Query 5 (J6),
react-error-boundary 6 (J7), Vitest + Testing Library + MSW (J8).

### Justification des choix

- **React 19** : imposé par l'énoncé. Nécessaire pour les Actions,
  `useActionState`, `useOptimistic` et `use(Context)` attendus au jalon 7.
- **TypeScript 6 strict** : aucun `any` ni `@ts-ignore` autorisé.
  `verbatimModuleSyntax` impose `import type` pour les imports de types,
  `erasableSyntaxOnly` interdit les `enum`, remplacées par des unions de chaînes.
- **Tailwind 4** : configuration en CSS via `@import "tailwindcss"` et le plugin
  Vite officiel. Plus de `tailwind.config.js` ni de `npx tailwindcss init`.
- **ESLint plutôt qu'Oxlint** : `eslint-plugin-react-hooks` reste la référence
  pour les règles des Hooks et les dépendances manquantes. Le React Compiler
  du jalon 7 s'active également via ESLint.

## Installation

```bash
npm install
cp .env.example .env.local   # ou copier le fichier à la main sous Windows
npm run dev:all
```

L'application est servie sur http://localhost:5173 et l'API sur
http://localhost:3001. `dev:all` lance Vite et json-server ensemble ;
`npm run dev` et `npm run api` les lancent séparément.

## Scripts

| Script | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run api` | API json-server sur le port 3001, avec rechargement |
| `npm run api:auth` | API json-server-auth sur le port 3001 (jalon 5) |
| `npm run dev:all` | Vite + API en parallèle |
| `npm run build` | Vérification TypeScript puis build de production |
| `npm run lint` | Analyse ESLint |
| `npm run preview` | Prévisualisation du build |

## Structure du projet

```
db.json             # base json-server (modifiée à chaque écriture)
db.seed.json        # copie de départ, à recopier sur db.json pour une démo
routes.json         # droits de l'API json-server-auth (jalon 5)
.env.example        # variable VITE_API_URL
src/
  api/
    types.ts        # types partagés (Task, TaskStatus, Priority...)
    http.ts         # client fetch générique + HttpError
    tasksApi.ts     # endpoints /tasks
  hooks/
    useTasks.ts     # chargement, erreur, reload, annulation
    useDebounce.ts  # recherche retardée
    useDocumentTitle.ts
  components/
    Header.tsx      # en-tête de l'application
    Board.tsx       # branchement API, recherche et handlers
    Column.tsx      # colonne générique, cartes passées en children
    TaskCard.tsx    # carte d'une tâche + actions statut/suppression
    TaskForm.tsx    # formulaire contrôlé de création, focus automatique
    TaskStats.tsx   # statistiques dérivées
    PriorityBadge.tsx
  data/
    mockTasks.ts    # données des jalons 1 et 2, plus utilisées depuis le J3
  lib/
    date.ts         # formatage des dates ISO
    tasks.ts        # libellés, filtres, retard, statistiques
docs/
  j1-board.png      # capture du jalon 1
  j2-board.png      # capture du jalon 2
  j3-board.png      # capture du jalon 3
```

## Jalons

| Tag | Objet | État |
| --- | --- | --- |
| j1 | Maquette statique typée | livré (tag `j1`) |
| j2 | Board interactif local | livré (tag `j2`) |
| j3 | Branchement sur l'API | livré (tag `j3`) |
| j4 | Navigation multi-pages | à venir |
| j5 | Authentification et état global | à venir |
| j6 | Architecture par features et TanStack Query | à venir |
| j7 | React 19 et performance | à venir |
| j8 | Tests et livraison | à venir |

Chaque jalon est livré par un tag Git :

```bash
git tag j3
git push --tags
```

### J1 : maquette statique typée

Objectif : poser les composants de base, sans aucun état ni interaction.

- [x] Projet Vite react-ts et Tailwind 4, premier commit poussé
- [x] `src/api/types.ts`
- [x] `src/data/mockTasks.ts` (8 tâches réparties sur les 3 statuts)
- [x] Composants Header, Board, Column (avec `children`), TaskCard, PriorityBadge
- [x] Chaque colonne filtre par statut, affiche son compteur et « Aucune tâche » si vide
- [x] Badge « En retard » si `dueDate` est dépassée et la tâche non terminée

Critères de validation :

- [x] `npm run build` sans erreur, aucun `any`
- [x] Props typées par interface, `key = id`
- [x] Capture d'écran dans ce README

### J2 : board interactif local

Objectif : rendre le board interactif avec un état local immuable.

- [x] Tâches dans un `useState<Task[]>` du `Board` (état remonté)
- [x] `TaskForm` contrôlé : titre ≥ 3 caractères, priorité, description, échéance non passée
- [x] Changement de statut et suppression (après confirmation)
- [x] `TaskStats` : total, terminées, % d'avancement, en retard
- [x] Recherche par titre, insensible à la casse

Critères de validation :

- [x] Aucune mutation d'état (`map`, `filter`, spread uniquement)
- [x] Statistiques et liste filtrée dérivées (aucun `useState` ni `useEffect` pour elles)
- [x] Callbacks nommés `onCreate`, `onStatusChange`, `onDelete`

### J3 : branchement sur l'API

Objectif : remplacer `mockTasks` par une vraie API REST locale (json-server).

- [x] `.env.local` avec `VITE_API_URL`, typé dans `src/env.d.ts`
- [x] Scripts `api`, `api:auth`, `dev:all` (concurrently)
- [x] `src/api/http.ts` : client générique `apiGet` / `apiPost` / `apiPatch` /
      `apiDelete` + classe `HttpError`
- [x] `src/api/tasksApi.ts` : `getTasksByProject`, `createTask`,
      `updateTaskStatus`, `deleteTask`
- [x] `useTasks(projectId)` : `tasks`, `loading`, `error`, `reload` et annulation
      par `AbortController`
- [x] Création, changement de statut et suppression : appel API puis rechargement
- [x] Écran de chargement et bandeau d'erreur avec bouton « Réessayer »
- [x] `useDocumentTitle` : l'onglet affiche « Projet 1 · TaskFlow Teams »
- [x] Recherche avec `useDebounce` (300 ms)
- [x] Focus automatique du champ titre avec `useRef`

Critères de validation :

- [x] Aucun `fetch` dans un composant : tout passe par `tasksApi` et `useTasks`
- [x] Chargement et erreur visibles (vérifié en arrêtant json-server)
- [x] Une requête obsolète est annulée et n'écrase pas la dernière
- [x] `npm run build` et `npm run lint` sans erreur

## Captures d'écran

### J1 - maquette statique

![Board TaskFlow Teams au jalon 1](docs/j1-board.png)

Les compteurs (4 / 2 / 2), le badge « En retard » des tâches non terminées
et l'échéance en rouge sont calculés au rendu à partir de `mockTasks`.

### J2 - board interactif

![Board TaskFlow Teams au jalon 2](docs/j2-board.png)

Le même board, avec en plus : formulaire de création, statistiques dérivées
(8 tâches, 2 terminées, 25 %, 3 en retard), recherche et actions par carte.

### J3 - board branché sur l'API

![Board TaskFlow Teams au jalon 3](docs/j3-board.png)

Les 8 tâches viennent maintenant de json-server (`http://localhost:3001`).
Les écritures passent par `POST`, `PATCH` et `DELETE`, puis la liste est
rechargée. Le badge de l'en-tête indique « API json-server ».

## Modèle de données

Les types partagés vivent dans `src/api/types.ts`. Les dates sont des chaînes
ISO, un champ absent vaut `null`.

| Ressource | Champs principaux |
| --- | --- |
| users | id, name, email, password |
| projects | id, name, description, ownerId |
| memberships | id, projectId, userId |
| tasks | id, projectId, title, description, status, priority, assigneeId, dueDate, createdAt |
| comments | id, taskId, userId, body, createdAt |

## Comptes de test

Créés dans `db.json`, avec le mot de passe `Passer123!` (haché avec bcrypt).
Ils serviront au jalon 5, quand json-server-auth sera branché.

| Utilisateur | Email | Projet 1 | Projet 2 |
| --- | --- | --- | --- |
| Awa Diop | awa@taskflow.test | propriétaire | membre |
| Moussa Fall | moussa@taskflow.test | membre | propriétaire |
| Fatou Ndiaye | fatou@taskflow.test | membre | - |

## Notes et décisions

Journal des décisions d'architecture, à remplir au fil des séances.

- J1 : données mockées dans `src/data`, aucun état. L'état sera remonté dans
  `Board` au jalon 2.
- J2 : `Board` est la seule source de vérité (`useState<Task[]>`). Toutes les
  mises à jour passent par la forme fonctionnelle `setTasks((current) => ...)` :
  tableau immuable, aucun `push` ni mutation en place.
- J2 : les statistiques (`computeStats`) et la liste recherchée (`visibleTasks`)
  sont calculées au rendu. Aucun état ni effet pour des valeurs dérivées.
- J2 : la confirmation de suppression vit dans `handleDelete` (Board), pas dans
  `TaskCard` : la carte reste un composant de présentation, testable au J8.
- J2 : la recherche filtre les colonnes mais pas les statistiques : celles-ci
  décrivent tout le projet, pas le résultat d'une recherche.
- J2 : les gardes `isTaskStatus` / `isPriority` remplacent les casts `as` sur
  les valeurs des `<select>`.
- J3 : `useTasks` est le seul endroit qui appelle l'API de lecture. `Board`
  reste le chef d'orchestre : il appelle `tasksApi` puis `reload()`.
- J3 : `http.ts` ne connaît que le transport (URL, JSON, erreurs). `tasksApi.ts`
  ne connaît que les routes `/tasks`. Un composant ne voit jamais `fetch`.
- J3 : `AbortController` est stocké dans un `useRef` : annuler la requête
  précédente ne doit pas provoquer de rendu.
- J3 : `loading` ne repasse à `true` que lors d'un `reload()` explicite, pas
  dans l'effet de montage. Cela évite un `setState` synchrone dans l'effet et
  un clignotement au premier rendu.
- J3 : `db.seed.json` garde l'état de départ. Après une démo qui écrit dans
  `db.json`, on recopie le seed pour repartir propre.
