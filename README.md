# Sai Swadeshi Tours — Payment Receipt Generator

A public, browser-based receipt generator. It creates a two-page A4 PDF (payment receipt + the 20 supplied Terms & Conditions clauses) without a database, login, or permanent receipt storage.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. No environment variables or database configuration are required.

## Notes
- The company details and logo are based on page 2 of the supplied PDF.
- The Terms & Conditions are based on page 3 of the supplied PDF.
- Payment entries can be added or removed. Up to 8 entries are supported to preserve the single-page receipt layout.
- Data is held in browser memory only and is not sent to an application backend.
- The PDF is rendered client-side using `@react-pdf/renderer`.
