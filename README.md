# TaskFlow Teams

Application Kanban d'équipe développée en React 19 et TypeScript.
Projet fil rouge du module React, M1 Génie Logiciel, ISI (2026-2027).

Le board organise les tâches en trois colonnes : À faire (`TODO`), En cours
(`DOING`) et Terminé (`DONE`). Les données sont stockées dans une API REST
locale fournie par json-server.

## Fonctionnalités

- Connexion et déconnexion avec un jeton JWT conservé après un F5.
- Routes protégées avec retour à la page demandée après connexion.
- Projets de l'utilisateur connecté, avec son rôle dans chacun.
- Suppression d'une tâche réservée au propriétaire du projet.
- Thème clair ou sombre, conservé entre les sessions.
- Déconnexion automatique si le jeton est absent, invalide ou expiré.
- Affichage des tâches par statut, avec compteur par colonne et état vide.
- Création d'une tâche avec validation du titre et de l'échéance.
- Changement de statut et suppression avec confirmation.
- Statistiques dérivées : total, tâches terminées, pourcentage d'avancement,
  tâches en retard.
- Recherche par titre avec debounce, synchronisée avec l'URL.
- Navigation multi-pages : liste des projets, board d'un projet, à propos, 404.
- Filtres de statut et de recherche conservés dans l'URL et partageables.
- Panneau de détail d'une tâche avec ses commentaires, accessible par URL.
- Page d'erreur de route et validation des identifiants de projet.
- Chargement initial, gestion des erreurs réseau et bouton de reprise.
- Annulation des requêtes obsolètes avec `AbortController`.
- Interface responsive et accessibilité de base (labels, `aria-*`, focus).

## Stack technique

| Outil | Version | Rôle |
| --- | --- | --- |
| Node.js | 24.12.0 | Exécution des outils |
| npm | 11.6.2 | Gestionnaire de paquets |
| Vite | 8 (template react-ts) | Serveur de développement et build |
| React / React DOM | 19 | Bibliothèque de vue |
| TypeScript | 6 (strict) | Typage statique |
| Tailwind CSS | 4 (`@tailwindcss/vite`) | Style |
| React Router | 8 | Routage en mode data |
| ESLint | flat config | Analyse statique, dont les règles des Hooks |
| json-server | 0.17.4 | API REST locale |
| json-server-auth | 2.1.0 | Authentification de l'API (jalon 5) |
| concurrently | 10 | Exécution simultanée de Vite et de l'API |

Dépendances prévues pour les jalons suivants : TanStack Query 5 (J6),
react-error-boundary 6 (J7), Vitest, Testing Library et MSW (J8).

### Justification des choix

- **React 19** : version imposée par l'énoncé, nécessaire pour les Actions,
  `useActionState`, `useOptimistic` et `use(Context)` du jalon 7.
- **TypeScript 6 strict** : aucun `any` ni `@ts-ignore`.
  `verbatimModuleSyntax` impose `import type` pour les types et
  `erasableSyntaxOnly` interdit les `enum`, remplacés par des unions de chaînes.
- **Tailwind 4** : configuration en CSS avec `@import "tailwindcss"` et le
  plugin Vite officiel, sans fichier `tailwind.config.js`.
- **ESLint** : `eslint-plugin-react-hooks` couvre les règles des Hooks et les
  dépendances des effets. Le React Compiler du jalon 7 s'active également par
  ESLint.

## Prérequis

- Node.js 22.22 ou supérieur (React Router 8).
- npm 11 ou supérieur.
- Les ports 3001 (API) et 5173 (Vite) disponibles.

## Installation et démarrage

```bash
npm install
cp .env.example .env.local
npm run dev:all
```

Sous Windows PowerShell, la copie du fichier d'environnement s'effectue avec :

```powershell
Copy-Item .env.example .env.local
```

L'application est disponible sur http://localhost:5173 et l'API sur
http://localhost:3001. Depuis le jalon 5, `dev:all` lance Vite et
`api:auth`. Les serveurs peuvent aussi être démarrés séparément avec
`npm run dev` et `npm run api:auth`.

Le fichier `.env.local` contient une seule variable :

```bash
VITE_API_URL=http://localhost:3001
```

## Scripts

