# DIU RESULT DAY: THE FINAL BOSS — GitHub Pages launch build

Unofficial student entertainment project. It is not a DIU result portal and does not retrieve or publish academic results.

## 1. Create the GitHub repository
1. Sign in to GitHub and create a new **Public** repository, for example `diu-result-day`.
2. Upload the contents of this project (not the ZIP file itself) to the repository's `main` branch. Keep the `.github/workflows/deploy.yml` file and the `supabase` folder.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source.

## 2. Configure Supabase
1. Create a Supabase project.
2. Open **SQL Editor** and run the complete file `supabase/migrations/001_result_day.sql`.
3. In **Project Settings → API**, copy the Project URL and the anon/publishable key.
4. In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**. Add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon/publishable key
5. Never add the `service_role` secret to GitHub Actions variables or this browser project.
6. In Supabase **Table Editor → confessions**, review pending submissions and change `status` to `approved` to publish them. Set rejected submissions to `rejected`.

The SQL uses Row Level Security. Public users can submit pending confessions and read approved confessions. Department and mood votes use unique browser tokens to reduce repeat voting; this is not sophisticated anti-abuse protection.

## 3. Deploy
1. Push/commit the project to the repository's `main` branch.
2. Open the repository's **Actions** tab and wait for **Deploy to GitHub Pages** to finish successfully.
3. The website URL will usually be `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.
4. Open **Settings → Pages** to see the exact published URL.

The included workflow builds the Vite app and deploys `dist/` automatically on every push to `main`.

## 4. Local test (optional)
Requires Node.js 22.12+ (or 20.19+).

```bash
npm install
cp .env.example .env
# Fill in the two VITE_SUPABASE_* values in .env
npm run dev
```

Production build:

```bash
npm run build
```

## 5. Countdown
The current tentative countdown is **29 December 2026, 13:30 Bangladesh time (UTC+6)**. It is intentionally not editable by visitors. Confirm the actual result announcement time before launch and update the `targetDate` constant in `src/App.tsx` if necessary.

## 6. Before public launch
- Configure Supabase secrets and test submissions/votes from two separate devices or browsers.
- Approve at least one test confession, then remove it before public launch.
- A 1200×630 social preview image is included at `public/social-preview.png`.
- Test Bangla PNG rendering on Android Chrome; web fonts may load after the canvas export unless explicitly awaited.
- Confession likes and reports are intentionally disabled when Supabase is configured; they are not persisted in this launch build.
- Set an absolute `og:image` URL in `index.html` after you know the final GitHub Pages URL. GitHub Pages social preview may not display until this is set.
- Test the production URL on mobile and desktop.
- Confirm the official result schedule independently; the countdown time is tentative.
