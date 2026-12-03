# Discrete Modules frontend

Requires npm, [React Router](https://reactrouter.com/start/framework/installation), [Shadcn UI](https://ui.shadcn.com/docs/installation/vite#existing-vite-project), Tailwind CSS, ESLint, and [Prettier](https://prettier.io/docs/install).

```Shell
npm ci
npm install react-router-dom
npm install --save-dev prettier eslint-config-prettier
```

Run frontend commands from `frontend/`:

```Shell
npm run format
npm run lint
npm run build
npm run dev
```

The Vite development server normally uses `http://localhost:5173`. Use `npm run dev` to start the server.

The client checks `/api/auth/me` before loading learning pages or course data.
Anonymous visitors go to `/login`; expired sessions return there with the current
page saved. API requests, including lesson images at `/api/content/`, use the
same-origin `/api` proxy through NGINX in production and Vite locally. Set
`VITE_BACKEND_TARGET` in `frontend/.env.local` when the local backend is not at
`http://localhost:8000`. See the
[SAML guide](../backend/saml/README.md) for authentication setup and testing.

The login page temporarily has a **Sign in as demo user** button in all
builds, including production. It signs in as `demo@example.test` without UNC
SSO. The backend and a migrated database must be running. For local HTTP, use
the development settings in `backend/.env.example`.

TODO: Remove demo login once UNC sign-in is ready for general use.

All pages can be found in `frontend/src/pages`, while components are stored in `frontend/src/components`.

## Routing Guide

- Landing Page: `/`
- Login: `/login`
- Admin Home: `/admin`
- Module Start: `/modules/:moduleId`
  - Module Editing: `/edit-module/:moduleId`
- Lessons: `/modules/:moduleId/lessons/:lessonId`
  - Lesson Creation: `/edit-module/:moduleId/create-lesson`
  - Lesson Editing: `/edit-module/:moduleId/edit-lesson/:lessonId`
- Quizzes:`/modules/:moduleId/quiz/:quizId`
  - Quiz Creation: `/edit-module/:moduleId/create-quiz`
  - Quiz Editing: `/edit-module/:moduleId/edit-quiz/:quizId`
- FAQ: `/faq`

## API client

Use the functions in `src/api/client.ts` for module, lesson, quiz, and submission
requests. Read functions accept an optional `AbortSignal`. For submissions, pass
`submitQuiz(quizId, submission, { csrfToken: user.csrf_token, signal })` using
the signed-in user from `useAuth()`; `signal` is optional.

Types are generated from FastAPI's OpenAPI schema. You _must_ regenerate the API client after
making changes to the backend API.

```sh
npm run api:generate
npm run api:check
npm test
```

Generation exports the schema using the locked backend environment into a
temporary file; no running server, database, or SSO credentials are needed.
Commit the generated types after backend contract changes. CI checks that they
are current. Do not edit `src/api/schema.d.ts` by hand.

## Browser tests

Start a dedicated seeded stack from the repository root with `docker compose -p discrete-e2e up -d --build`. From `frontend/`, run `npm ci`, `npx playwright install chromium`, and `npm run test:e2e`. Use `npm run test:e2e -- --headed` to watch the browser and `npx playwright show-report` to inspect results. The suite uses demo sign-in and saves quiz attempts in the test database. When finished, remove the dedicated stack and its database with `docker compose -p discrete-e2e down --volumes`.