| Script | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run api` | API json-server sur le port 3001, sans authentification |
| `npm run api:auth` | API json-server-auth sur le port 3001, avec authentification |
| `npm run dev:all` | Vite et l'API authentifiée en parallèle |
| `npm run build` | Vérification TypeScript puis build de production |
| `npm run lint` | Analyse ESLint |
| `npm run preview` | Prévisualisation du build de production |

## API locale

json-server expose les collections de `db.json` et attribue les identifiants
lors des créations. Depuis le jalon 5, `json-server-auth` protège les routes
selon `routes.json` et les requêtes portent l'en-tête
`Authorization: Bearer <token>`.

| Méthode | URL | Usage |
| --- | --- | --- |
| `POST` | `/login` | Connexion, renvoie un jeton et l'utilisateur |
| `GET` | `/memberships?userId=1&_expand=project` | Projets d'un utilisateur, avec son rôle |
| `GET` | `/projects/:id` | Détail d'un projet |
| `GET` | `/tasks?projectId=1&_sort=createdAt&_order=desc` | Tâches d'un projet, les plus récentes d'abord |
| `GET` | `/tasks/:id` | Détail d'une tâche |
| `GET` | `/comments?taskId=3&_expand=user` | Commentaires d'une tâche avec leur auteur |
| `POST` | `/tasks` | Création d'une tâche |
| `PATCH` | `/tasks/:id` | Modification partielle, par exemple le statut |
| `DELETE` | `/tasks/:id` | Suppression d'une tâche |

`routes.json` donne les droits suivants : lecture pour les utilisateurs
connectés sur toutes les collections, écriture libre sur `projects`,
`memberships`, `tasks` et `comments`, écriture réservée au propriétaire sur
`users`. L'interface applique en plus la règle métier : seul le propriétaire
d'un projet voit le bouton de suppression d'une tâche.

Codes gérés dans l'interface :

| Code | Signification | Comportement |
| --- | --- | --- |
| `400` | Identifiants incorrects | Message dans le formulaire de connexion |
| `401` | Jeton absent, invalide ou expiré | Déconnexion et retour à `/login` |
| `403` | Écriture refusée | Message d'erreur, sans plantage |
| `404` | Ressource inexistante | Page ou message « introuvable » |
| `5xx` / réseau | Serveur arrêté ou en erreur | Message et bouton « Réessayer » |

Les écritures modifient `db.json`. Pour restaurer l'état initial :

```bash
cp db.seed.json db.json
```

```powershell
Copy-Item db.seed.json db.json
```

## Structure du projet

```
db.json                 # base json-server, modifiée à chaque écriture
db.seed.json            # copie de référence pour restaurer la base
routes.json             # droits de l'API json-server-auth (jalon 5)
.env.example            # modèle du fichier .env.local
src/
  api/
    types.ts            # types partagés (Task, TaskStatus, Priority...)
    http.ts             # client fetch, HttpError, jeton et gestion du 401
    tasksApi.ts         # endpoints de la ressource /tasks
    projectsApi.ts      # endpoints /memberships et /projects
    commentsApi.ts      # endpoint /comments
    authApi.ts          # endpoint /login
  app/
    router.tsx          # createBrowserRouter, routes protégées et arbre
    AppLayout.tsx       # en-tête, navigation, utilisateur et Outlet
  auth/
    authReducer.ts      # état et actions en unions discriminées
    AuthProvider.tsx    # connexion, déconnexion, session et jeton
    AuthContext.ts      # contexte de l'authentification
    useAuth.ts          # hooks useAuth et useCurrentUser
    RequireAuth.tsx     # garde des routes, retour à la page demandée
    storage.ts          # session locale et vérification de l'expiration
  theme/
    ThemeContext.ts     # contexte du thème
    ThemeProvider.tsx   # thème clair ou sombre persistant
    useTheme.ts         # hook useTheme
  hooks/
    useTasks.ts         # chargement, erreur, rechargement, annulation
    useProject.ts       # détail d'un projet et état 404
    useTaskDetail.ts    # tâche et commentaires
    useMemberships.ts   # projets de l'utilisateur et rôle
    useDebounce.ts      # valeur retardée pour la recherche
    useDocumentTitle.ts # titre de l'onglet
  pages/
    LoginPage.tsx       # connexion, erreurs 400 et redirection
    ProjectsPage.tsx    # projets de l'utilisateur connecté
    BoardPage.tsx       # validation du projet et board
    AboutPage.tsx       # présentation et jalons
    NotFoundPage.tsx    # page 404
    ErrorPage.tsx       # errorElement du routeur
  components/
    Board.tsx           # orchestration, filtres et handlers
    Column.tsx          # colonne générique, cartes en children
    TaskCard.tsx        # carte d'une tâche et suppression selon le rôle
    TaskDetailPanel.tsx # panneau de détail et commentaires
    TaskForm.tsx        # formulaire contrôlé de création
    TaskStats.tsx       # statistiques dérivées
    PriorityBadge.tsx   # badge de priorité
    ThemeToggle.tsx     # bouton du thème clair ou sombre
  data/
    mockTasks.ts        # données des jalons 1 et 2, inutilisées depuis le J3
  lib/
    date.ts             # formatage des dates ISO
    params.ts           # validation des identifiants d'URL
    tasks.ts            # libellés, filtres, retard, statistiques
