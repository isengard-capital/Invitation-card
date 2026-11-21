# Siddesh & Sandhya · Wedding Invitation

A one-page invitation website. Guests see a sealed sage-green card, tap the seal, and the card swings open. Inside are the couple and their families, a live countdown to the muhurtham (25 Feb 2027, 11:35 a.m. IST), all four celebrations, the venue with a map link, and Save the Date / Share buttons.

The site is plain HTML, CSS and JavaScript with no build tools, so any static host can serve it.

```
render.yaml      Render blueprint (static site)
build.sh         fixes the link-preview image address during the Render build
public/          the website itself; this is the folder that gets published
  index.html     ALL the wording guests read lives here
  og-image.jpg   picture shown when the link is pasted into WhatsApp
  assets/        styles, script, artwork, fonts, the printed card PDF
```

## Put it online with Render

1. Create a new GitHub repository and upload everything in this folder: `render.yaml`, `build.sh`, `README.md` and the `public` folder.
2. In the Render dashboard, choose **New → Blueprint**, connect that repository, and click **Apply**. Render reads `render.yaml` and creates the static site.
3. After a minute or two you get an address like `https://siddesh-sandhya-wedding.onrender.com`. That is the link to send.

If you'd rather not use a Blueprint, choose **New → Static Site**, pick the repository, then set **Build Command** to `sh build.sh` and **Publish Directory** to `public`.

Any edit you push to GitHub redeploys automatically.

Other hosts (Netlify, Vercel, GitHub Pages and so on) work too: publish the `public` folder. On those, open `public/index.html` and change `content="og-image.jpg"` to your full address, e.g. `content="https://your-site.com/og-image.jpg"`. Without it, WhatsApp shows the link with no picture.

## Changing details

Everything below is in `public/index.html` unless noted.

- **Adding a time or venue to Devkarya & Mehendi, Engagement, or the Pooja & Reception.** Each celebration is an `<li class="ev">`. Right after its date, add a line like `<span class="ev-place">6:30 p.m. · Hall name</span>` (copy the Wedding card's line). Also add `data-time="18:30"` (24-hour, IST) and `data-venue="Hall name, area, city"` to the `<li>` so calendar files carry it too.
- **Muhurtham / countdown.** `data-target="2027-02-25T11:35:00+05:30"` on the countdown, plus the visible date and time text.
- **Music.** Put an mp3 in `public/assets/` and set `const MUSIC = 'assets/music.mp3';` at the top of `public/assets/app.js`. It fades in when the card opens, and a small button appears to pause it.
- **Printed card button.** It appears only when `public/assets/invitation-card.pdf` exists. Delete that file to hide the button.

## Personal links for each guest

Add `?to=` and a name to the address, and the cover greets that guest by name:

`https://your-site.onrender.com/?to=Ravi%20Mama%20%26%20Family`

To make these without typing codes, open `https://your-site.onrender.com/#make-links`, type a name, and copy the link or send it straight to WhatsApp.

## Good to know

- All dates and times are Indian Standard Time, so guests abroad see the correct countdown.
- After a celebration's day passes it fades. In the last ten days the next one gets an "Up next" tag, and "Today" on the day. Once the muhurtham passes, the countdown changes to a thank-you message.
- Visitors who have reduced motion turned on in their phone settings get a simple fade instead of the swinging card and falling petals.
- Fonts (Great Vibes, Cormorant Garamond, Tiro Devanagari) are self-hosted under the SIL Open Font License.
