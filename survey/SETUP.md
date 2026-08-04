# Guide to Truth Ministry — survey setup

Everything here is free. Total time: about twenty minutes.

---

## What goes where

```
guidetotruth.github.io/          <- your existing repository
├── index.html                   <- NEW main page (replaces the old one)
├── daniel-study/                <- untouched, already there
├── survey/
│   └── index.html               <- NEW survey page
├── img/                         <- NEW, made from your map banner
│   ├── banner-wide.webp/.png    <- hero banner, desktop
│   ├── banner-mobile.webp/.png  <- cropped hero, phones
│   ├── icon-32.png              <- browser tab icon (the compass rose)
│   ├── icon-180.png             <- phone home-screen icon
│   ├── icon-512.png             <- spare, high resolution
│   └── og-image.webp/.png       <- preview card when the link is shared
└── qr/
    ├── survey-qr.svg            <- plain QR code (scales to any size)
    ├── survey-qr.png
    ├── survey-qr-card.svg       <- printable card for the notice board
    └── survey-qr-card.png
```

**About the banner images.** Your original file had a white background, which would
have shown as a white box against the navy page. The white has been cut away so the
torn parchment edge sits directly on the background. The `.webp` files are what
almost every phone and computer will load; the `.png` files are the fallback for
anything old. Both are needed &mdash; keep the pairs together.

The phone version is a crop of the left half &mdash; compass, wordmark and mountains &mdash;
fading out on the right, because the full banner scaled to a phone screen makes the
lettering too small to read. The page switches between them automatically at 640 pixels.

The browser tab icon and the phone home-screen icon are the compass rose lifted out
of your banner, set on navy.

The `apps-script/Code.gs` file does **not** go in the repository. It gets pasted
into Google, as described in Step 1.

---

## Step 1 — Create the sheet and the script

1. Go to <https://sheets.google.com> and create a new blank spreadsheet.
   Name it something like `Guide to Truth — Survey Responses`.
2. In that spreadsheet, click **Extensions → Apps Script**.
3. Delete whatever code is in the editor.
4. Open `apps-script/Code.gs` from this bundle, copy the whole file, and paste it in.
5. Click the save icon.

## Step 2 — Publish the script

1. Click **Deploy → New deployment**.
2. Click the gear icon beside "Select type" and choose **Web app**.
3. Fill in:
   - **Description:** `Survey endpoint`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` ← this must be **Anyone**, not "Anyone with a Google account"
4. Click **Deploy**.
5. Google will ask you to authorise it. It will warn that the app is not verified —
   click **Advanced**, then **Go to (your project name)**, then **Allow**.
   This is normal for a script you wrote yourself.
6. Copy the **Web app URL**. It looks like:
   `https://script.google.com/macros/s/AKfycb.....................    /exec`

**"Who has access: Anyone" only means anyone can *submit*.** Nobody but you can open
the spreadsheet, and the script never returns individual rows — only totals.

## Step 3 — Paste the URL into the survey page

Open `survey/index.html` and find this line near the bottom (around line 400):

```js
const ENDPOINT = "PASTE_YOUR_APPS_SCRIPT_URL_HERE";
```

Replace the placeholder with your Web app URL, keeping the quotation marks:

```js
const ENDPOINT = "https://script.google.com/macros/s/AKfycb.../exec";
```

## Step 4 — Upload to GitHub

```bash
cd ~/path/to/guidetotruth.github.io
cp -r /path/to/this/bundle/index.html .
cp -r /path/to/this/bundle/survey .
cp -r /path/to/this/bundle/qr .
git add .
git commit -m "Add main page and anonymous belief survey"
git push
```

Give GitHub Pages a minute, then check:

- <https://guidetotruth.github.io/> — new main page
- <https://guidetotruth.github.io/survey/> — the survey
- <https://guidetotruth.github.io/daniel-study/> — should still work

## Step 5 — Test it yourself first

1. Open the survey on your phone. Answer all the way through.
2. Check the spreadsheet — a new row should appear with today's date.
3. Take it four more times so you pass the five-response threshold, then
   confirm the group percentages appear on the results screen.
