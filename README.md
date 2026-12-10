# Sanjeev Pandey — Portfolio Website

## 1. What this is

This is a single-page static portfolio website for Sanjeev Pandey, a Backend and Full Stack Developer and B.Tech CSE student at Quantum University, Roorkee. It is built with HTML5, CSS3, Bootstrap 5.3 (grid utilities only), and vanilla JavaScript in a dark palette.

## 2. Folder structure

```text
PORTFOLIO/
├── assets/
│   ├── certs/
│   │   ├── anonic-offer.jpg
│   │   ├── anonic.jpg
│   │   ├── digital-in-app-offer.jpg
│   │   ├── digital-in-app.jpg
│   │   └── digrows.jpg
│   ├── projects/
│   │   ├── ai-stock-predictor.png
│   │   ├── sazon-category.jpg
│   │   ├── sazon-home.jpg
│   │   ├── sazon-login.png
│   │   ├── sazon-product.jpg
│   │   ├── sms-admin.jpg
│   │   ├── sms-login.jpg
│   │   ├── sms-student.jpg
│   │   └── sms-teacher.jpg
│   ├── resume.pdf
│   └── sanjeev.jpg
├── css/
│   └── style.css
├── js/
│   └── script.js
├── 404.html
├── CONTENT.md
├── index.html
├── PROJECT_RULES.md
├── README.md
├── robots.txt
├── sitemap.xml
└── vercel.json
```

## 3. How to run locally

- **Open directly:** Double-click `index.html` in File Explorer to open it in your browser.
- **VS Code Live Server:** Open the `PORTFOLIO` folder in VS Code, install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

## 4. How to change things

- **Profile photo:** Save your portrait photo at `assets/sanjeev.jpg` (`1024 x 1024` pixels works best).
- **Resume PDF:** Save your resume file at `assets/resume.pdf`.
- **Certificate images:** Save your internship certificates with these exact filenames:
  - `assets/certs/digital-in-app.jpg`
  - `assets/certs/digital-in-app-offer.jpg`
  - `assets/certs/digrows.jpg`
  - `assets/certs/anonic.jpg`
  - `assets/certs/anonic-offer.jpg`
- **Project screenshots:** Save your project screenshots with these exact filenames:
  - `assets/projects/sms-login.jpg`, `assets/projects/sms-student.jpg`, `assets/projects/sms-teacher.jpg`, `assets/projects/sms-admin.jpg`
  - `assets/projects/ai-stock-predictor.png`
  - `assets/projects/sazon-home.jpg`, `assets/projects/sazon-category.jpg`, `assets/projects/sazon-login.png`, `assets/projects/sazon-product.jpg`
- **LinkedIn link:** Open `index.html` and search for `LINKEDIN_URL_HERE`. Replace it in both the hero social button and the Contact section (where you should also update the visible link text to `linkedin.com/in/your-handle`), remove the `<!-- TODO -->` comments next to those links, and add your LinkedIn URL to the `sameAs` list in the `<script type="application/ld+json">` block inside `<head>`.
- **Text content:** Update `CONTENT.md` first so your notes stay in sync, then edit the matching text inside `index.html`.
- **Colours:** Open `css/style.css` and edit the CSS variables inside `:root` at the very top of the file.

## 5. Deploy on Vercel

### Option A: Deploy from GitHub

1. Push this folder to a GitHub repository.
2. Log in to Vercel and click **Add New... -> Project**.
3. Import your GitHub repository.
4. Set **Framework Preset** to **Other**.
5. Leave the **Build Command** and **Output Directory** empty, then click **Deploy**.

### Option B: Drag and drop

1. Log in to Vercel and open your dashboard.
2. Drag the `PORTFOLIO` folder onto the Vercel import area to deploy it directly as a static site.

### Adding a custom domain and what to update afterwards

1. In your Vercel project, go to **Settings -> Domains** and add your domain (or use the `.vercel.app` URL Vercel gives you).
2. Once you have your final live `https://...` address:
   - In `index.html` `<head>`, add `<link rel="canonical" href="https://your-site-url/">` and `<meta property="og:url" content="https://your-site-url/">`, and update `og:image` to `https://your-site-url/assets/sanjeev.jpg` (removing the TODO comment).
   - Create `sitemap.xml` in the root folder pointing to `https://your-site-url/`.

## 6. Final checklist before sharing the link

- [ ] All images exist in `assets/` (`sanjeev.jpg`, certificate/offer-letter `.jpg` files, project screenshots) and load without broken icons.
- [ ] `assets/resume.pdf` exists and downloads cleanly from both Hero and Contact.
- [ ] `LINKEDIN_URL_HERE` is replaced with your real LinkedIn URL in Hero, Contact, and JSON-LD.
- [ ] The AI-Based Stock Predictor GitHub link (`gemini-portfolio-advisor`) is confirmed or updated.
- [ ] Canonical URL, `og:url`, `og:image`, and `sitemap.xml` are updated with your live site URL.
- [ ] Tested on mobile and desktop with zero browser console errors.
