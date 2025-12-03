# JWT Email Issuer Example

A complete example demonstrating **feature flags without an identity provider** using email-scoped JWTs with OpenFeature and DevCycle. This project shows how to implement progressive delivery by gating experiences based on email addresses, perfect for demos and internal environments where a full IdP is overkill.

## What This Does

This example demonstrates:

- **Backend API** — An Express service that issues short-lived JWTs based on email addresses and evaluates DevCycle feature flags via OpenFeature
- **Frontend Web App** — A React demo that fetches tokens and calls the API, with client-side feature flag evaluation
- **Two Experience Flows** — "beta" experience for targeted emails and "classic" experience for everyone else

The project uses [`jwt-email-issuer`](https://github.com/markcallen/jwt-email-issuer) to issue and validate JWTs, combined with OpenFeature and DevCycle for feature flag management.

## Learn More

- 📖 **Full Article**: [Feature Flags Without an IdP: Email‑Scoped JWTs with OpenFeature + DevCycle](https://www.markcallen.com/feature-flags-without-an-idp-email-scoped-jwts-with-openfeature-devcycle/)
- 📦 **Base Package**: [jwt-email-issuer](https://github.com/markcallen/jwt-email-issuer) — The Express middleware and React hook used in this example

## Prerequisites

- Node.js (see `.nvmrc` for version)
- Yarn package manager
- DevCycle account
  - Server SDK key
  - Client SDK key

## Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/markcallen/jwt-email-issuer-example.git
   cd jwt-email-issuer-example
   ```

2. **Install dependencies**:
   ```bash
   yarn install
   cd web && yarn install && cd ..
   ```

3. **Configure DevCycle flags**:
   - Log in to your DevCycle console
   - Create a Boolean flag with key `beta-experience`
   - Add targeting rule: If **email** equals `dev@example.com` → **true** (beta), Default → **false** (classic)
   - Create another Boolean flag with key `enable-experience`
   - Add targeting rule: If **User Id** ends with `@example.com` → **true**, Default → **false**

4. **Set environment variables**:
   Create a `.env` file in the root directory:
   ```bash
   DVC_SERVER_SDK_KEY=dvc_server_...
   ```

   For the frontend, update `web/src/main.tsx` and replace `'dvc_client_...'` with your DevCycle client SDK key.

## Build and Run

1. **Build the frontend**:
   ```bash
   cd web
   yarn build
   cd ..
   ```

2. **Build the backend**:
   ```bash
   yarn build
   ```

3. **Start the server**:
   ```bash
   yarn start
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Development Mode

For development with hot reload:

1. **Terminal 1 - Start the backend** (with watch mode):
   ```bash
   yarn build && yarn start
   ```

2. **Terminal 2 - Start the frontend dev server**:
   ```bash
   cd web
   yarn dev
   ```
   Then open [http://localhost:5173](http://localhost:5173)

## Testing

1. Enter an email address (e.g., `dev@example.com`)
2. Click "Get Token" to issue a JWT
3. Click "Check Experience" to see the feature flag evaluation
4. Try different email addresses to see different experiences based on your DevCycle targeting rules

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Author

Mark C Allen ([@markcallen](https://github.com/markcallen))