4. **Delete those test rows** from the spreadsheet before you share the QR code,
   or your own answers will skew the real results.

## Step 6 — Print the QR code

`qr/survey-qr-card.svg` is ready to print. It scales to any size without going
blurry — A5 on the notice board, or four to a page as handouts.

The plain `survey-qr.svg` is for dropping into a PowerPoint slide or your brochure.

---

## Changing the questions

All twenty questions live in one block near the bottom of `survey/index.html`,
starting at `const QUESTIONS = [`. Each one looks like this:

```js
{
  id:"q07",                          // never reuse an id — it names the column in the sheet
  topic:"The Sabbath",
  fb:"Fundamental Belief 20",
  type:"mc",                         // "mc" = multiple choice, "ad" = agree/disagree/not sure
  text:"Which comes closest to your view of the Sabbath?",
  options:[ {v:"a", label:"..."}, ... ],
  aligned:"a",                       // the answer matching Scripture + the 28. null = not scored.
  summary:"...",                     // shown on the results screen
  bible:[ "..." ],
  egw:[ "..." ],
  note:"..."                         // optional extra paragraph
}
```

To delete a question, remove its whole block including the trailing comma.
To add one, copy an existing block and give it a new `id`.

**If you change a question after people have started answering**, give it a new
`id`. Otherwise old and new answers land in the same column and the totals mix
two different questions together.

Two questions have `aligned: null` — the human nature of Christ, and the
ordination of women. Neither is settled by the 28 Fundamental Beliefs, so
neither is scored. They show the relevant texts instead, and are there purely to
show you where the congregation stands.

---

## How the anonymity actually works

| Recorded | Not recorded |
|---|---|
| The date (New Zealand time) | Name, email, any login |
| The answers themselves | Time of day |
| | IP address — Apps Script cannot see it |
| | Device, browser, or location |
| | Any cookie or identifier |

Answers are appended as plain rows in a sheet only you can open. There is no
column that could link a row back to a person.

Group percentages stay hidden until at least five people have taken part. You can
change this with `MIN_TO_SHOW` at the top of the script block in `survey/index.html`.

**One caution worth taking seriously.** In a congregation the size of Hawera,
the maths of anonymity is fragile. If only six people answer, and one of them
picked an unusual option, people will guess. Two things follow:

1. Do not add age, gender, years of membership, or any other demographic field.
   Two of those combined can identify a person in a small church even with no name.
2. Let it run for a few weeks before you show anyone the results, and only report
   percentages — never say "one person answered that."

If anyone asks whether their answer can be traced, the honest answer is: not by
the system. Show them this page.

---

## Reading the results

Open the spreadsheet. One row per person, one column per question. To get a quick
picture, select a column and use **Insert → Chart → Pie chart**, or build a
`COUNTIF` summary on a second tab:

```
=COUNTIF(Responses!G:G, "a")
```

Where `G` is the column for that question and `"a"` is the option value.

---

## If something does not work

**Nothing appears in the sheet.** The `ENDPOINT` line still has the placeholder,
or the deployment access is not set to "Anyone". Redeploy with
**Deploy → Manage deployments → edit (pencil) → New version → Deploy**.

**Percentages never appear.** Fewer than five responses so far, or the browser
could not reach the script. Open the survey, press F12, and look at the Console tab
for the error.

**You edited `Code.gs` and nothing changed.** Apps Script serves the last
*deployed* version, not the last saved one. You must deploy a new version.

**The survey still shows the person their own results even if the network fails.**
That is deliberate — they should never be left with a blank screen. In that case
their answer simply does not reach the sheet.

---

## A note on the references

Ellen White citations are given as book and chapter rather than page number,
because page numbers shift between editions. They are quick to verify at
<https://m.egwwritings.org>. Check them against your own editions before you
put this in front of the congregation.

One correction worth making, since it affects how the sources are described: the
*Seventh-day Adventist Bible Commentary* was published between 1953 and 1957.
There is no pre-1945 edition of it. Where an older Adventist source is wanted,
the ones that exist from that period are Uriah Smith's *Daniel and the Revelation*
(1897), the *Review and Herald* archives, and Ellen White's own works.
