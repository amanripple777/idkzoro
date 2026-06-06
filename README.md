# Zoro — Web Developer Portfolio

A professional, animated single-page portfolio site for **Zoro**, a young web developer who builds fast, modern, conversion-focused websites for businesses. Built from scratch with plain HTML, CSS, and JavaScript — no frameworks, no build step.

## Highlights

- **Animated hero** with masked text reveal, typed rotating tagline, and animated stat counters
- **Interactive particle background** (canvas) that reacts to the cursor
- **Custom cursor** with a smooth-follow ring and hover states
- **Scroll-reveal animations** via `IntersectionObserver`, scroll progress bar, and sticky navbar
- **Micro-interactions / VFX**: card spotlight glow, image shine sweeps, parallax glows, marquee
- Sections tailored to win business clients: Hero, About, Services, Selected Work, Process, Toolkit, Testimonials, Pricing, Contact
- Fully **responsive** with a mobile menu, and respects `prefers-reduced-motion`

## Structure

```
index.html        # markup + content
css/styles.css    # all styling, animations, responsive rules
js/main.js        # preloader, cursor, particles, reveals, typed text, form
```

## Run locally

It's a static site — just open `index.html`, or serve the folder:

```bash
# Python
python -m http.server 8000
# then visit http://localhost:8000
```

## Customize

- Update text/content directly in `index.html`.
- Colors and theme live in the `:root` CSS variables at the top of `css/styles.css`.
- The contact form is a front-end demo; wire it to a form backend (e.g. Formspree) or an API to receive real messages.
