# JR Wood Space website

Static website: HTML, CSS and vanilla JavaScript. No build step, npm, API keys or backend.

## Run locally
Open `index.html` in a browser. Everything works from the file system (fonts need an internet connection, with serif and sans fallbacks otherwise).

## Structure
- `index.html`, `designs.html`, `materials.html`, `gallery.html`, `order.html`, `about.html`, `contact.html`, `privacy.html`
- `css/style.css` styles and responsive rules
- `js/products.js` dataset: 60 designs, 20 categories, 10 styles, 12 materials, 18 gallery items
- `js/script.js` navigation, filters, modal, gallery, forms, wishlist
- `assets/images/` illustrated design concepts (SVG); `assets/logo/` monogram and favicon

## Replace the images
The images are generated illustrations, not photographs. To use real photos, drop files into `assets/images/` and update the `img` paths in `js/products.js`. Keep the "design inspiration" wording unless the photos are verified completed projects.

## Deploy (keep private until approved)
- Netlify / Cloudflare Pages: drag the folder in, no build command, publish directory is the root.
- Vercel: import the folder, framework "Other", no build command.
- GitHub Pages: push to a repository, then enable Pages on the branch root.
Use a private repository or a preview/draft deployment until you approve going public.

## Data handling
Forms never send data. Drafts use localStorage (`jr_order_draft`, `jr_contact_draft`, `jr_wishlist`); the optional reference image uses IndexedDB. WhatsApp and call buttons are user-initiated.

## To add later
Verified Instagram and Facebook URLs, a street address and email (contact page and footer), real project photos.
