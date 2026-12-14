/* =====================================================================
   Indian Wedding Template — app
   Reads window.WEDDING (config.js) and renders the whole invitation.
   URL params:
     ?to=Sharma%20Family        personalised greeting
     &e=sangeet,wedding         only show these event ids to this guest
     &mode=memories|invite      force a mode (default: auto by date)
     &theme=royal|temple|blush  preview another theme
   ===================================================================== */
(function () {
  "use strict";

  const C = window.WEDDING;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  if (reduced || !hasGsap) document.documentElement.classList.add("reduced");
  if (hasGsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- Derived data ---------------- */
  const first = C.order === "bride" ? C.bride : C.groom;
  const second = C.order === "bride" ? C.groom : C.bride;
  const wedding = new Date(C.weddingDate);
  const TZ = "Asia/Kolkata";

  const fmt = (d, opts) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, ...opts }).format(d);
  const longDate = (d) => fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const shortDate = (d) => fmt(d, { weekday: "short", day: "numeric", month: "short" });
  const time = (d) => fmt(d, { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();

  const guest = (params.get("to") || "").trim().slice(0, 60);
  const allowed = (params.get("e") || "")
    .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const events = allowed.length ? C.events.filter((ev) => allowed.includes(ev.id)) : C.events;

  const forcedMode = params.get("mode");
  const switchAt = wedding.getTime() + (C.memories?.switchAfterDays ?? 2) * 864e5;
  const memoriesMode = forcedMode ? forcedMode === "memories" : Date.now() > switchAt;

  const theme = params.get("theme") || C.theme || "royal";
  document.body.dataset.theme = theme;
  if (memoriesMode) document.body.classList.add("mode-memories");

  /* ---------------- Simple text bindings ---------------- */
  const binds = {
    initials: `${esc(first.name[0])}<small style="font-size:.55em;margin:0 .12em">&amp;</small>${esc(second.name[0])}`,
    dear: guest ? `Dear ${esc(guest)},` : memoriesMode ? "Namaste," : "Dear Guest,",
    names: `${esc(first.name)} &amp; ${esc(second.name)}`,
    invocation: esc(C.invocation),
    invocationLine: esc(C.invocationLine),
    first: esc(first.name),
    second: esc(second.name),
    longDate: esc(longDate(wedding)),
    weekday: esc(fmt(wedding, { weekday: "long" })),
    dayNum: esc(fmt(wedding, { day: "numeric" })),
    monthYear: `${esc(fmt(wedding, { month: "short" }))} ${esc(fmt(wedding, { year: "numeric" }))}`,
    city: esc(C.city),
    tagline: esc(memoriesMode ? C.memories.thankYou : C.tagline),
    namesShort: `${esc(first.name)} &amp; ${esc(second.name)}`,
    hashtag: esc(C.hashtag),
    thankYou: esc(C.memories.thankYou),
    rsvpDeadline: C.rsvp.deadline ? `Kindly respond by ${esc(longDate(new Date(C.rsvp.deadline + "T12:00:00+05:30")))}` : "Kindly respond",
    eventsNote: guest && allowed.length ? `Specially curated for ${esc(guest)}` : "",
  };
  $$("[data-bind]").forEach((el) => {
    const k = el.dataset.bind;
    if (k === "credit") { el.textContent = C.credit.name; el.href = C.credit.url; return; }
    if (k in binds) el.innerHTML = binds[k];
  });
  if (!C.invocation) $(".hero__invocation").remove();
  if (!C.invocationLine) $(".hero__shloka").remove();
  document.title = `${first.name} & ${second.name} — ${memoriesMode ? "Our Memories" : "Wedding Invitation"}`;

  if (memoriesMode) {
    $(".gate__lead").textContent = "relive the wedding of";
    $("#openBtn span").textContent = "Enter Our Memories";
    const eb = $(".hero__eyebrow");
    eb.textContent = eb.dataset.memoriesText;
    // Move memories right after the hero
    $("#home").after($("#memories"));
  }

  /* ---------------- Google Calendar link ---------------- */
  const gcalStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const gcal = (title, start, end, location, details) => {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE");
    u.searchParams.set("text", title);
    u.searchParams.set("dates", `${gcalStamp(start)}/${gcalStamp(end)}`);
    u.searchParams.set("location", location);
    u.searchParams.set("details", details);
    return u.toString();
  };
  const coupleTitle = `${first.name} & ${second.name}`;
  $("#saveDateBtn").href = gcal(
    `${coupleTitle} — Wedding`, wedding, new Date(wedding.getTime() + 4 * 36e5), C.city, `${C.hashtag} ${location.href.split("?")[0]}`
  );
  $("#saveDateBtn").target = "_blank";
  $("#saveDateBtn").rel = "noopener";

  /* ---------------- Render: story ---------------- */
  $("#storyList").innerHTML = C.story
    .map((s) => `<li class="tl" data-reveal>
        <div class="tl__year">${esc(s.year)}</div>
        <h4 class="tl__title">${esc(s.title)}</h4>
        <p class="tl__text">${esc(s.text)}</p>
      </li>`).join("");

  /* ---------------- Render: families ---------------- */
  const famCard = (side, person, f) => `
    <article class="fam" data-reveal>
      <div class="fam__person">${person.photo ? `<img src="${esc(person.photo)}" alt="${esc(person.fullName)}" loading="lazy">` : esc(person.name[0])}</div>
      <div class="fam__side">${side === "groom" ? "The Groom" : "The Bride"}</div>
      <h4 class="fam__title">${esc(person.fullName)}</h4>
      ${f.blessings ? `<div class="fam__label">Grandparents</div><p>${esc(f.blessings)}</p>` : ""}
      <div class="fam__label">${side === "bride" ? "Daughter of" : "Son of"}</div>
      <p>${esc(f.parents)}</p>
      ${f.members?.length ? `<div class="fam__label">With love from</div><ul class="fam__list">${f.members.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
    </article>`;
  const famOrder = C.order === "bride" ? ["bride", "groom"] : ["groom", "bride"];
  $("#familiesGrid").innerHTML = famOrder.map((s) => famCard(s, C[s], C.families[s])).join("");

  /* ---------------- Render: events ---------------- */
  $("#eventsTrack").innerHTML = events
    .map((ev, i) => {
      const s = new Date(ev.date), e = new Date(ev.end || ev.date);
      const cal = gcal(`${ev.name} · ${coupleTitle}`, s, e, `${ev.venue}, ${ev.address}`, `Dress code: ${ev.dress || "—"}`);
      return `<article class="ev" style="--c:${esc(ev.color || "")}">
        <div class="ev__top">
          <span class="ev__num">${String(i + 1).padStart(2, "0")} / ${String(events.length).padStart(2, "0")}</span>
          <svg class="ev__icon" aria-hidden="true"><use href="#ic-${esc(ev.icon)}"/></svg>
          <h4 class="ev__name">${esc(ev.name)}</h4>
          <p class="ev__sub">${esc(ev.subtitle)}</p>
        </div>
        <dl class="ev__body">
          <div class="ev__row"><dt>When</dt><dd>${esc(shortDate(s))} · ${esc(time(s))} IST</dd></div>
          <div class="ev__row"><dt>Where</dt><dd>${esc(ev.venue)}<br><small>${esc(ev.address)}</small></dd></div>
          ${ev.dress ? `<div class="ev__row"><dt>Dress</dt><dd>${esc(ev.dress)}</dd></div>` : ""}
          <div class="ev__actions">
            ${ev.map ? `<a class="btn btn--ghost" href="${esc(ev.map)}" target="_blank" rel="noopener">Directions</a>` : ""}
            <a class="btn btn--gold" href="${esc(cal)}" target="_blank" rel="noopener">Add to Calendar</a>
          </div>
        </dl>
      </article>`;
    })
    .join("");

  /* ---------------- Render: travel ---------------- */
  $("#travelGrid").innerHTML = (C.travel || [])
    .map((t, i) => `<div class="tr" data-reveal><div class="tr__icon"><svg aria-hidden="true"><use href="#ic-${esc(t.icon || ["plane", "stay", "help"][i % 3])}"/></svg></div><h4>${esc(t.title)}</h4><p>${esc(t.text)}</p></div>`).join("");
  if (!C.travel?.length) $("#travel").remove();

  /* ---------------- Render: RSVP chips ---------------- */
  $("#rsvpEvents").innerHTML = events
    .map((ev) => `<label class="chip"><input type="checkbox" name="events" value="${esc(ev.name)}" checked><span>${esc(ev.name)}</span></label>`).join("");
  if (guest) $("#rsvpForm [name=name]").value = guest;

  /* ---------------- Render: gallery ---------------- */
  const photos = C.memories.photos || [];
  const tints = C.events.map((e) => e.color).filter(Boolean); // placeholder colours until real photos are added
  $("#gallery").innerHTML = photos
    .map((p, i) => `<figure class="ph ${p.tall ? "ph--tall" : ""}" data-i="${i}" data-reveal tabindex="0" role="button" aria-label="Open photo: ${esc(p.caption)}">
        ${p.src ? `<img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy">` : `<div class="ph__ph" style="--tint:${esc(tints[i % tints.length])}"><svg viewBox="0 0 200 200"><use href="#mandala"/></svg></div>`}
        ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}
      </figure>`).join("");
  const up = $("#uploadBtn");
  if (C.memories.uploadLink) up.href = C.memories.uploadLink; else up.remove();

  /* ---------------- Lightbox ---------------- */
  const lb = $("#lightbox");
  const openLb = (i) => {
    const p = photos[i];
    $(".lightbox__img", lb).innerHTML = p.src
      ? `<img src="${esc(p.src)}" alt="${esc(p.caption)}">`
      : `<div class="ph__ph" style="--tint:${esc(tints[i % tints.length] || "")}"><svg viewBox="0 0 200 200"><use href="#mandala"/></svg></div>`;
    $("figcaption", lb).textContent = p.caption || "";
    lb.hidden = false;
    $(".lightbox__close", lb).focus();
  };
  $("#gallery").addEventListener("click", (e) => { const f = e.target.closest(".ph"); if (f) openLb(+f.dataset.i); });
  $("#gallery").addEventListener("keydown", (e) => { const f = e.target.closest(".ph"); if (f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openLb(+f.dataset.i); } });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lightbox__close")) lb.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.hidden = true; });

  /* ---------------- Countdown ---------------- */
  const cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  const tick = () => {
    let diff = Math.max(0, wedding.getTime() - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    const set = (el, v) => { const t = String(v).padStart(2, "0"); if (el.textContent !== t) el.textContent = t; };
    set(cdEls.d, d); set(cdEls.h, h); set(cdEls.m, m); set(cdEls.s, s);
  };
  tick();
  setInterval(tick, 1000);

  /* ---------------- Petals (canvas) ---------------- */
  const petals = (() => {
    const cv = $("#petals"), ctx = cv.getContext("2d");
    const colors = ["#e85d04", "#f48c06", "#ffba08", "#d00000", "#ff6b81", "#ffd6a5"];
    let items = [], raf = 0, dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 2);
    let cw = 0, ch = 0;
    // Resizing a canvas wipes it, so ignore the small height changes phones make while scrolling
    const resize = () => {
      if (innerWidth === cw && Math.abs(innerHeight - ch) < 120) return;
      cw = innerWidth; ch = innerHeight; cv.width = cw * dpr; cv.height = ch * dpr;
    };
    resize(); addEventListener("resize", resize);
    const spawn = (n, fromTop = true) => {
      for (let i = 0; i < n; i++) items.push({
        x: Math.random() * innerWidth,
        y: fromTop ? -20 - Math.random() * innerHeight * 0.4 : innerHeight * 0.5,
        r: 5 + Math.random() * 7, vy: 1.8 + Math.random() * 2.2, vx: -0.6 + Math.random() * 1.2,
        rot: Math.random() * 6.28, vr: -0.05 + Math.random() * 0.1, sway: Math.random() * 6.28,
        c: colors[(Math.random() * colors.length) | 0],
      });
      if (!raf) loop();
    };
    const draw = (p) => {
      ctx.save(); ctx.translate(p.x * dpr, p.y * dpr); ctx.rotate(p.rot); ctx.scale(dpr, dpr);
      ctx.fillStyle = p.c; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.moveTo(0, -p.r);
      ctx.bezierCurveTo(p.r * 0.8, -p.r * 0.5, p.r * 0.8, p.r * 0.5, 0, p.r);
      ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.5, -p.r * 0.8, -p.r * 0.5, 0, -p.r);
      ctx.fill(); ctx.restore();
    };
    const loop = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      items = items.filter((p) => p.y < innerHeight + 30);
      for (const p of items) { p.sway += 0.03; p.x += p.vx + Math.sin(p.sway) * 0.6; p.y += p.vy; p.rot += p.vr; draw(p); }
      raf = items.length ? requestAnimationFrame(loop) : 0;
      if (!raf) ctx.clearRect(0, 0, cv.width, cv.height);
    };
    // Scale petal count with screen width so phones aren't buried in petals
    return { burst: (n = 90) => !reduced && spawn(Math.round(n * Math.min(1, innerWidth / 1200) + 14)) };
  })();

  /* ---------------- Music ---------------- */
  let audio = null;
  const musicBtn = $("#musicBtn");
  if (C.music) {
    audio = new Audio(C.music); audio.loop = true; audio.volume = 0.5;
    musicBtn.hidden = false;
    musicBtn.addEventListener("click", () => {
      if (audio.paused) audio.play().catch(() => {}); else audio.pause();
    });
    audio.addEventListener("play", () => musicBtn.classList.add("is-playing"));
    audio.addEventListener("pause", () => musicBtn.classList.remove("is-playing"));
  }

  /* ---------------- Hero names: SVG layout + gathbandhan knot ---------------- */
  const namesSvg = $("#namesSvg");
  const nm1 = $(".nm--1", namesSvg), nm2 = $(".nm--2", namesSvg);
  const ribs = $$(".knot__rib", namesSvg);
  const tasselsG = $(".knot__tassels", namesSvg);
  const tassel = (x, y) => `<g class="tassel-g" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      <circle class="tassel__bead" r="3.4" stroke="var(--gold)" stroke-width="1.2"/>
      <path class="tassel" d="M0 3C3.5 6 5 13 3.6 19H-3.6C-5 13 -3.5 6 0 3Z"/>
      <path class="tassel__fringe" d="M-3 19V25M0 19V26.5M3 19V25"/>
    </g>`;
  const layoutNames = () => {
    if (!namesSvg) return;
    [nm1, nm2].forEach((t) => { t.setAttribute("x", 0); t.setAttribute("y", 0); });
    const b1 = nm1.getBBox(), b2 = nm2.getBBox();
    if (!b1.width || !b2.width) return;
    const w1 = b1.width, w2 = b2.width;
    const d = Math.min(42, Math.max(w1, w2) * 0.15); // diagonal stagger, like a wedding card
    const y1 = -32, y2 = 106;                          // baselines above / below the knot
    nm1.setAttribute("x", (-d).toFixed(1)); nm1.setAttribute("y", y1);
    nm2.setAttribute("x", d.toFixed(1)); nm2.setAttribute("y", y2);
    // Knot: a figure-eight with two sash tails that run under the first name and over the second
    const L = Math.min(-d - w1 * 0.4, -70), R = Math.max(d + w2 * 0.4, 70);
    const a = 40, h = 24; // half-width and half-height of each loop of the knot
    const rib =
      `M${L.toFixed(1)} -14C${(L + 40).toFixed(1)} -12 ${-a - 5} -20 ${-a} 0C${-a} ${h} -12 ${h} 0 0C12 ${-h} ${a} ${-h} ${a} 0` +
      `C${a + 5} 20 ${(R - 40).toFixed(1)} 12 ${R.toFixed(1)} 14M${a} 0C${a} ${h} 12 ${h} 0 0C-12 ${-h} ${-a} ${-h} ${-a} 0`;
    ribs.forEach((p) => { p.setAttribute("d", rib); p.setAttribute("pathLength", "1"); });
    tasselsG.innerHTML = tassel(L, -14) + tassel(R, 14);
    // Fit: the viewBox wraps everything; width follows a target type size, capped by the frame
    const minX = Math.min(-d - w1 / 2, L - 8), maxX = Math.max(d + w2 / 2, R + 8);
    const minY = y1 + b1.y, maxY = Math.max(y2 + b2.y + b2.height, 44);
    const padX = (maxX - minX) * 0.05, padY = 6;
    const vb = [minX - padX, minY - padY, maxX - minX + padX * 2, maxY - minY + padY * 2];
    namesSvg.setAttribute("viewBox", vb.map((v) => v.toFixed(1)).join(" "));
    const avail = namesSvg.parentElement.clientWidth || 300;
    const fontPx = Math.min(120, Math.max(60, innerWidth * 0.19));
    const w = Math.min(avail, vb[2] * (fontPx / 100));
    namesSvg.style.width = `${w}px`;
    namesSvg.style.height = `${(w * vb[3]) / vb[2]}px`;
    namesSvg.classList.add("is-ready");
  };

  /* ---------------- Toran (marigold garland) ---------------- */
  const buildToran = () => {
    const host = $("#toran");
    if (!host) return;
    const W = Math.round(host.clientWidth || innerWidth), top = 4, sag = 20;
    const n = Math.max(4, Math.round(W / 80)), seg = W / n;
    const mg = (x, y, r, alt) =>
      `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="mg" r="${r}" fill="${alt ? "#ffb703" : "#f48c06"}" stroke="${alt ? "#fb8500" : "#e85d04"}" stroke-width="${(r * 0.6).toFixed(2)}"/><circle r="${(r * 0.36).toFixed(2)}" fill="${alt ? "#e85d04" : "#ffd166"}"/></g>`;
    const leaf = (x, y, rot, s) =>
      `<path d="M0 0C5 5 5.5 14 0 22C-5.5 14 -5 5 0 0ZM0 2V19" fill="#4f772d" stroke="#2f4f1f" stroke-width=".7" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s})"/>`;
    let string = `M0 ${top}`, leaves = "", flowers = "", strands = "";
    for (let i = 0; i < n; i++) {
      const x0 = i * seg, x1 = x0 + seg, cx = x0 + seg / 2, cy = top + 2 * sag;
      string += `Q${cx.toFixed(1)} ${cy} ${x1.toFixed(1)} ${top}`;
      for (let k = 1; k <= 6; k++) {
        const t = k / 7, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
        const y = u * u * top + 2 * u * t * cy + t * t * top;
        if (k % 2) leaves += leaf(x, y + 2, (0.5 - t) * 40, 0.75);
        flowers += mg(x, y, 5.4, (k + i) % 2);
      }
      if (i > 0) {
        const len = i % 2 ? 3 : 4;
        let g = `<g class="strand" style="animation-delay:${(-i * 0.7).toFixed(1)}s"><line x1="${x0.toFixed(1)}" y1="${top}" x2="${x0.toFixed(1)}" y2="${top + len * 11}" stroke="#c9a24b" stroke-width="1"/>`;
        g += leaf(x0, top + len * 11 + 4, 0, 1);
        for (let k = 1; k <= len; k++) g += mg(x0, top + k * 11, 6, (k + i) % 2);
        strands += g + "</g>";
        flowers += mg(x0, top, 7.5, 1);
      }
    }
    host.innerHTML = `<svg viewBox="0 0 ${W} 110" preserveAspectRatio="xMidYMin meet"><path d="${string}" fill="none" stroke="#c9a24b" stroke-width="1.2"/>${leaves}${flowers}${strands}</svg>`;
  };

  buildToran();
  const fontsReady = document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load('100px "Great Vibes"'), document.fonts.ready]).catch(() => {})
    : Promise.resolve();
  fontsReady.then(layoutNames);
  let lastW = innerWidth, rzTimer;
  window.addEventListener("resize", () => {
    // Phones fire resize when the address bar slides; only re-layout on a real width change
    if (innerWidth === lastW) return;
    lastW = innerWidth;
    clearTimeout(rzTimer);
    rzTimer = setTimeout(() => { layoutNames(); buildToran(); }, 150);
  });

  /* ---------------- Ornaments ---------------- */
  $$(".section__title").forEach((t) =>
    t.insertAdjacentHTML("afterend", '<svg class="flourish" viewBox="0 0 200 24" aria-hidden="true"><use href="#flourish"/></svg>'));
  $(".rsvp__card").insertAdjacentHTML("beforeend",
    ["tl", "tr", "bl", "br"].map((c) => `<svg class="corner corner--${c}" viewBox="0 0 60 60" aria-hidden="true"><use href="#corner"/></svg>`).join(""));

  /* ---------------- Bottom quick-nav (phones) ---------------- */
  const bnav = $("#bnav");
  const navWanted = memoriesMode
    ? [["home", "Home", "home"], ["memories", "Photos", "photos"], ["events", "Events", "events"], ["families", "Family", "story"]]
    : [["home", "Home", "home"], ["events", "Events", "events"], ["travel", "Venue", "map"], ["rsvp", "RSVP", "rsvp"]];
  const navItems = navWanted.filter(([id]) => document.getElementById(id));
  if (navItems.length < 4 && document.getElementById("story")) navItems.splice(1, 0, ["story", "Story", "story"]);
  bnav.innerHTML = navItems.slice(0, 4)
    .map(([id, label, ic]) => `<a href="#${id}" data-target="${id}"><svg aria-hidden="true"><use href="#nv-${ic}"/></svg>${label}</a>`).join("");

  /* ---------------- Gate opening ---------------- */
  const gate = $("#gate");
  const unlock = () => {
    document.body.classList.remove("is-locked");
    gate.remove();
    bnav.classList.add("is-on");
    if (window.ScrollTrigger) requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  const texts = [nm1, nm2];
  const animated = hasGsap && !reduced;
  // Hidden "ink" state, set before the doors open so nothing flashes
  if (animated) {
    gsap.set(texts, { strokeDasharray: 900, strokeDashoffset: 900, fillOpacity: 0, strokeWidth: 1.6 });
    gsap.set(ribs, { strokeDasharray: 1, strokeDashoffset: 1 });
  }
  const heroIn = () => {
    if (!animated) return;
    // Only transforms, opacity and SVG strokes: cheap for phones (no blur filters)
    gsap.from([".toran"], { yPercent: -100, duration: 1.4, ease: "elastic.out(1, .6)" });
    gsap.from([".hero__invocation", ".hero__shloka", ".hero__eyebrow"], { y: 16, opacity: 0, duration: .9, stagger: 0.1, ease: "power2.out" });
    gsap.from(".kalash", { y: 14, opacity: 0, duration: 1, delay: .5, ease: "power2.out" });
    gsap.to(texts, { strokeDashoffset: 0, duration: 2.2, stagger: 0.55, ease: "power1.inOut", delay: .2 });
    gsap.to(texts, { fillOpacity: 1, strokeWidth: 0.9, duration: 1.2, stagger: 0.55, delay: 1.5, ease: "power1.out" });
    gsap.to(ribs, { strokeDashoffset: 0, duration: 1.6, delay: .9, ease: "power2.inOut" });
    gsap.from(".tassel-g", { scale: 0, transformOrigin: "50% 0%", duration: .7, stagger: .15, delay: 2.2, ease: "back.out(2)" });
    gsap.from([".hdate", ".hero__city", ".hero__tagline"], { y: 16, opacity: 0, duration: .9, stagger: 0.1, delay: 1.6, ease: "power2.out" });
    gsap.from(".hero__arch path", { strokeDasharray: 1400, strokeDashoffset: 1400, duration: 2.4, ease: "power2.inOut" });
  };
  $("#openBtn").addEventListener("click", () => {
    if (gate.classList.contains("is-open")) return;
    gate.classList.add("is-open");
    if (audio) audio.play().catch(() => {});
    if (!animated) { unlock(); return; }
    // One thing at a time: fade the text, swing the doors, then start the hero and petals
    gsap.timeline({ onComplete: unlock })
      .to(".gate__center", { opacity: 0, y: -10, duration: 0.4, ease: "power2.in" })
      .to(".gate__door--left", { rotateY: -100, duration: 1.6, ease: "power2.inOut" }, "-=0.05")
      .to(".gate__door--right", { rotateY: 100, duration: 1.6, ease: "power2.inOut" }, "<")
      .add(heroIn, "-=0.9")
      .add(() => petals.burst(110), "-=0.6")
      .to(".gate__door", { opacity: 0, duration: 0.45 }, "-=0.45");
  });

  // Gate entrance
  if (hasGsap && !reduced) {
    gsap.from(".seal", { scale: 0, rotate: -90, duration: 1.4, ease: "back.out(1.6)" });
    gsap.from([".gate__dear", ".gate__lead", ".gate__names", ".gate__open", ".gate__hint"], { y: 24, opacity: 0, duration: 1, stagger: 0.12, delay: 0.5, ease: "power3.out" });
  }

  /* ---------------- Section dots nav ---------------- */
  const sections = $$("main > section").filter((s) => getComputedStyle(s).display !== "none");
  $("#dots").innerHTML = sections
    .map((s) => `<a href="#${s.id}" aria-label="${esc(s.dataset.label || "Home")}"><span>${esc(s.dataset.label || "Home")}</span></a>`).join("");
  const dotLinks = $$("#dots a");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        const i = sections.indexOf(en.target);
        dotLinks.forEach((a, j) => a.classList.toggle("is-active", i === j));
        $$("a", bnav).forEach((a) => a.classList.toggle("is-active", a.dataset.target === en.target.id));
      }
    });
  }, { threshold: 0.35 });
  sections.forEach((s) => io.observe(s));

  /* ---------------- Scroll animations ---------------- */
  if (hasGsap && !reduced && window.ScrollTrigger) {
    // Generic reveals
    $$("[data-reveal]").forEach((el) => {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    $$(".section__head").forEach((h) => {
      gsap.from(h.children, { y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 85%" } });
    });

    // Hero parallax
    gsap.to(".hero__inner", { yPercent: 25, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__mandala", { scale: 1.35, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // Floating diya lights
    const diyas = $(".diyas");
    for (let i = 0; i < (innerWidth < 760 ? 8 : 16); i++) {
      const d = document.createElement("span");
      d.className = "diya";
      d.style.left = `${Math.random() * 100}%`;
      diyas.appendChild(d);
      gsap.to(d, {
        y: -(innerHeight + 80), x: `random(-60, 60)`, opacity: 0, scale: `random(.6, 1.4)`,
        duration: `random(9, 16)`, delay: Math.random() * 10, repeat: -1, ease: "none",
      });
    }

    // Countdown cards
    gsap.from(".cd", { y: 50, opacity: 0, rotateX: -60, stagger: 0.12, duration: 1, ease: "back.out(1.5)", scrollTrigger: { trigger: ".countdown", start: "top 75%" } });

    // Timeline line draw
    gsap.to(".timeline__fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: true } });

    // Events: horizontal pinned scroll on desktop, stagger on mobile
    const mm = gsap.matchMedia();
    mm.add("(min-width: 861px)", () => {
      const track = $("#eventsTrack");
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      if (dist() < 40) return;
      gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: "#events", pin: true, start: "top top", end: () => `+=${dist()}`, scrub: 0.8, invalidateOnRefresh: true },
      });
    });
    mm.add("(max-width: 860px)", () => {
      $$(".ev").forEach((card) => gsap.from(card, { y: 80, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 90%" } }));
    });

    // RSVP card
    gsap.from(".rsvp__card", { y: 80, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".rsvp", start: "top 70%" } });
  } else {
    $$("[data-reveal]").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
  }

  /* ---------------- RSVP ---------------- */
  const form = $("#rsvpForm");
  const status = $("#rsvpStatus");
  let attending = "yes";
  $$("button[type=submit]", form).forEach((b) => b.addEventListener("click", () => { attending = b.dataset.attend; }));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = (fd.get("name") || "").toString().trim();
    if (!name) { status.textContent = "Please tell us your name 🙏"; form.name.focus(); return; }
    const count = fd.get("count");
    const evs = fd.getAll("events");
    const msg = (fd.get("message") || "").toString().trim();

    const data = { name, count, attending, events: evs.join(", "), message: msg, submittedAt: new Date().toISOString() };
    if (C.rsvp.sheetEndpoint) {
      try {
        await fetch(C.rsvp.sheetEndpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(data) });
      } catch (_) { /* WhatsApp fallback below still works */ }
    }

    const lines = attending === "yes"
      ? [`🙏 RSVP for ${coupleTitle}'s wedding`, `Name: ${name}`, `Guests: ${count}`, `Attending: ${evs.join(", ") || "—"}`]
      : [`🙏 RSVP for ${coupleTitle}'s wedding`, `Name: ${name}`, `Sadly can't make it, sending lots of love!`];
    if (msg) lines.push(`Message: ${msg}`);
    const wa = `https://wa.me/${C.rsvp.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;

    if (attending === "yes") {
      status.textContent = "Shukriya! We can't wait to celebrate with you ✨";
      petals.burst(100);
    } else {
      status.textContent = "We'll miss you — thank you for your blessings 💛";
    }
    if (C.rsvp.whatsapp) setTimeout(() => window.open(wa, "_blank", "noopener"), 700);
  });
})();