docs/
  j1-board.png          # capture du jalon 1
  j2-board.png          # capture du jalon 2
  j3-board.png          # capture du jalon 3
  j4-projects.png       # liste des projets au jalon 4
  j4-detail.png         # panneau de détail au jalon 4
  j5-login.png          # page de connexion au jalon 5
  j5-board.png          # board connecté, en thème sombre
```

## Jalons

| Tag | Objet | État |
| --- | --- | --- |
| `j1` | Maquette statique typée | livré |
| `j2` | Board interactif local | livré |
| `j3` | Branchement sur l'API | livré |
| `j4` | Navigation multi-pages | livré |
| `j5` | Authentification et état global | livré |
| `j6` | Architecture par features et TanStack Query | à venir |
| `j7` | React 19 et performance | à venir |
| `j8` | Tests et livraison | à venir |

Chaque jalon est identifié par un tag Git :

```bash
git tag j4
git push --tags
```

### J1 : maquette statique typée

Objectif : composants de base, sans état ni interaction.

- [x] Projet Vite react-ts et Tailwind 4, premier commit poussé
- [x] `src/api/types.ts`
- [x] `src/data/mockTasks.ts` avec 8 tâches réparties sur les 3 statuts
- [x] Composants Header, Board, Column (avec `children`), TaskCard, PriorityBadge
- [x] Filtrage par statut, compteur par colonne et état vide « Aucune tâche »
- [x] Badge « En retard » pour une tâche non terminée dont l'échéance est passée

Critères de validation :

- [x] `npm run build` sans erreur et aucun `any`
- [x] Props typées par interface et `key = id`
- [x] Capture d'écran dans ce README

### J2 : board interactif local

Objectif : rendre le board interactif avec un état local immuable.

- [x] Tâches dans un `useState<Task[]>` du `Board` (état remonté)
- [x] `TaskForm` contrôlé : titre de 3 caractères minimum, priorité,
      description, échéance non passée
- [x] Changement de statut et suppression après confirmation
- [x] `TaskStats` : total, terminées, pourcentage d'avancement, retards
- [x] Recherche par titre insensible à la casse

Critères de validation :

- [x] Aucune mutation d'état (`map`, `filter`, spread uniquement)
- [x] Statistiques et liste filtrée dérivées, sans `useState` ni `useEffect`
- [x] Callbacks nommés `onCreate`, `onStatusChange`, `onDelete`

### J3 : branchement sur l'API

Objectif : remplacer `mockTasks` par une API REST locale.

- [x] `.env.local` avec `VITE_API_URL`, typé dans `src/env.d.ts`
- [x] Scripts `api`, `api:auth` et `dev:all`
- [x] `src/api/http.ts` : client `apiGet`, `apiPost`, `apiPatch`, `apiDelete`
      et classe `HttpError`
- [x] `src/api/tasksApi.ts` : `getTasksByProject`, `createTask`,
      `updateTaskStatus`, `deleteTask`
- [x] `useTasks(projectId)` : `tasks`, `loading`, `error`, `reload` et
      annulation par `AbortController`
- [x] Création, changement de statut et suppression : appel API puis
      rechargement
- [x] Écran de chargement et bandeau d'erreur avec bouton « Réessayer »
- [x] `useDocumentTitle` : titre « Projet 1 · TaskFlow Teams »
- [x] Recherche avec `useDebounce` (300 ms)
- [x] Focus automatique du champ titre avec `useRef`

Critères de validation :

- [x] Aucun `fetch` dans un composant
- [x] Chargement et erreur visibles, vérifiés en arrêtant json-server
- [x] Une requête obsolète est annulée et n'écrase pas la dernière
- [x] `npm run build` et `npm run lint` sans erreur

### J4 : navigation multi-pages

Objectif : structurer l'application en pages avec React Router.

- [x] `src/app/router.tsx` : `createBrowserRouter` et `errorElement` sur le layout
- [x] `AppLayout` avec `NavLink` et `Outlet`
- [x] Pages `/projects`, `/projects/:projectId`, `/about` et 404
- [x] Validation de `:projectId` : identifiant invalide ou inconnu renvoyé vers la page 404
- [x] Filtres `status` et `q` dans l'URL avec `useSearchParams`
- [x] Route imbriquée `tasks/:taskId` : panneau de détail avec les commentaires
- [x] Liste des projets de l'utilisateur avec son rôle
- [x] `useDocumentTitle` adapté à chaque page

Critères de validation :

- [x] Un F5 conserve la page et les filtres
- [x] Le bouton Retour du navigateur fonctionne
- [x] L'URL de détail est partageable
- [x] `npm run build` et `npm run lint` sans erreur

### J5 : authentification et état global

Objectif : sécuriser l'accès et partager l'utilisateur et le thème.

- [x] Passage de `dev:all` à `api:auth`, avec `routes.json`
- [x] `authReducer` en unions discriminées, `AuthProvider` et `useAuth`
- [x] `LoginPage` avec erreurs `400` et bouton de déconnexion
- [x] `http.ts` ajoute `Authorization: Bearer` et déconnecte sur `401`
- [x] `RequireAuth` protège les routes avec retour à la page demandée
- [x] `ThemeProvider` clair ou sombre, persistant entre les sessions
- [x] Liste des projets de l'utilisateur connecté
- [x] Suppression d'une tâche réservée au propriétaire du projet

Critères de validation :

- [x] La session est conservée après un F5
- [x] Un jeton expiré ou invalide ramène à `/login`
- [x] Context React 19 avec `<AuthContext value>` et `use(AuthContext)`
- [x] `npm run build` et `npm run lint` sans erreur

## Captures d'écran

### J1 : maquette statique

![Board TaskFlow Teams au jalon 1](docs/j1-board.png)

Les compteurs (4 / 2 / 2), le badge « En retard » et l'échéance en rouge sont
calculés au rendu à partir de `mockTasks`.

### J2 : board interactif

![Board TaskFlow Teams au jalon 2](docs/j2-board.png)

Le board intègre le formulaire de création, les statistiques dérivées
(8 tâches, 2 terminées, 25 %), la recherche et les actions par carte.

### J3 : board branché sur l'API

![Board TaskFlow Teams au jalon 3](docs/j3-board.png)

Les 8 tâches proviennent de json-server. Les écritures utilisent `POST`,
`PATCH` et `DELETE`, puis la liste est rechargée. L'en-tête affiche le badge
« API json-server ».

### J4 : navigation multi-pages

![Liste des projets au jalon 4](docs/j4-projects.png)

La page projets liste les projets de l'utilisateur avec son rôle. Chaque
carte ouvre le board correspondant.

![Panneau de détail au jalon 4](docs/j4-detail.png)

Le board conserve les filtres `status` et `q` dans l'URL. La route imbriquée
`tasks/:taskId` affiche le panneau de détail et les commentaires de la tâche.

### J5 : authentification et thème

![Page de connexion au jalon 5](docs/j5-login.png)

La page de connexion appelle `POST /login`. Un mot de passe incorrect affiche
le message renvoyé pour un code `400`. Après connexion, l'utilisateur revient
à la page qu'il avait demandée.

![Board connecté en thème sombre au jalon 5](docs/j5-board.png)

Le board est affiché pour Awa Diop, propriétaire du projet 1. L'en-tête montre
l'utilisateur connecté, le bouton de déconnexion et le sélecteur de thème. Les
icônes de suppression sont visibles pour un propriétaire ; elles sont masquées
pour un membre. Le thème sombre est conservé après un rechargement.

## Modèle de données

Les types partagés se trouvent dans `src/api/types.ts`. Les dates sont des
chaînes ISO et un champ absent vaut `null`.

| Ressource | Champs principaux |
| --- | --- |
| `users` | id, name, email, password |
| `projects` | id, name, description, ownerId |
| `memberships` | id, projectId, userId, role |
| `tasks` | id, projectId, title, description, status, priority, assigneeId, dueDate, createdAt |
| `comments` | id, taskId, userId, body, createdAt |

## Comptes de test

Les comptes sont définis dans `db.json` avec le mot de passe `Passer123!`,
haché avec bcrypt. Ils sont utilisés par `POST /login` depuis le jalon 5.

| Utilisateur | Email | Projet 1 | Projet 2 |
| --- | --- | --- | --- |
| Awa Diop | awa@taskflow.test | propriétaire | membre |
| Moussa Fall | moussa@taskflow.test | membre | propriétaire |
| Fatou Ndiaye | fatou@taskflow.test | membre | non membre |

## Décisions d'architecture

- **J1** : données mockées dans `src/data`, sans état. L'état est remonté dans
  `Board` au jalon suivant.
- **J2** : `Board` est la seule source de vérité. Les mises à jour utilisent la
  forme fonctionnelle `setTasks((current) => ...)` et restent immuables.
- **J2** : les statistiques et la liste filtrée sont calculées au rendu, sans
  état ni effet dédiés.
- **J2** : la confirmation de suppression réside dans `Board`. `TaskCard`
  reste un composant de présentation, testable au jalon 8.
- **J2** : la recherche filtre les colonnes mais pas les statistiques, qui
  décrivent l'ensemble du projet.
- **J2** : les gardes `isTaskStatus` et `isPriority` remplacent les casts `as`
  sur les valeurs des `<select>`.
- **J3** : `http.ts` gère le transport, `tasksApi.ts` les routes, `useTasks`
  l'état serveur et `Board` l'orchestration. Aucun composant n'appelle `fetch`.
- **J3** : l'`AbortController` est conservé dans un `useRef`, afin que
  l'annulation d'une requête ne provoque pas de rendu.
- **J3** : `loading` ne repasse à `true` que lors d'un `reload()` explicite.
  Le chargement initial passe par `load`, sans `setState` synchrone dans
  l'effet de montage.
- **J3** : `db.seed.json` conserve l'état de référence. `db.json` peut être
  restauré après une démonstration.
- **J4** : routage en mode data avec `createBrowserRouter` et un layout unique
  (`AppLayout`) qui porte l'en-tête, la navigation et l'`Outlet`.
- **J4** : les filtres `status` et `q` vivent dans l'URL via `useSearchParams`.
  L'URL est la source de vérité, ce qui rend le partage et le rafraîchissement
  fiables ; la recherche reste retardée par `useDebounce` avant filtrage.
- **J4** : le panneau de détail est une route imbriquée (`tasks/:taskId`) rendue
  par un `Outlet`, ce qui conserve le board en arrière-plan et rend l'URL
  partageable.
- **J4** : les identifiants sont validés par `parseId` avant tout appel API.
  Un identifiant invalide affiche la page 404 ; un identifiant inconnu est
  détecté par le statut HTTP 404.
- **J4** : en l'absence d'authentification (J5), la liste des projets utilise
  l'utilisateur de démonstration `DEMO_USER_ID = 1` (Awa Diop).
- **J5** : `authReducer` sépare les états `anonymous` et `authenticated` par
  une union discriminée. Le contexte expose `state`, `login` et `logout`.
- **J5** : `http.ts` ne connaît pas le contexte React. Il reçoit le jeton par
  `setAuthToken` et signale un `401` par `setUnauthorizedHandler`, ce qui évite
  un import circulaire avec `AuthProvider`.
- **J5** : la session est relue depuis `localStorage` au démarrage. La date
  `exp` du JWT est vérifiée avant de restaurer la session ; un jeton expiré est
  supprimé.
- **J5** : `RequireAuth` mémorise la page demandée dans `location.state.from`
  et `LoginPage` y retourne après la connexion.
- **J5** : le thème est une classe `dark` posée sur `html`, activée par le
  variant Tailwind 4 `@custom-variant dark`. La préférence est conservée dans
  `localStorage`.
- **J5** : le rôle vient de `project.ownerId`. Un membre peut créer une tâche
  et changer son statut, mais le bouton de suppression n'est rendu que pour le
  propriétaire.
