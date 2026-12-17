# Ishan Mishra: personal site

A static site (plain HTML/CSS/JS, built by one small script) plus a tiny free backend on Cloudflare for the mailing list, likes, comments, sticker waitlist and the admin page.

**You edit text files; the site rebuilds itself.** Nothing to install on your computer to make changes.

## What is where

| I want to change... | Open this file |
|---|---|
| A blog post / essay | `content/blogs/` or `content/essays/` (one `.md` file each) |
| Images or videos for posts | `content/media/` |
| Email, LinkedIn, default palette, lock the palette | `content/site.json` |
| The colour palettes | `content/palettes.json` (or live from `/admin/`) |
| The résumé PDF | `src/assets/Ishan-Mishra-Resume.pdf` |
| Words on the home page (hero, journey, skills, services) | `src/index.html` |
| Your photo | add `src/assets/portrait.jpg` |

## Editing without a computer setup (GitHub website)
1. Open your repository on github.com and go to the file.
2. Click the pencil icon, change the text, press **Commit changes**.
3. Cloudflare notices and publishes the new version in about a minute.

To add a file: **Add file > Create new file** (type `content/blogs/2026-12-20-title.md`) or **Upload files** for images and PDFs. Pressing the `.` key on a repository page opens a full editor in the browser.

## Everyday jobs

### Write a blog post
Create `content/blogs/2026-12-20-my-title.md`:

```
---
title: My post title
date: 2026-12-20
tag: Growth
excerpt: One sentence shown in the lists.
---

Your text in Markdown. ## Heading, **bold**, - bullets, ```code```, | tables |.
```
The file name is only for ordering; the web address comes from the part after the date (`/blog/my-title`). Push to GitHub and it is live in about a minute. The home page automatically shows the latest 3; `blogs.html` shows all of them with search and topic filters. Every blog post gets like, dislike and comments.

### Write an essay
Same, in `content/essays/`, with optional extras in the header:

```
quote: a short handwritten line shown on the card
cover: media/my-cover.jpg
coverAlt: what the image shows
coverCaption: caption under the big image
```
Put images in `content/media/`. In the text:
- Image with caption: `![alt](media/pic.jpg "Caption here")`
- Full-width image: `![alt](media/pic.jpg "wide: Caption here")`
- Video file: `![clip](media/clip.mp4 "Caption")`
- YouTube or any embed: paste the `<iframe ...></iframe>` straight in
- Pull quote: start a line with `>`
- Each `## Heading` becomes a numbered section in the contents list on the left

Essay numbers (I, II, III...) follow publishing date, so they never change when you add new ones. Essays have no likes or comments; readers reply by email.

### Draft, hide or delete
Add `draft: true` to the header to hide a post. Delete the file to remove it. To preview drafts locally: `DRAFTS=1 npm run build`. The sample posts start with `sample-`: delete those files before you launch.

### Palettes
**Easiest way:** open `/admin/` > **Site look**, click a palette, press **Make live for everyone**. No code, no redeploy; visitors see it within about a minute. The same tab can hide the visitor palette picker and has a Reset button that goes back to the defaults in the code.

**In code:** colours live in `content/palettes.json`. Each palette is 5 colours (`paper`, `ink`, `main`, `second`, `third`); the build derives the text colours and prints a warning if contrast is weak. To **lock one in**: set `"defaultPalette": "grape-soda"` and `"paletteSwitcher": false` in `content/site.json`. To add one, copy a block and change the id, name and colours.

### Résumé
Replace `src/assets/Ishan-Mishra-Resume.pdf` with the new file (same name). It is linked from the menu, the hero, the journey, the footer and every page.

### Email, links, copy
Your email and LinkedIn are in `content/site.json`. Home page text is in `src/index.html`.

## Host it on Cloudflare Workers (use this if the dashboard only offers Workers)

Cloudflare now steers new sites to **Workers**. This version works there as well as on Pages. The files `worker.js` and `wrangler.jsonc` are what make that work; you do not edit `worker.js`.

1. **Publish the site first.** Upload everything to GitHub and let Cloudflare build and deploy. The pages work right away; the mailing list, likes, comments and admin stay off until step 2.
2. **Then switch on the backend.** Create the database: **Storage & databases > D1 SQL database > Create**, name `ishan-site`. Open its **Console**, paste everything from `schema.sql` and run it, then copy the **Database ID**. On GitHub open `wrangler.jsonc`, click the pencil, follow the "LATER" note at the bottom of the file (remove the `//` on those lines and put your ID in) and commit. (If your Workers project is not called `ishaan-site-personal`, change `"name"` to match it exactly.)
3. **Dashboard build settings** (Workers & Pages > your project > Settings > Build): build command `npm run build`, deploy command `npx wrangler deploy`, root directory `/`.
4. Each commit now builds and deploys by itself. Watch it under **Deployments**; the address is `your-project.your-subdomain.workers.dev`.
5. **Secrets:** your project > **Settings > Variables and secrets > Add**, type **Secret**: `ADMIN_TOKEN` (your admin password) and `SALT` (any long random text). Saving them updates the live site.
6. Check `/admin/` as described below.

On Workers, `index.html` addresses redirect to the short form (`/blogs.html` becomes `/blogs`). That is normal. Page views of the site's pages count towards the free 100,000 Worker requests a day; images, fonts, CSS and JS do not.

