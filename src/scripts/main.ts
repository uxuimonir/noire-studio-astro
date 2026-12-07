// All interaction for the site, in one small module (no framework).
// Each feature looks for its own data attributes, so a page only pays for what it uses.

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel) as NodeListOf<T>);

/* ---------- Scroll reveal (Framer appear effects, text effects, image reveal) ---------- */
function initReveal() {
  const els = $all("[data-anim], [data-text-reveal], [data-reveal]");
  if (!els.length) return;
  if (reduceMotion() || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  // Elements marked data-mount animate on page load (Framer "on mount").
  const mount = els.filter((el) => el.hasAttribute("data-mount"));
  requestAnimationFrame(() => mount.forEach((el) => el.classList.add("is-in")));

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    },
    { threshold: 0, rootMargin: "0px 0px -12% 0px" },
  );
  els.filter((el) => !el.hasAttribute("data-mount")).forEach((el) => io.observe(el));
}

/* ---------- Count up (CountUp.tsx) ---------- */
function initCountUp() {
  const els = $all("[data-countup]");
  if (!els.length || reduceMotion() || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        const original = el.dataset.countupValue || el.textContent || "";
        const m = original.trim().match(/^(\d+(?:[.,]\d+)?)(.*)$/);
        if (!m) continue;
        const end = parseFloat(m[1].replace(",", "."));
        const suffix = m[2];
        const decimals = (m[1].split(/[.,]/)[1] || "").length;
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / 1800);
          const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
          const v = end * eased;
          el.textContent = (decimals ? v.toFixed(decimals) : String(Math.round(v))) + suffix;
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = original;
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.3 },
  );
  els.forEach((el) => {
    const text = (el.textContent || "").trim();
    if (!/^\d/.test(text)) return;
    el.dataset.countupValue = text;
    const m = text.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
    if (m) el.textContent = ((m[1].split(/[.,]/)[1] || "").length ? (0).toFixed((m[1].split(/[.,]/)[1] || "").length) : "0") + m[2];
    io.observe(el);
  });
}

/* ---------- Mobile menu ---------- */
function initNav() {
  const nav = document.querySelector<HTMLElement>("[data-nav]");
  if (!nav) return;
  const drawer = nav.querySelector<HTMLElement>("[data-drawer]");
  const openBtn = nav.querySelector<HTMLButtonElement>("[data-menu-open]");
  const closeBtn = nav.querySelector<HTMLButtonElement>("[data-menu-close]");
  if (!drawer || !openBtn || !closeBtn) return;

  const focusables = () => $all<HTMLElement>("a[href], button", drawer);
  const open = () => {
    drawer.hidden = false;
    openBtn.setAttribute("aria-expanded", "true");
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => drawer.classList.add("is-open"));
    closeBtn.focus();
  };
  const close = () => {
    drawer.classList.remove("is-open");
    openBtn.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    drawer.hidden = true;
    openBtn.focus();
  };
  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  drawer.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    if (e.key !== "Tab") return;
    const f = focusables();
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (!drawer.hidden && window.innerWidth >= 768) close();
  });
}

/* ---------- FAQ (Closed / Open) ---------- */
function initFaq() {
  $all("[data-faq]").forEach((item) => {
    const btn = item.querySelector<HTMLButtonElement>("button[aria-expanded]");
    btn?.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      item.classList.toggle("is-open", open);
    });
  });
}

/* ---------- Service rows on Home (open on hover, focus or tap) ---------- */
function initServiceRows() {
  $all("[data-service-row]").forEach((row) => {
    const btn = row.querySelector<HTMLButtonElement>("button[aria-expanded]");
    if (!btn) return;
    const set = (open: boolean) => {
      btn.setAttribute("aria-expanded", String(open));
      row.classList.toggle("is-open", open);
    };
    const canHover = window.matchMedia("(hover: hover)").matches;
    if (canHover) {
      row.addEventListener("mouseenter", () => set(true));
      row.addEventListener("mouseleave", () => set(false));
    }
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  });
}

