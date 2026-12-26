# Solicited Spray frontend

React frontend for Solicited Spray, deployed to Firebase Hosting.

## Local development

Use Node.js 24.12.0. Install dependencies with `npm ci`, then run `npm start`.
Run `npm test` for the test suite and `npm run build` for a production build.

## Firebase Authentication

Create a Firebase Web app in the `solicitedspray` Firebase project and enable
Email/Password under **Authentication → Sign-in method**. Configure the
authorized domains for the deployed site.

Set these build-time environment variables locally (for example, in an
untracked `.env.local`) and as repository Actions variables for deploy builds:

- `REACT_APP_FIREBASE_API_KEY`
- `REACT_APP_FIREBASE_AUTH_DOMAIN`
- `REACT_APP_FIREBASE_PROJECT_ID`
- `REACT_APP_FIREBASE_APP_ID`

The Hosting workflows use the existing `FIREBASE_SERVICE_ACCOUNT_SOLICITEDSPRAY`
Actions secret. The production API and reCAPTCHA settings are loaded from
`.env.production`; the Firebase web configuration is included in the frontend
bundle by design. Never put service-account credentials or other private
secrets in `REACT_APP_*` variables.

The account page supports email/password registration and sign-in, password
reset, email verification and verification status refresh, sign-out, and the
authenticated `GET /api/auth/me` endpoint. Requests to the API include the
signed-in Firebase ID token as a Bearer token.