## Alternative: Cloudflare Pages

You need two free accounts: **GitHub** and **Cloudflare**. No card is needed for this setup.

### 1. Put the code on GitHub
1. Unzip `ishan-site-v5.zip` on your computer.
2. On github.com: **New repository**, name it `ishan-site`, Private is fine, no README.
3. Click **uploading an existing file** and drag in the *contents* of the unzipped folder (not the zip itself). GitHub accepts 100 files per upload, so if it complains, upload in two batches. Make sure the `functions`, `content`, `src` folders and `build.mjs`, `package.json`, `schema.sql` are there. Commit.

### 2. Create the Pages project
1. In Cloudflare: **Workers & Pages > Create application**. Cloudflare now promotes Workers, so look for the small **Pages** link ("Looking to deploy Pages? Get started") and pick **Import an existing Git repository**.
2. Connect GitHub, choose `ishan-site`.
3. Settings: **Build command** `npm run build`, **Build output directory** `dist`. Production branch `main`. Save and Deploy.
4. In a minute you get `something.pages.dev`. The static site works already; the forms need step 3.

### 3. Turn on the database (mailing list, likes, comments, admin)
1. **Storage & databases > D1 SQL database > Create** (name `ishan-site`).
2. Open it, go to **Console**, paste everything from `schema.sql`, and run it.
3. Open your Pages project: **Settings > Bindings > Add > D1 database**. Variable name must be exactly `DB`; choose `ishan-site`. Add it for **Production** (and Preview if you want a staging copy).
4. **Settings > Variables and secrets > Add** (type Secret), for Production:
   - `ADMIN_TOKEN`: a long random password. This is your admin login.
   - `SALT`: any long random text. It scrambles visitor IDs so likes and rate limits work without storing IPs.
5. **Deployments > Retry deployment** so the new settings apply.

### 4. Check it
- Open `/admin/`, paste your `ADMIN_TOKEN`. You should see the Overview.
- Sign up on the home page with a test email; it appears under Subscribers.
- Like a sample post and leave a comment; hide or delete it from the admin.
- Open **Site look**, pick a palette, press **Make live**, and reload the home page in another browser.

### 5. Your own domain
**Custom domains > Set up a domain** in the Pages project. If you buy the domain at Cloudflare it connects itself. After that, put `"siteUrl": "https://yourdomain.in"` in `content/site.json`; the build then also creates `sitemap.xml` and an RSS feed.

### Staging (optional)
Create a `staging` branch on GitHub. Cloudflare gives it its own address automatically. Add a second D1 database and bind it as `DB` under the **Preview** environment so test sign-ups never mix with real ones. Staging pages are not hidden from search engines unless you add Cloudflare Access.

## Using the data
Open `/admin/` and use the tabs:
- **Overview:** counts, likes per post.
- **Subscribers:** search, delete, **Export CSV** (filter by blogs or essays).
- **Comments:** hide, show or delete. Comments appear instantly; links are blocked.
- **Waitlist:** the sticker waitlist, with CSV export.
- **Site look:** change the live palette for everyone.

### Sending the emails
The site stores the list; it does not send mail. Export the CSV and import it into a free sender such as Brevo or Buttondown. The CSV has a `token` column for each person: their unsubscribe link is `https://yourdomain/unsubscribe.html?t=TOKEN`. Put it in your emails, and skip people whose `status` is unsubscribed.

## Free limits (checked December 2026)
- Static pages and files: unlimited and free.
- Backend (Pages Functions): 100,000 requests a day, resets at midnight UTC. Only form, like, comment and admin calls count; page views do not.
- Builds: 500 a month. Each saved change is one build.
- D1 database: 5 million row reads and 100,000 row writes a day, 5 GB. Since 1 Sep 2026 queries fail once the daily limit is hit (data is safe, it resets at midnight UTC). A personal site will not come near this.
- 20,000 files per site, 25 MiB per file: keep videos small or host them on YouTube.

## Good to know
- **Delete the `sample-` posts** before launch, and replace the sample text in `src/index.html` where it says soon / in the works.
- **Never commit** a `wrangler.toml` with a fake database id (it is in `.gitignore`). Production uses the dashboard binding.
- **Keep `ADMIN_TOKEN` and `SALT` secret.** If the token leaks, change it in Cloudflare and redeploy.
- Palette changes from the admin take up to about a minute to show for visitors (short cache).
- There is **no email confirmation** on sign-up, so anyone can type any address. Fine for a start; consider a confirmation step later.
- Likes are one per visitor per post. Comments are rate-limited (3 per 10 minutes) and links are blocked.
- The shop is **UNDER CONSTRUCTION** on purpose. To open it, delete the block between `<!-- CENSOR -->` and the end of the page's last `</div>` in `src/skins.html` (the `<div class="uc">...</div>` part).
- If the sticker prices show "₹ —", fill them in at the `CONFIG` object in the script of `src/skins.html`.

## Run it on your computer (optional)
```
npm install
npm run build          # creates dist/
npx wrangler pages dev dist     # local copy with the backend
```
For the local database copy `wrangler.toml.example` to `wrangler.toml`, run `npx wrangler d1 create ishan-site` for a real id, then `npx wrangler d1 execute ishan-site --local --file=schema.sql`. Put secrets in a `.dev.vars` file (`ADMIN_TOKEN=...`, `SALT=...`).
