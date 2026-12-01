# Siddesh & Sandhya · Wedding Invitation

A one-page invitation website. Guests see a sealed sage-green card held by an ivory band. They tap the seal and the card opens. Inside are:
- the couple and their families
- a live countdown to the muhurtham (25 Feb 2027, 11:35 a.m. IST)
- all six celebrations, grouped by city (Belgaum, Mangaluru, Belgaum). Each one opens to show its time, venue and a Google Maps link.

It is plain HTML, CSS and JavaScript with no build tools, so any static host can serve it.

```
render.yaml      Render settings (static site)
build.sh         fixes the WhatsApp preview-image address during the Render build
public/          the website itself; this folder gets published
  index.html     ALL the wording guests read lives here
  og-image.jpg   picture shown when the link is pasted into WhatsApp
  assets/        styles, script, artwork, fonts
```

## Put it online with Render

1. Upload `render.yaml`, `build.sh`, `README.md` and the `public` folder to a GitHub repository. They must be at the top level, not inside another folder.
2. In Render: **New → Static Site**, pick the repository, and enter:
   - **Root Directory:** leave empty
   - **Build Command:** `sh build.sh`
   - **Publish Directory:** `public`
3. Click **Create Static Site**. The name you choose becomes the link, e.g. `siddesh-weds-sandhya.onrender.com`.

Every change you commit to GitHub redeploys the site automatically, and the link stays the same.

## Updating an existing site

Upload the new `public` folder to the repository (**Add file → Upload files**, drag the folder in). Files with the same name are replaced. Then commit.

## Changing details (all in `public/index.html`)

- **A celebration's time.** Search for the celebration's name, e.g. `Mehendi`. In its block:
  - replace `<span class="tba">Time to be announced</span>` with the time, e.g. `6:30 p.m.`
  - add the same time to the `<li ...>` line as `data-time="18:30"` (24-hour, IST), so it appears in calendar files
- **A celebration's venue.** In the same block, change the text after `<dt>Where</dt>`, the small grey line under the name (`ev-sub`), and `data-venue="..."`. To add a map button, copy the `<a class="map" ...>` line from the Wedding block and change the place in its link.
- **Muhurtham / countdown.** `data-target="2027-02-25T11:35:00+05:30"` on the countdown, plus the visible date and time text.

## Couple photo

Save a photo as `public/assets/couple.jpg` (portrait works best, around 800 × 1000 pixels) and upload it. It appears automatically at the top of the card in an arched frame. Nothing else needs changing.

## Music

Put an mp3 in `public/assets/` and set `const MUSIC = 'assets/music.mp3';` at the top of `public/assets/app.js`. It fades in when the card opens, and a small button appears to pause it.

## Personal links for each guest

Add `?to=` and a name to the address, and the cover greets that guest by name:

`https://your-site.onrender.com/?to=Ravi%20Mama%20%26%20Family`

To make these without typing codes, open `https://your-site.onrender.com/#make-links`, type a name, and copy the link or send it straight to WhatsApp.

## Good to know

- All dates and times are Indian Standard Time, so guests abroad see the correct countdown.
- In the last ten days, the next celebrations get an "Up next" tag, and "Today" on the day. Past ones fade. After the muhurtham, the countdown becomes a thank-you message.
- Visitors who have reduced motion turned on in their phone settings get a simple fade instead of the opening animation and petals.
- Fonts (Cormorant Garamond, Great Vibes, Tiro Devanagari) are self-hosted under the SIL Open Font License.
