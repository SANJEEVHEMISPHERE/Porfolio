# Project rules

## Tech
- Only HTML5, CSS3, Bootstrap 5.3 (CDN, grid utilities ONLY; no .btn/.card/.navbar/.nav-link classes) and vanilla JavaScript.
- No React, jQuery, Tailwind, npm packages, build tools or frameworks.
- Files: index.html, css/style.css, js/script.js. No large inline CSS/JS in index.html except a tiny theme-init script in <head>.
- Must work by opening index.html directly and deploy as a static site on Vercel.
- Images only from the local /assets folder. Never use remote, stock or placeholder images. Icons are inline SVG only. No emoji anywhere on the page.

## Content honesty
- Use only the facts in CONTENT.md. Never invent numbers, user counts, awards, testimonials, company claims or technologies.
- Placeholder values (for example LINKEDIN_URL_HERE) must stay exactly as written with an HTML comment <!-- TODO: replace -->. Never invent a URL.
- No lorem ipsum. Banned words: passionate, cutting-edge, seamlessly, leverage, robust, innovative, dynamic, results-driven, synergy, world-class.
- Write "MySQL", never "MySQLs".

## Design direction: quiet premium, engineered
- Palette dark (default): bg #0A2A2F, raised #0F363C, text #F2EEE4, muted #A9BDBB, accent amber #E9A23B, accent-ink #1A1304, sea #6FB7A8, line rgba(242,238,228,0.14).
- Palette light: bg #F4F0E6, raised #FFFFFF, text #0A2A2F, muted #4B6568, accent #B8741A, accent-ink #FFFFFF, sea #2F7F70, line rgba(10,42,47,0.16).
- All colors come from CSS variables. No hardcoded colors elsewhere.
- Fonts: Fraunces for headings, Manrope for body and UI, JetBrains Mono only inside code-style elements. Fluid sizes with clamp(). Left-aligned text. Body line length max 62ch.
- Bold only in the hero. Everything else is calm, spacious and disciplined.
- FORBIDDEN: purple/blue neon, glow shadows, gradient text, glassmorphism everywhere, typing effect, particles, floating blobs, all-caps tracked-out labels, 01/02/03 numbering on non-sequential content, middle-dot separated strings, arrows (->) in button text, identical rounded cards with identical grey shadows, fade-slide-up on every element, hover-lift on every card, coloring a single word in a headline.
- Motion: only the one hero load sequence, plus small hover/focus feedback and user-triggered interactions. Everything respects prefers-reduced-motion.

## Quality rules (common AI mistakes to avoid)
1. No horizontal scroll at 320px or wider.
2. Use min-height: 100svh with a 100vh fallback, never plain 100vh.
3. html { scroll-padding-top: 88px; scroll-behavior: smooth } (smooth disabled for reduced motion).
4. Every nav href matches an existing section id exactly. No duplicate ids.
5. Every <img> has width, height, meaningful alt, decoding="async". Hero image uses fetchpriority="high". Below-the-fold images use loading="lazy". Use object-fit: cover and never distort.
6. Theme set before paint through an inline head script with localStorage in try/catch.
7. Use a z-index scale in CSS variables. No random z-index values.
8. Visible :focus-visible styles, skip link, semantic landmarks, aria-labels on icon-only buttons, aria-expanded on toggles, color contrast WCAG AA in both themes.
9. External links: target="_blank" rel="noopener noreferrer".
10. Keep selector specificity low and consistent. Use custom class names. No !important.
11. Console must have zero errors or warnings. No leftover console.log, commented-out dead code or unused CSS.
12. Never rewrite or restyle sections from earlier steps unless I ask. Only touch what the current step asks for.
13. After every step, run the self-check and reply with a short pass/fail list. If something fails, fix it first.
