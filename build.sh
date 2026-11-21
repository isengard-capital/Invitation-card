#!/usr/bin/env sh
# Render runs this before publishing the ./public folder.
# It points the link-preview image (shown when the link is pasted into WhatsApp,
# iMessage, etc.) at the site's full address, which link previews require.
# On a custom domain, set SITE_URL in Render's Environment tab, e.g. https://siddesh-weds-sandhya.com
URL="${SITE_URL:-$RENDER_EXTERNAL_URL}"
if [ -n "$URL" ]; then
  sed -i "s|content=\"og-image.jpg\"|content=\"${URL%/}/og-image.jpg\"|" public/index.html
  echo "Link preview image set to ${URL%/}/og-image.jpg"
fi
