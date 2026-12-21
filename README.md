# First Year — Baby Journal (PWA)

Week-by-week baby development journal. Installable, works offline, saves everything per device. Fully shareable: any parent taps the sliders icon in the header and sets their own baby's name, sex, birth date & time, and due date — pronouns, ages, leap forecasts, and WHO growth data (boys/girls) all adapt. Defaults to Hridhav (born June 16, 2026).

## Tabs
- **Today** — leap weather, this week's headline, what's coming up, a dated list of firsts, today's log at a glance, and one-tap help numbers
- **Insights** — import a Baby Tracker CSV export (the zip, read on the phone, nothing uploaded; only the baby whose name matches the profile is imported) and see how things are tracking: milk per day vs. typical ranges, feeds a day, longest night stretch, sleep vs. typical hours, weight gain per week and percentile trend, length/head percentiles, diapers, nursing, temperatures — with 8-week charts. Flags things worth mentioning at a checkup. Re-importing a newer export only adds new entries; imported data can be removed in one tap
- **Log** — one-tap feeds (breast L/R with minutes, bottle ml, solids), diapers (wet/dirty/both) and a sleep timer; log past events by time; today's totals, "last feed … ago", and a 7-day summary for checkups
- **Journal** — 52 weeks of point-form notes: body, senses, mind, feelings, tips; vision simulator + focus distance; 24h sleep map; feeding amounts; diaper norms; growth marker; milestone checklist (dated when ticked); red flags; notes for the week
- **Leaps** — mental-leaps framework: 52-week storm/sunshine forecast, current status, 7 expandable leap cards (counts from due date)
- **Regressions** — sleep-regression forecast (4-month, 6-month, 8–10-month, 12-month, 18-month) with growth-spurt markers, and cards covering what is happening, signs, what helps, and when to call the doctor
- **Growth** — enter weight / length / head at checkups; plotted on WHO 3rd–97th percentile bands (weight, length and head circumference) with an estimated percentile
- **Health** — Ontario immunization schedule and Rourke well-baby visits with due dates, done-dates, and a "questions for the doctor" notepad
- **Guides** — practical reference, tuned to baby's age:
  - *Solids & allergens*: readiness signs, texture stages, a tracker for the 9 common allergens, foods tried, and what to avoid
  - *Safety*: babyproofing checklists by age (current stage highlighted)
  - *Sick baby*: fever rules for baby's age, taking a temperature, medicine cautions, when to call 911 vs. the doctor/Health811
  - *Choking & CPR*: infant choking steps, gagging vs. choking
  - *Teething*: eruption chart with a "now" marker, soothing and tooth care
  - *Contacts*: tap-to-call 911, Health811, Ontario Poison Centre, plus your own doctor's number and health notes

## Backup & moving phones
Header → sliders icon → **Export** copies a backup to the clipboard, or **Save file** downloads it as a `.json` file. On the other phone, paste the text (or **Open file**) and tap **Restore from text**. Data is per device (no server, no account).

## Deploy to GitHub Pages
1. Upload all files in this folder to the repository root
2. Settings → Pages → Deploy from a branch → main / root
3. Open `https://<username>.github.io/<repo>/` and Add to Home Screen

## Colour themes
Header → sliders icon → **Colour theme**: Night sky, Aurora, Sunrise, Ocean or Meadow. The choice is saved with the baby's profile (and included in backups).

## Editing & building
The app source lives in `src/`:
- `src/app.js` — the app itself (readable, edit this)
- `src/care.js` — the Log and Guides tabs and the Today help cards
- `src/insights.js` — Baby Tracker import and the Insights tab
- `src/vendor.js` — prebuilt React runtime (don't edit)
- `src/shell.html` — the page around the script

After editing, run `python3 build.py` to regenerate `index.html`, then bump the cache name in `sw.js` (e.g. `firstyear-v12` → `firstyear-v13`). The page is fetched network-first, so installed phones pick up the new version the next time they open the app online.

## Sources
CDC "Learn the Signs. Act Early." (2022) · Canadian Paediatric Society (Caring for Kids) · Health Canada · Canadian Red Cross · Parachute Canada · AAP HealthyChildren.org · WHO Child Growth Standards · NHS Start for Life · Zero to Three · Ontario immunization schedule · Rourke Baby Record. General information, not medical advice.
