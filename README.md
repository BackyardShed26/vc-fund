# VC fund track records from public filings

A static site: one page (`public/index.html`) that reads three JSON files and draws the dashboard with D3. No build step, no server code.

```
public/
  index.html        the dashboard page
  dash-runtime.js   loads the data, keeps the manager/fund choice in the URL, redraws on change
  theme.css         colours, fonts and spacing (light and dark mode)
  data/
    funds.json      one row per fund: multiples, coverage, median cheque, focus sectors
    holdings.json   one row per holding: cost, value, status, first invested, description
    gps.json        one row per manager: legal entity, structure, as-of date, holdings note
vercel.json         serves public/ as the site
```

## Deploy

**Option A – GitHub (recommended, redeploys on every push)**
1. Create a new GitHub repository and upload the contents of this folder (keep the folder structure).
2. In Vercel, choose **Add New → Project**, import the repository, leave the framework preset as **Other**, and click **Deploy**. `vercel.json` already tells Vercel to serve the `public` folder.

**Option B – Vercel CLI**
```
npm i -g vercel
cd <this folder>
vercel          # first time: links a project and makes a preview URL
vercel --prod   # publishes to the production URL
```

## Preview locally
```
cd public
python3 -m http.server 8000
```
Then open http://localhost:8000. (Opening `index.html` directly from disk won't work: browsers block loading the JSON files that way.)

## Updating the numbers
Replace the three files in `public/data/` with new exports, then push (Option A) or run `vercel --prod` (Option B). The page needs no changes as long as the field names stay the same.

Sharing links keep the selection, e.g. `/?gp=Parkwalk&fund=All%20funds`.

## Notes
- D3 is loaded from cdnjs (`d3@7.9.0`). To remove the external dependency, download `d3.min.js` into `public/` and change the script tag.
- Companies House data is Crown copyright, reused under the Open Government Licence v3.0; the footer says so.


## Pages

- `/` — fund dashboard (now with Recent investments and Senior leadership panels).
- `/find` — Find a fund: search by sector and median cheque size. Data: `public/data/recent.json`, `public/data/leaders.json`; sector tags are the `sectors` field in `funds.json`.
