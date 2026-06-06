(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(max-width: 800px)").matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Navbar scroll + burger ---------- */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("navBurger");
  const navLinks = document.getElementById("navLinks");
  const progress = document.getElementById("progress");

  function onScroll() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("is-scrolled", y > 50);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (burger && navLinks) {
    burger.addEventListener("click", () => {
      navLinks.classList.toggle("is-open");
      burger.classList.toggle("is-open");
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        burger.classList.remove("is-open");
      })
    );
  }

  /* ---------- Hero entrance ---------- */
  const hero = document.querySelector(".hero");
  function heroIn() { if (hero) hero.classList.add("is-in"); }
  if (reduceMotion) heroIn();
  else window.addEventListener("load", () => setTimeout(heroIn, 200));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".case, .svc, .quote, .proc, .about__aside, .about__text");
  revealEls.forEach((el) => el.classList.add("reveal"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } }),
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseInt(el.dataset.count, 10);
        const start = performance.now();
        const dur = 1200;
        (function step(now) {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target);
          if (p < 1) requestAnimationFrame(step); else el.textContent = target;
        })(start);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Typed text ---------- */
  const typedEl = document.getElementById("typed");
  const phrases = ["handcrafted code.", "obsessive detail.", "real results.", "zero bloat."];
  let pIdx = 0, cIdx = 0, deleting = false, started = false;
  function startTyped() {
    if (!typedEl || started) return;
    started = true;
    if (reduceMotion) { typedEl.textContent = phrases[0]; return; }
    (function loop() {
      const word = phrases[pIdx];
      typedEl.textContent = word.slice(0, cIdx);
      if (!deleting) {
        if (cIdx < word.length) { cIdx++; setTimeout(loop, 70); }
        else { deleting = true; setTimeout(loop, 1800); }
      } else {
        if (cIdx > 0) { cIdx--; setTimeout(loop, 35); }
        else { deleting = false; pIdx = (pIdx + 1) % phrases.length; setTimeout(loop, 300); }
      }
    })();
  }
  window.addEventListener("load", () => setTimeout(startTyped, 600));

  /* ---------- Custom cursor ---------- */
  const cursor = document.getElementById("cursor");
  if (cursor && !isTouch) {
    let cx = -100, cy = -100;
    window.addEventListener("mousemove", (e) => {
      cx = e.clientX; cy = e.clientY;
      cursor.style.left = cx + "px";
      cursor.style.top = cy + "px";
    });
    document.querySelectorAll("a, button, .btn, .case, .svc").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ---------- Hero canvas (abstract blob) ---------- */
  const heroCanvas = document.getElementById("heroCanvas");
  if (heroCanvas && !reduceMotion) {
    const ctx = heroCanvas.getContext("2d");
    let w, h, t = 0;
    function resize() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      w = heroCanvas.width = rect.width * window.devicePixelRatio;
      h = heroCanvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resize();
    window.addEventListener("resize", resize);

    function draw() {
      t += 0.008;
      const rw = heroCanvas.parentElement.clientWidth;
      const rh = heroCanvas.parentElement.clientHeight;
      ctx.clearRect(0, 0, rw, rh);
      const cx = rw / 2, cy = rh / 2;
      const points = 8;
      const baseR = Math.min(rw, rh) * 0.36;
      ctx.beginPath();
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const wobble = Math.sin(angle * 3 + t * 2) * 18 + Math.cos(angle * 2 - t) * 12;
        const r = baseR + wobble;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else {
          const prev = ((i - 1) / points) * Math.PI * 2;
          const pw = Math.sin(prev * 3 + t * 2) * 18 + Math.cos(prev * 2 - t) * 12;
          const pr = baseR + pw;
          const cpx = cx + Math.cos((prev + angle) / 2) * (pr + r) / 1.8;
          const cpy = cy + Math.sin((prev + angle) / 2) * (pr + r) / 1.8;
          ctx.quadraticCurveTo(cpx, cpy, x, y);
        }
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR + 30);
      grad.addColorStop(0, "rgba(198,241,53,0.15)");
      grad.addColorStop(0.6, "rgba(198,241,53,0.06)");
      grad.addColorStop(1, "rgba(198,241,53,0)");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(198,241,53,0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        status.textContent = "fill in all fields with a valid email.";
        status.className = "contact__status is-err";
        return;
      }
      status.textContent = "sending...";
      status.className = "contact__status";
      setTimeout(() => {
        status.textContent = "sent! i'll reply within 24 hours.";
        status.className = "contact__status is-ok";
        form.reset();
      }, 800);
    });
  }
})();