/* ---------- Active item groups: Process (ProcessHover.tsx) and Team (TeamHover.tsx) ---------- */
function initActiveGroup(groupSel: string, itemAttr: string, panelAttr: string) {
  $all(groupSel).forEach((group) => {
    const items = $all(`[${itemAttr}]`, group);
    const panels = $all(`[${panelAttr}]`, group);
    const set = (n: string) => {
      items.forEach((el) => {
        const on = el.getAttribute(itemAttr) === n;
        el.classList.toggle("is-active", on);
        el.setAttribute("aria-pressed", String(on));
      });
      panels.forEach((el) => {
        const on = el.getAttribute(panelAttr) === n;
        el.classList.toggle("is-active", on);
        el.setAttribute("aria-hidden", String(!on));
      });
    };
    items.forEach((el) => {
      const n = el.getAttribute(itemAttr) || "1";
      el.addEventListener("mouseenter", () => set(n));
      el.addEventListener("focus", () => set(n));
      el.addEventListener("click", () => set(n));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          set(n);
        }
      });
    });
  });
}

/* ---------- Testimonial slider (TestimonialSlider.tsx) ---------- */
function initSlider() {
  $all("[data-slider]").forEach((root) => {
    const slides = $all("[data-slide]", root);
    const count = slides.length;
    if (!count) return;
    const clients = $all<HTMLButtonElement>("[data-slide-to]", root);
    const layers = $all("[data-layer]", root);
    const current = $all("[data-slide-current]", root);
    let index = 0;
    const pad = (n: number) => String(n).padStart(2, "0");

    const go = (next: number) => {
      const n = ((next % count) + count) % count;
      index = n;
      slides.forEach((s, i) => {
        s.classList.toggle("is-active", i === n);
        s.classList.toggle("is-before", i < n);
        s.setAttribute("aria-hidden", String(i !== n));
      });
      clients.forEach((c) => {
        const on = Number(c.dataset.slideTo) === n;
        c.setAttribute("aria-pressed", String(on));
        if (on) keepInView(c);
      });
      layers.forEach((l) => l.classList.toggle("is-on", n % 3 === Number(l.dataset.layer)));
      current.forEach((c) => (c.textContent = pad(n + 1)));
    };

    // On phones the client names scroll sideways: keep the active one in view.
    const keepInView = (el: HTMLElement) => {
      const track = el.closest<HTMLElement>("[data-client-track]");
      if (!track || track.scrollWidth <= track.clientWidth + 2) return;
      const er = el.getBoundingClientRect();
      const pr = track.getBoundingClientRect();
      const left = track.scrollLeft + (er.left - pr.left) - (pr.width - er.width) / 2;
      track.scrollTo({ left: Math.max(0, left), behavior: reduceMotion() ? "auto" : "smooth" });
    };

    root.querySelector("[data-slide-prev]")?.addEventListener("click", () => go(index - 1));
    root.querySelector("[data-slide-next]")?.addEventListener("click", () => go(index + 1));
    clients.forEach((c) => c.addEventListener("click", () => go(Number(c.dataset.slideTo))));
    root.addEventListener("keydown", (e) => {
      const t = e.target as HTMLElement;
      if (t.matches("input, textarea, select")) return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    });
    go(0);
  });
}

/* ---------- Work filter (Category variable) ---------- */
function initFilter() {
  $all("[data-filter-group]").forEach((group) => {
    const chips = $all<HTMLButtonElement>("[data-filter]", group);
    const scope = document.querySelector(group.dataset.filterGroup || "body") || document.body;
    const items = $all("[data-category]", scope);
    const empty = scope.querySelector<HTMLElement>("[data-filter-empty]");
    const status = document.querySelector<HTMLElement>("[data-filter-status]");
    const apply = (value: string) => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === value)));
      let shown = 0;
      items.forEach((it) => {
        const ok = value === "All" || (it.dataset.category || "").includes(value);
        it.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      if (status) status.textContent = `${shown} ${shown === 1 ? "project" : "projects"} shown`;
    };
    chips.forEach((c) => c.addEventListener("click", () => apply(c.dataset.filter || "All")));
  });
}

