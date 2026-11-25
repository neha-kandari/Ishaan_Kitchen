# Ishaan Kitchen

Three independent apps, each with its own `package.json` (no workspace tooling tying them
together):

```
frontend/       Next.js site (public pages, including the price calculator)
backend/        Express + MongoDB API — owns calculator pricing data
backend/admin/  Vite + React admin app — edits calculator pricing via the backend API
```

## Why a backend at all?

The price calculator used to have its layouts/packages/rates hardcoded in
`frontend/src/app/calculator/configs.ts`. Any price change meant editing code and redeploying.
Now pricing lives in MongoDB, editable through the admin app, and the public calculator fetches
it at page load. If the backend is ever unreachable, the frontend falls back to the static
snapshot still kept in `configs.ts` (clearly commented as a fallback, not the source of truth) so
the calculator never breaks.

## Running everything locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # fill in MONGODB_URI, JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD_HASH
```

Generate the admin password hash:

```bash
node -e "console.log(require('bcryptjs').hashSync('your-password', 10))"
```

Then seed the two pricing documents (kitchen + wardrobe) and start the API:

```bash
npm run seed
npm run dev     # http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev     # http://localhost:3000
```

Open `/calculator` — pricing is fetched from the backend once per page load; adjusting dimensions
updates the price instantly, with no network request per keystroke.

### 3. Admin app

```bash
cd backend/admin
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:4000
npm run dev     # http://localhost:5173
```

Log in with the `ADMIN_USERNAME` / password you set above, edit a layout or package (rate,
features, etc.), and save. Reload the public calculator to see the change reflected.

## Notes

- `MONGODB_URI` needs a real MongoDB — either a local install or a free-tier
  [Atlas](https://www.mongodb.com/atlas) cluster.
- `frontend/src2/` is an inert reference tree from an earlier design pass (already excluded from
  linting/build) — not part of the live site.
- No Cloudinary/image-upload pipeline — package images are plain URLs (Unsplash links today),
  editable as text in the admin app.
- Deployment (Hostinger, Vercel, etc.) isn't wired up yet — each app currently only targets local
  dev. If you deploy the frontend, update your host's "root directory" setting to `frontend/`.
