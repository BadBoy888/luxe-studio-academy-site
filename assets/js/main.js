/* LUXE STUDIO & ACADEMY — interaction + motion */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- preloader ---------- */
  window.addEventListener("load", function () {
    const pre = $(".preloader");
    const finish = () => {
      if (pre) pre.classList.add("is-done");
      document.body.classList.add("is-ready");
      setTimeout(() => pre && pre.remove(), 1000);
    };
    setTimeout(finish, reduce ? 150 : 1500);
  });
  // safety: if load already fired or is slow
  setTimeout(() => {
    const pre = $(".preloader");
    if (pre && !pre.classList.contains("is-done")) {
      pre.classList.add("is-done");
      document.body.classList.add("is-ready");
    }
  }, 3200);

  /* ---------- nav ---------- */
  const nav = $(".nav");
  const onScroll = () => nav && nav.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const burger = $(".burger");
  const menu = $(".mobile-menu");
  const closeMenu = () => {
    burger && burger.classList.remove("open");
    menu && menu.classList.remove("open");
    document.body.classList.remove("is-locked");
  };
  burger &&
    burger.addEventListener("click", () => {
      const open = burger.classList.toggle("open");
      menu && menu.classList.toggle("open", open);
      document.body.classList.toggle("is-locked", open);
    });
  $$(".mobile-menu a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* ---------- reveal on scroll ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("in");
              io.unobserve(en.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
      )
    : null;
  $$("[data-reveal], .reveal-mask").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  /* ---------- counters ---------- */
  const counters = $$("[data-count]");
  const countIO = counters.length && "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const el = en.target;
            const target = parseFloat(el.dataset.count);
            const dec = (el.dataset.dec | 0);
            const dur = 1600;
            const t0 = performance.now();
            const step = (t) => {
              const p = Math.min((t - t0) / dur, 1);
              const ease = 1 - Math.pow(1 - p, 3);
              el.textContent = (target * ease).toFixed(dec);
              if (p < 1) requestAnimationFrame(step);
              else el.textContent = target.toFixed(dec);
            };
            requestAnimationFrame(step);
            countIO.unobserve(el);
          });
        },
        { threshold: 0.6 }
      )
    : null;
  counters.forEach((c) => (countIO ? countIO.observe(c) : (c.textContent = c.dataset.count)));

  /* ---------- parallax ---------- */
  const paras = $$("[data-parallax]");
  if (paras.length && !reduce) {
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      paras.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const speed = parseFloat(el.dataset.parallax) || 0.12;
        const off = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = `translate3d(0,${off.toFixed(1)}px,0) scale(1.12)`;
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ---------- cursor: makeup brush ---------- */
  const cursor = $(".cursor");
  if (cursor && matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce) {
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      cursor.style.opacity = "1";
    }, { passive: true });
    document.addEventListener("mouseleave", () => { cursor.style.opacity = "0"; });
    const loop = () => {
      cx += (mx - cx) * 0.34; cy += (my - cy) * 0.34;
      /* -19% puts the brush tip on the pointer */
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-19%,-19%)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$("a,button,.craft-cell,.gallery figure").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("grow"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("grow"));
    });
  }

  /* ---------- hero gold dust ---------- */
  const canvas = $("#dust");
  if (canvas && !reduce) {
    const ctx = canvas.getContext("2d");
    let w, h, parts;
    const size = () => {
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
    };
    const make = () => {
      parts = Array.from({ length: 46 }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: (Math.random() * 1.6 + 0.4) * devicePixelRatio,
        vy: (Math.random() * 0.35 + 0.08) * devicePixelRatio,
        vx: (Math.random() - 0.5) * 0.15 * devicePixelRatio,
        a: Math.random() * 0.5 + 0.15,
        ph: Math.random() * Math.PI * 2
      }));
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      parts.forEach((p) => {
        p.y -= p.vy; p.x += p.vx + Math.sin(t * 0.0006 + p.ph) * 0.18;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        const tw = p.a * (0.6 + 0.4 * Math.sin(t * 0.0015 + p.ph));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(231,198,154,${tw.toFixed(3)})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    size(); make(); requestAnimationFrame(draw);
    window.addEventListener("resize", () => { size(); make(); });
  }

  /* ---------- lightbox ---------- */
  const lb = $(".lightbox");
  if (lb) {
    const lbImg = $("img", lb);
    const figs = $$(".gallery figure");
    let idx = 0;
    const show = (i) => {
      idx = (i + figs.length) % figs.length;
      const img = $("img", figs[idx]);
      lbImg.src = img.src; lbImg.alt = img.alt;
      lb.classList.add("open");
      document.body.classList.add("is-locked");
    };
    const hide = () => { lb.classList.remove("open"); document.body.classList.remove("is-locked"); };
    figs.forEach((f, i) => f.addEventListener("click", () => show(i)));
    $(".lb-close", lb) && $(".lb-close", lb).addEventListener("click", hide);
    $(".lb-prev", lb) && $(".lb-prev", lb).addEventListener("click", (e) => { e.stopPropagation(); show(idx - 1); });
    $(".lb-next", lb) && $(".lb-next", lb).addEventListener("click", (e) => { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener("click", (e) => { if (e.target === lb) hide(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") hide();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ---------- WhatsApp enquiry form ---------- */
  const form = $("#enquiry");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("#f-name") || {}).value || "";
      const phone = ($("#f-phone") || {}).value || "";
      const service = ($("#f-service") || {}).value || "";
      const msg = ($("#f-msg") || {}).value || "";
      const text = `Hello Luxe Studio & Academy,%0A%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0AService: ${encodeURIComponent(service)}%0A%0A${encodeURIComponent(msg)}`;
      window.open(`https://wa.me/918727027600?text=${text}`, "_blank");
      const toast = $(".toast");
      if (toast) { toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 3200); }
    });
  }

  /* ---------- year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
