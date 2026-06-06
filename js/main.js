/* ============================================================
   ZORO — Portfolio interactions
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(max-width: 820px)").matches;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById("preloader");
  const preloaderBar = document.getElementById("preloaderBar");
  const preloaderPct = document.getElementById("preloaderPct");
  const hero = document.getElementById("home");

  function finishLoad() {
    let pct = 0;
    const tick = setInterval(() => {
      pct += Math.random() * 18 + 6;
      if (pct >= 100) { pct = 100; clearInterval(tick); }
      if (preloaderBar) preloaderBar.style.width = pct + "%";
      if (preloaderPct) preloaderPct.textContent = Math.floor(pct) + "%";
      if (pct === 100) {
        setTimeout(() => {
          preloader && preloader.classList.add("is-done");
          hero && hero.classList.add("is-in");
          startTyped();
        }, 250);
      }
    }, 130);
  }
  if (reduceMotion) {
    preloader && preloader.classList.add("is-done");
    hero && hero.classList.add("is-in");
  }
  window.addEventListener("load", () => { if (!reduceMotion) finishLoad(); else startTyped(); });

  /* ---------- Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Navbar scroll + burger ---------- */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("navBurger");
  const navLinks = document.getElementById("navLinks");
  const progress = document.getElementById("scrollProgress");

  function onScroll() {
    const y = window.scrollY;
    nav && nav.classList.toggle("is-scrolled", y > 40);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (burger && navLinks) {
    burger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        burger.classList.remove("is-open");
      })
    );
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e, i) => {
          if (e.isIntersecting) {
            const delay = e.target.dataset.delay || (i % 4) * 70;
            setTimeout(() => e.target.classList.add("is-visible"), delay);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const cObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const dur = 1500;
      const start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(eased * target);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
      cObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach((c) => cObserver.observe(c));

  /* ---------- Typed effect ---------- */
  const typedEl = document.getElementById("typed");
  const phrases = [
    "smooth animations.",
    "lightning speed.",
    "clean, modern design.",
    "real conversions.",
    "pixel-perfect detail.",
  ];
  let started = false;
  function startTyped() {
    if (!typedEl || started) return;
    started = true;
    if (reduceMotion) { typedEl.textContent = phrases[0]; return; }
    let pi = 0, ci = 0, deleting = false;
    function loop() {
      const word = phrases[pi];
      typedEl.textContent = word.slice(0, ci);
      if (!deleting) {
        if (ci < word.length) { ci++; setTimeout(loop, 65); }
        else { deleting = true; setTimeout(loop, 1600); }
      } else {
        if (ci > 0) { ci--; setTimeout(loop, 32); }
        else { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(loop, 250); }
      }
    }
    loop();
  }

  /* ---------- Custom cursor ---------- */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (dot && ring && !isTouch) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });
    function ringLoop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(ringLoop);
    }
    ringLoop();
    document.querySelectorAll('[data-cursor="hover"]').forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });
  }

  /* ---------- Service card spotlight ---------- */
  document.querySelectorAll(".service").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- Particle background ---------- */
  const canvas = document.getElementById("bgCanvas");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, particles, mouse = { x: -999, y: -999 };
    const COLORS = ["#7c5cff", "#16e0c9", "#5cc8ff"];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(90, Math.floor((w * h) / 16000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.8 + 0.6,
        c: COLORS[(Math.random() * COLORS.length) | 0],
      }));
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("mouseleave", () => { mouse.x = -999; mouse.y = -999; });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        const dxm = p.x - mouse.x, dym = p.y - mouse.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < 140) {
          const f = (140 - dm) / 140;
          p.x += (dxm / dm) * f * 1.2;
          p.y += (dym / dm) * f * 1.2;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.7;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = Math.hypot(dx, dy);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = p.c;
            ctx.globalAlpha = (1 - d / 120) * 0.12;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- Hero parallax ---------- */
  if (!isTouch && !reduceMotion) {
    const g1 = document.querySelector(".glow-1");
    const g2 = document.querySelector(".glow-2");
    window.addEventListener("mousemove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (g1) g1.style.transform = `translate(${x * 30}px, ${y * 30}px)`;
      if (g2) g2.style.transform = `translate(${x * -40}px, ${y * -40}px)`;
    });
  }

  /* ---------- Contact form (demo handler) ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !emailOk || !message) {
        status.textContent = "Please fill in all fields with a valid email.";
        status.className = "contact__status is-err";
        return;
      }
      status.textContent = "Sending…";
      status.className = "contact__status";
      setTimeout(() => {
        status.textContent = `Thanks, ${name}! Your message is on its way — I'll reply within 24 hours.`;
        status.className = "contact__status is-ok";
        form.reset();
      }, 900);
    });
  }
})();