/* ---------- Carousel controls for swipe rows (CarouselControls.tsx) ---------- */
function initCarousels() {
  $all("[data-carousel]").forEach((root) => {
    const track = root.querySelector<HTMLElement>("[data-carousel-track]");
    const controls = root.querySelector<HTMLElement>("[data-carousel-controls]");
    if (!track || !controls) return;
    const cur = controls.querySelector<HTMLElement>("[data-carousel-current]");
    const total = controls.querySelector<HTMLElement>("[data-carousel-total]");
    const prev = controls.querySelector<HTMLButtonElement>("[data-carousel-prev]");
    const next = controls.querySelector<HTMLButtonElement>("[data-carousel-next]");
    const cards = () => Array.from(track.children).filter((c) => !(c as HTMLElement).hidden) as HTMLElement[];
    const pad = (n: number) => String(n).padStart(2, "0");
    const measure = () => {
      const list = cards();
      const n = Math.max(1, list.length);
      const max = Math.max(1, track.scrollWidth - track.clientWidth);
      const p = Math.min(1, track.scrollLeft / max);
      const i = Math.min(n - 1, Math.round(p * (n - 1)));
      if (cur) cur.textContent = pad(i + 1);
      if (total) total.textContent = pad(n);
      if (prev) prev.disabled = i <= 0;
      if (next) next.disabled = i >= n - 1;
      controls.hidden = track.scrollWidth <= track.clientWidth + 4;
    };
    const step = (dir: number) => {
      const list = cards();
      const w = list[1] && list[0] ? list[1].getBoundingClientRect().left - list[0].getBoundingClientRect().left : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * w, behavior: reduceMotion() ? "auto" : "smooth" });
    };
    prev?.addEventListener("click", () => step(-1));
    next?.addEventListener("click", () => step(1));
    track.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    measure();
  });
}

/* ---------- Section index for Privacy and Terms (SectionIndex.tsx) ---------- */
function initSectionIndex() {
  $all("[data-section-index]").forEach((nav) => {
    const buttons = $all<HTMLButtonElement>("[data-target]", nav);
    const sections = buttons.map((b) => document.getElementById(b.dataset.target || "")).filter(Boolean) as HTMLElement[];
    const strip = nav.querySelector<HTMLElement>("[data-strip]");
    let active = -1;
    const compact = () => window.innerWidth < 1440;
    const set = (i: number) => {
      if (i === active) return;
      active = i;
      buttons.forEach((b, j) => {
        b.classList.toggle("is-active", j === i);
        if (j === i) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
      if (compact() && strip && buttons[i]) {
        const el = buttons[i];
        strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.clientWidth) / 2, behavior: reduceMotion() ? "auto" : "smooth" });
      }
    };
    let raf = 0;
    const calc = () => {
      raf = 0;
      const line = compact() ? 174 : window.innerHeight * 0.32;
      let cur = 0;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= line) cur = i;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = sections.length - 1;
      set(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(calc);
    };
    buttons.forEach((b, i) =>
      b.addEventListener("click", () => {
        const s = sections[i];
        if (!s) return;
        const y = s.getBoundingClientRect().top + window.scrollY - (compact() ? 150 : 120);
        window.scrollTo({ top: y, behavior: reduceMotion() ? "auto" : "smooth" });
      }),
    );
    calc();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  });
}

/* ---------- Floating CTA colour (AutoInvert.tsx) ---------- */
function initAutoInvert() {
  const wrap = document.querySelector<HTMLElement>("[data-floating-cta]");
  const btn = wrap?.querySelector<HTMLElement>("a");
  if (!wrap || !btn) return;
  let raf = 0;
  const check = () => {
    raf = 0;
    const r = btn.getBoundingClientRect();
    if (!r.width) return;
    const y = r.top + r.height / 2;
    const votes = [0.12, 0.5, 0.88].map((f) => {
      const stack = document.elementsFromPoint(r.left + r.width * f, y);
      const under = stack.find((n) => !wrap.contains(n));
      return under ? !!under.closest("[data-dark]") : false;
    });
    const dark = votes.filter(Boolean).length > 1;
    btn.dataset.variant = dark ? "light" : "primary";
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(check);
  };
  check();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
}

