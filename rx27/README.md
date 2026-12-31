# Rx27: the pharmacy student's New Year drop

IPSF-PANS LASU presents, NeuroDev Labs powers. Lives at <https://www.neurodevlabs.cloud/rx27/>.

| Path | What it is |
| --- | --- |
| `site/rx27/` | The app. Plain HTML, CSS and JS modules, no build step. |
| `site/rx27/js/data.js`, `kitdata.js` | All the words, tips, dates and options. Edit these to change content. |
| `site/rx27/js/cards.js` | Card engine (canvas). Every card, both fliers and the link preview use it. |
| `functions/rx27-wall.mjs` | Goal wall and poll: a Netlify Function storing data in Netlify Blobs. |
| `flyers/` | Finished fliers and the script that draws them. |

```
npm install
npm run dev      # http://localhost:8027/rx27/ with a working local wall
npm test
```

**After editing the app**, bump `V` in `site/rx27/sw.js` so saved offline copies refresh.

**Taking a goal down.** Three reports hide a goal automatically. To remove one yourself, set `RX27_ADMIN_KEY` in Netlify's environment variables, then:

```
curl -X DELETE -H "x-admin-key: $RX27_ADMIN_KEY" "https://www.neurodevlabs.cloud/api/rx27/wall?id=GOAL_ID"
```

**Deploying.** The live site is the `claude/jolly-brahmagupta-i7m23z` branch: Netlify publishes every push to it. Copy `site/rx27/` to `rx27/` there, and `functions/rx27-wall.mjs` to `netlify/functions/` (keep its import from `../vendor/netlify-blobs.mjs`).

## Sources

- LASU 2026/2027 calendar, approved by Senate: [Myschool](https://myschool.ng/news/lasu-releases-approved-academic-calendar-2026-2027), [MySchoolGist](https://myschoolgist.com/news/lasu-academic-calendar/). First semester exams are shown as a rumoured 15 Feb start, because no date is confirmed; update `CAL` in `site/rx27/js/kitdata.js` once it is.
- Stress, 740 UNN pharmacy students: [Pharmacy Education 24(1) 598](https://doi.org/10.46542/pe.2024.241.598607)
- Resits, distinctions and hard courses, 219 OAU students: [Pharmacy Education 24(1) 238](https://doi.org/10.46542/pe.2024.241.238247)
- Pharmacology "bulky" and memorised, Madonna University: [Pharmacy Education 26(1) 171](https://doi.org/10.46542/pe.2026.261.171182)
- Long days, two labs a day, slides word for word: [The Reality of Pharmacy School, Ibadan](https://uimsapress.org/the-reality-of-pharmacy-school-ibadan/)
- Helpline numbers: [Mentally Aware Nigeria Initiative](https://www.mentallyaware.org)