/* ---------- Fluid hover on the footer wordmark (FluidText.tsx) ---------- */
function initFluidText() {
  const host = document.querySelector<HTMLElement>("[data-fluid-text]");
  if (!host || reduceMotion() || !window.matchMedia("(hover: hover)").matches) return;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.innerHTML = `<filter id="nr-fluid" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.004 0.01" numOctaves="2" seed="2" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="dr"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="dg"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="db"/>
    <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
    <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
    <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
    <feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>`;
  document.body.appendChild(svg);
  const turb = svg.querySelector("feTurbulence")!;
  const dm = Array.from(svg.querySelectorAll("feDisplacementMap"));
  const strength = 46;
  const chroma = 1;
  let amp = 0;
  let target = 0;
  let running = false;
  let mx = 0.5;
  const t0 = performance.now();
  const frame = () => {
    amp += (target - amp) * 0.08;
    const t = (performance.now() - t0) / 1000;
    turb.setAttribute("baseFrequency", `${(0.0035 + mx * 0.004).toFixed(5)} ${(0.009 + Math.sin(t * 0.9) * 0.0025).toFixed(5)}`);
    turb.setAttribute("seed", String(Math.floor(t * 2) % 7));
    const s = strength * amp;
    dm[0].setAttribute("scale", String(s * (1 + 0.18 * chroma)));
    dm[1].setAttribute("scale", String(s));
    dm[2].setAttribute("scale", String(s * (1 - 0.18 * chroma)));
    if (target > 0 || amp > 0.01) requestAnimationFrame(frame);
    else {
      running = false;
      host.style.filter = "";
    }
  };
  const kick = () => {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  };
  host.addEventListener("pointerenter", () => {
    host.style.filter = "url(#nr-fluid)";
    target = 1;
    kick();
  });
  host.addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    mx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  });
  host.addEventListener("pointerleave", () => {
    target = 0;
    kick();
  });
}

/* ---------- 404 countdown (RedirectCountdown.tsx) ---------- */
function initRedirect() {
  const el = document.querySelector<HTMLElement>("[data-redirect]");
  if (!el) return;
  let left = 10;
  const render = () => (el.textContent = `Taking you home in ${left}s. Press any key to stay.`);
  const stop = () => {
    window.clearInterval(timer);
    el.textContent = "Redirect cancelled.";
    window.removeEventListener("keydown", stop);
    window.removeEventListener("pointerdown", stop);
  };
  render();
  const timer = window.setInterval(() => {
    left -= 1;
    if (left <= 0) {
      window.clearInterval(timer);
      el.textContent = "Taking you home…";
      window.location.href = "/";
      return;
    }
    render();
  }, 1000);
  window.addEventListener("keydown", stop);
  window.addEventListener("pointerdown", stop);
}

/* ---------- Enquiry form ----------
   Set data-endpoint on the form to post to your form service (Formspree, Basin, Netlify...).
   Without an endpoint the form opens the visitor's email app with everything filled in. */
function initForms() {
  $all<HTMLFormElement>("form[data-enquiry]").forEach((form) => {
    const status = form.querySelector<HTMLElement>("[data-form-status]");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const endpoint = form.dataset.endpoint;
      const btn = form.querySelector<HTMLButtonElement>("button[type=submit]");
      if (endpoint) {
        btn && (btn.disabled = true);
        try {
          const res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          if (status) status.textContent = "Thank you. We will reply within two working days.";
        } catch {
          if (status) status.textContent = "Something went wrong. Please write to us directly by email.";
        } finally {
          btn && (btn.disabled = false);
        }
        return;
      }
      const to = form.dataset.mailto || "";
      const body = Array.from(data.entries())
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n");
      window.location.href = `mailto:${to}?subject=${encodeURIComponent("New project enquiry")}&body=${encodeURIComponent(body)}`;
      if (status) status.textContent = "Your email app should open with the enquiry filled in.";
    });
  });
}

function init() {
  initReveal();
  initCountUp();
  initNav();
  initFaq();
  initServiceRows();
  initActiveGroup("[data-process]", "data-process-step", "data-process-image");
  initActiveGroup("[data-team]", "data-team-row", "data-team-preview");
  initSlider();
  initFilter();
  initCarousels();
  initSectionIndex();
  initAutoInvert();
  initFluidText();
  initRedirect();
  initForms();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
