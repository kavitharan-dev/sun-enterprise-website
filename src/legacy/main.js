/* Sun Enterprise: the hardware shop, its basket and the quote form. Both send to WhatsApp. */
(() => {
  "use strict";
  const WA = "94750683828";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  const CAT = [
    { id: "cement", name: "Cement", img: "sanstha.png", product: true, alt: "INSEE Sanstha cement 50 kg bag", items: ["INSEE Sanstha cement, 50 kg bag", "Rapid-set cement", "Tile adhesive", "Ready-mix plaster", "Waterproofing compound", "Wall putty"] },
    { id: "steel", name: "Steel", img: "lanwa.png", alt: "Lanwa RB 500 steel reinforcement bar", items: ["Lanwa steel bars, 10 to 25 mm", "Mild steel bars", "Binding wire", "BRC mesh", "GI pipe and box bar", "Chain-link fencing"] },
    { id: "masonry", name: "Sand and blocks", img: "bricks.jpg", alt: "A stack of red clay bricks", items: ["River sand, by the cube", "Filling sand", "Metal, ¾ and 1½ inch", "Cement blocks, 4 and 6 inch", "Clay bricks", "Interlock paving"] },
    { id: "roofing", name: "Roofing", img: "supermet.jpg", product: true, alt: "Supermet Hi-ten roofing sheet", items: ["Supermet roofing sheets", "Roofing sheets, asbestos free", "Clay roof tiles", "Ridge capping", "Gutters and downpipes", "Roofing screws"] },
    { id: "plumbing", name: "Plumbing", img: "pipes.jpg", alt: "Stacked PVC pipes", items: ["PVC pipe, ½ to 6 inch", "Elbows, tees and sockets", "Water tanks", "Taps and mixers", "Ball and gate valves", "Solvent cement and tape"] },
    { id: "electrical", name: "Electrical", img: "cable.jpg", alt: "Reels of electrical cable", items: ["House wiring cable", "Switches and sockets", "Breakers and boards", "Conduit and boxes", "LED bulbs and tubes", "Ceiling fans"] },
    { id: "paint", name: "Paint", img: "multilac.png", product: true, alt: "Multilac Platinum paint bucket", items: ["Multilac paint, Platinum range", "Weather-proof exterior paint", "Enamel for wood and metal", "Primer and sealer", "Brushes and rollers", "Thinner"] },
    { id: "tools", name: "Tools", img: "drill.jpg", alt: "A power drill and hand tools on a bench", items: ["Hammers, chisels and trowels", "Spades and mammoties", "Wheelbarrows", "Tapes and spirit levels", "Drills and grinders", "Helmets and gloves"] },
    { id: "tiles", name: "Tiles", img: "lankatiles.jpg", product: true, alt: "Lanka Tiles porcelain floor tile", items: ["Lanka Tiles floor tiles", "Wall tiles", "Commodes", "Wash basins", "Kitchen sinks", "Tile spacers and trims"] }
  ];
  let current = CAT[0].id, query = "";

  let basket = {};
  try { basket = JSON.parse(localStorage.getItem("sun-basket") || "{}") || {}; } catch (e) { basket = {}; }
  const save = () => { try { localStorage.setItem("sun-basket", JSON.stringify(basket)); } catch (e) { /* private mode */ } };

  const stepper = (name) => `<span class="step"><button type="button" data-dec="${esc(name)}" aria-label="One fewer ${esc(name)}">−</button><b>${basket[name]}</b><button type="button" data-inc="${esc(name)}" aria-label="One more ${esc(name)}">+</button></span>`;
  const row = (name) => `<li><span>${esc(name)}</span>${basket[name] ? stepper(name) : `<button class="add" type="button" data-inc="${esc(name)}">Add</button>`}</li>`;

  function renderCats() {
    $("#cats").innerHTML = CAT.map((c) => `<button class="cat" type="button" role="tab" id="tab-${c.id}" data-cat="${c.id}" aria-selected="${!query && c.id === current}">${esc(c.name)}</button>`).join("");
  }
  function renderPanel() {
    const p = $("#panel");
    if (query) {
      const q = query.toLowerCase();
      const hits = CAT.flatMap((c) => c.items.filter((i) => i.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)));
      p.innerHTML = `<h3>Results for “${esc(query)}”</h3>` + (hits.length ? `<ul class="items">${hits.map(row).join("")}</ul>`
        : `<p class="shop-empty">Not on the list. We probably still stock it: <a class="link" href="${wa(`Hello Sun Enterprise, do you have ${query}?`)}" target="_blank" rel="noopener">ask on WhatsApp</a>.</p>`);
      return;
    }
    const c = CAT.find((x) => x.id === current);
    const img = $("#cat-photo"); img.src = `assets/img/${c.img}`; img.alt = c.alt; img.parentNode.classList.toggle("is-product", !!c.product);
    p.innerHTML = `<h3>${esc(c.name)}</h3><ul class="items">${c.items.map(row).join("")}</ul>`;
  }
  function renderBasket() {
    const names = Object.keys(basket);
    $("#basket-count").textContent = Object.values(basket).reduce((a, b) => a + b, 0);
    $("#basket-list").innerHTML = names.length ? names.map((n) => `<li><span>${esc(n)}</span>${stepper(n)}</li>`).join("")
      : `<li class="is-empty"><svg class="ic"><use href="#i-cart"/></svg><b>Your basket is empty</b><span>Tap Add on any item to start your order.</span></li>`;
    $("#basket-send").disabled = !names.length;
    $("#basket-clear").hidden = !names.length;
  }
  function setQty(name, q) {
    if (q <= 0) delete basket[name]; else basket[name] = Math.min(q, 999);
    save(); renderPanel(); renderBasket();
  }
  function onQty(e) {
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) setQty(inc.dataset.inc, (basket[inc.dataset.inc] || 0) + 1);
    if (dec) setQty(dec.dataset.dec, (basket[dec.dataset.dec] || 0) - 1);
  }

  $("#cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    current = b.dataset.cat; query = ""; $("#shop-q").value = ""; renderCats(); renderPanel();
  });
  $("#shop-q").addEventListener("input", (e) => { query = e.target.value.trim(); renderCats(); renderPanel(); });
  $("#panel").addEventListener("click", onQty);
  $("#basket-list").addEventListener("click", onQty);
  $("#basket-clear").addEventListener("click", () => { basket = {}; save(); renderPanel(); renderBasket(); });
  $("#basket-send").addEventListener("click", () => {
    const who = $("#basket-name").value.trim();
    const lines = Object.entries(basket).map(([k, q]) => `- ${k} x ${q}`);
    open(wa(["Hello Sun Enterprise, I would like to order:", ...lines, who && `Name: ${who}`, "Please send the price and delivery time."].filter(Boolean).join("\n")), "_blank", "noopener");
  });

  /* the quote form: opens WhatsApp with the request written out */
  const f = $("#qform");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const x = f.elements, err = $("#q-err");
    if (!x.name.value.trim()) { x.name.setAttribute("aria-invalid", "true"); err.hidden = false; x.name.focus(); return; }
    x.name.removeAttribute("aria-invalid"); err.hidden = true;
    const msg = ["Hello Sun Enterprise, I would like a quote.", "Need: " + x.need.value, "How long: " + x.duration.value,
      x.where.value.trim() && "Site: " + x.where.value.trim(), "Name: " + x.name.value.trim()].filter(Boolean).join("\n");
    open(wa(msg), "_blank", "noopener");
  });
  /* the step dots follow the field in use */
  const stepEls = [...document.querySelectorAll(".steps li")];
  const stepTo = (i) => stepEls.forEach((s, k) => s.classList.toggle("is-on", k <= i));
  f.querySelectorAll("[name=need]").forEach((r) => r.addEventListener("change", () => stepTo(1)));
  ["duration", "where", "name"].forEach((n, i) => f.elements[n].addEventListener("focus", () => stepTo(i + 1)));
  /* equipment cards fill the quote form */
  document.querySelectorAll(".eq[data-need]").forEach((c) => c.addEventListener("click", () => { const r = f.querySelector("[name=need][value='" + c.dataset.need + "']"); if (r) r.checked = true; }));
  const next = $("#rail-next");
  if (next) next.addEventListener("click", () => $("#rail").scrollBy({ left: 300, behavior: "smooth" }));

  /* stock updates: a WhatsApp message */
  $("#upform").addEventListener("submit", (e) => {
    e.preventDefault();
    const n = $("#up-name").value.trim();
    open(wa("Hello Sun Enterprise, please add me to your stock and machine updates." + (n ? "\nName: " + n : "")), "_blank", "noopener");
  });

  /* phone menu */
  const burger = $("#burger"), menu = $("#menu");
  burger.addEventListener("click", () => { const o = !menu.classList.contains("is-open"); menu.classList.toggle("is-open", o); burger.setAttribute("aria-expanded", o); });
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", false); } });

  /* hardware product rail: add to basket, arrows */
  const hw = $("#hw-rail");
  hw.addEventListener("click", (e) => {
    const b = e.target.closest("[data-inc]"); if (!b) return;
    onQty(e);
    b.classList.add("is-added"); b.lastChild.textContent = "Added";
    setTimeout(() => { b.classList.remove("is-added"); b.lastChild.textContent = "Add"; }, 1400);
    const c = $("#basket-count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  });
  const step = () => hw.querySelector(".pc").offsetWidth + 18;
  $("#hw-next").addEventListener("click", () => hw.scrollBy({ left: step(), behavior: "smooth" }));
  $("#hw-prev").addEventListener("click", () => hw.scrollBy({ left: -step(), behavior: "smooth" }));

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* videos: hover cards play on hover, band videos play while on screen */
  document.querySelectorAll("video.js-hover").forEach((v) => {
    const card = v.closest(".eq");
    card.addEventListener("mouseenter", () => { if (still) return; v.play().then(() => v.classList.add("is-playing")).catch(() => {}); });
    card.addEventListener("mouseleave", () => { v.pause(); v.classList.remove("is-playing"); });
  });
  if ("IntersectionObserver" in window) {
    const vio = new IntersectionObserver((es) => es.forEach((en) => { const v = en.target; if (en.isIntersecting && !still) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.2 });
    document.querySelectorAll("video.js-inview").forEach((v) => vio.observe(v));

    /* scroll reveal for headings and cards */
    if (!still) {
      const groups = [".catalog__lead", ".rail .eq", ".cq__svc li", ".portal", ".track", ".cq__area", ".visit", ".vq__panel", ".vcard__txt", ".reach", ".ftile", ".builds__lead", ".slant", ".process .h2", ".process__grid > *", ".shop .h2", ".partner__copy", ".partner__cta", ".faq__in > div", "details", ".hw__lead", ".pc", ".updates__in"];
      const done = (e) => { const el = e.currentTarget; if (e.target !== el) return; el.classList.remove("rv", "in"); el.style.removeProperty("--d"); el.removeEventListener("transitionend", done); };
      const rio = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.addEventListener("transitionend", done); en.target.classList.add("in"); rio.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      groups.forEach((s) => document.querySelectorAll(s).forEach((el, i) => { el.classList.add("rv"); el.style.setProperty("--d", (i % 6) * 0.08 + "s"); rio.observe(el); }));
    }
  }

  /* hero journey: pinned stage, each scene wipes open from the centre as you scroll */
  const jr = $(".journey");
  if (jr) {
    const texts = [...jr.querySelectorAll(".jtext")], steps = texts.length;
    const names = ["Plan", "Dig and clear", "Build", "Supply", "Handover"];
    const fill = $("#jfill"), dot = $("#jdot"), num = $("#jnum"), nm = $("#jname");
    /* scroll-scrubbed film: frames drawn to a canvas, loaded coarse-to-fine */
    const sc = $("#scrub"), cv = sc.querySelector("canvas"), cx = cv.getContext("2d"), hots = [...sc.querySelectorAll(".hot")];
    const mob = matchMedia("(max-width:760px)").matches, N = mob ? +sc.dataset.framesM : +sc.dataset.frames, dir = mob ? "assets/scrub/v/" : "assets/scrub/";
    const imgs = new Array(N);
    let want = 0, shown = -1, last = -1, ticking = false, tgt = 0, cur = 0, raf = 0, cw = 0, ch = 0;
    const order = []; for (const st of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += st) if (!order.includes(i)) order.push(i);
    order.push(N - 1);
    let q = 0; const pump = () => { while (q < order.length) { const i = order[q++]; if (imgs[i]) continue; const im = new Image(); im.decoding = "async"; im.src = dir + "f" + String(i + 1).padStart(3, "0") + ".webp"; imgs[i] = im; im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { im.ok = 1; if (Math.abs(i - want) < Math.abs(shown - want) || shown < 0) paint(); pump(); }); }; return; } };
    for (let k = 0; k < 6; k++) pump();
    const size = () => { const d = Math.min(mob ? 1.5 : 2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (w === cw && Math.abs(h - ch) < 120) return; cw = w; ch = h; cv.width = w * d; cv.height = h * d; shown = -1; paint(); };
    function paint() {
      let i = want; for (let d = 0; d < N; d++) { const a = imgs[want - d], b = imgs[want + d]; if (a && a.ok) { i = want - d; break; } if (b && b.ok) { i = want + d; break; } if (d === N - 1) return; }
      if (i === shown) return; shown = i;
      const im = imgs[i], W = cv.width, H = cv.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      cx.drawImage(im, (W - w) * (mob ? 0.5 : 0.62), (H - h) / 2, w, h); sc.classList.add("is-live");
    }
    /* ease toward the scroll position so frames glide instead of jumping */
    const ease = () => { cur += (tgt - cur) * (mob ? 0.22 : 0.3); if (Math.abs(tgt - cur) < 0.4) cur = tgt; want = Math.round(cur); paint(); raf = cur === tgt ? 0 : requestAnimationFrame(ease); };
    const draw = () => {
      ticking = false;
      const r = jr.getBoundingClientRect(), run = Math.max(1, jr.offsetHeight - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      tgt = p * (N - 1); if (!raf) raf = requestAnimationFrame(ease);
      hots.forEach((h) => h.classList.toggle("is-on", Math.abs(p - +h.dataset.at) < 0.14));
      const k = Math.min(steps - 1, Math.round(p * (steps - 1)));
      fill.style.height = p * 100 + "%"; dot.style.bottom = p * 100 + "%";
      jr.classList.toggle("is-moved", p > 0.02); jr.style.setProperty("--p", p.toFixed(4));
      if (k !== last) {
        last = k;
        texts.forEach((t, i) => t.classList.toggle("is-on", i === k));
        num.textContent = String(k + 1).padStart(2, "0"); nm.textContent = names[k];
      }
    };
    addEventListener("resize", size); size();
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
    addEventListener("resize", draw); draw();
  }

  /* construction quotation: packages fill the form, the form opens WhatsApp */
  const cf = $("#cform");
  document.querySelectorAll("[data-pkg]").forEach((b) => b.addEventListener("click", () => {
    $("#c-pkg").value = b.dataset.pkg; cf.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => cf.elements.name.focus({ preventScroll: true }), 500);
  }));
  cf.addEventListener("submit", (e) => {
    e.preventDefault();
    const x = cf.elements, err = $("#c-err");
    if (!x.name.value.trim()) { x.name.setAttribute("aria-invalid", "true"); err.hidden = false; x.name.focus(); return; }
    x.name.removeAttribute("aria-invalid"); err.hidden = true;
    open(wa(["Hello Sun Enterprise, I would like a construction quote and a site visit.", "Building: " + x.type.value, "Package: " + x.pkg.value,
      x.where.value.trim() && "Land: " + x.where.value.trim(), x.phone.value.trim() && "Phone: " + x.phone.value.trim(), "Name: " + x.name.value.trim()].filter(Boolean).join("\n")), "_blank", "noopener");
  });

  /* packages: play their build-up once in view */
  const pk = $(".cq__row2");
  if (pk) {
    if (!("IntersectionObserver" in window) || still) pk.classList.add("is-live");
    else { const po = new IntersectionObserver((es) => { if (es[0].isIntersecting) { pk.classList.add("is-live"); po.disconnect(); } }, { threshold: 0.2 }); po.observe(pk); }
  }

  /* open or closed now, in Sri Lanka time (Mon–Sat 8:30–17:00, Sun 8:30–12:00) */
  const lk = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
  const mins = lk.getHours() * 60 + lk.getMinutes(), sun = lk.getDay() === 0, close = sun ? 720 : 1020;
  const isOpen = mins >= 510 && mins < close;
  const label = isOpen ? "<i></i><b>Open now</b> · closes " + (sun ? "12:00 PM" : "5:00 PM") : "<i></i><b>Closed now</b> · opens 8:30 AM";
  ["#open-now", "#open-foot"].forEach((s) => { const el = $(s); if (el) { el.innerHTML = label; el.classList.toggle("is-open", isOpen); } });

  /* nav: compact on scroll, yellow pill follows the section in view */
  const nav = $(".nav"), ind = $(".nav__ind");
  const onNavScroll = () => nav.classList.toggle("is-scrolled", scrollY > 40);
  addEventListener("scroll", onNavScroll, { passive: true }); onNavScroll();
  const spyLinks = [...document.querySelectorAll("[data-spy]")];
  const moveInd = (a) => {
    spyLinks.forEach((l) => l.classList.toggle("is-active", l === a));
    if (!a) { ind.style.opacity = 0; return; }
    const r = a.getBoundingClientRect(), p = ind.parentNode.getBoundingClientRect();
    ind.style.opacity = 1; ind.style.width = r.width + "px"; ind.style.transform = "translateX(" + (r.left - p.left) + "px)";
  };
  if ("IntersectionObserver" in window) {
    const seen = new Map();
    const so = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target.id, e.isIntersecting));
      const hit = spyLinks.find((l) => seen.get(l.dataset.spy));
      moveInd(hit || null);
    }, { rootMargin: "-45% 0px -50% 0px" });
    spyLinks.forEach((l) => { const s = document.getElementById(l.dataset.spy); if (s) so.observe(s); });
    const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-live"); ro.unobserve(e.target); } }), { threshold: 0.3 });
    document.querySelectorAll(".reach").forEach((el) => ro.observe(el));
  } else document.querySelectorAll(".reach").forEach((el) => el.classList.add("is-live"));
  addEventListener("resize", () => moveInd(spyLinks.find((l) => l.classList.contains("is-active"))));

  /* enquiry dialog */
  const dlg = $("#enq"), ef = $("#enqform");
  document.querySelectorAll("[data-enq]").forEach((b) => b.addEventListener("click", () => { dlg.showModal(); ef.elements.name.focus(); }));
  $("#enq-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  ef.addEventListener("submit", (e) => {
    e.preventDefault();
    const x = ef.elements, err = $("#enq-err");
    if (!x.name.value.trim()) { x.name.setAttribute("aria-invalid", "true"); err.hidden = false; x.name.focus(); return; }
    x.name.removeAttribute("aria-invalid"); err.hidden = true;
    open(wa(["Hello Sun Enterprise, I have an enquiry.", "About: " + x.topic.value, x.msg.value.trim(), x.phone.value.trim() && "Phone: " + x.phone.value.trim(), "Name: " + x.name.value.trim()].filter(Boolean).join("\n")), "_blank", "noopener");
    dlg.close();
  });

  /* reach map: pick a place, see how far it is from the yard */
  const reach = $(".reach");
  if (reach) {
    const info = $("#reach-info"), btns = [...reach.querySelectorAll("[data-place]")];
    const pick = (id) => {
      const b = btns.find((x) => x.dataset.place === id); if (!b) return;
      btns.forEach((x) => x.setAttribute("aria-pressed", x === b));
      reach.classList.toggle("has-pick", id !== "nilaveli");
      reach.querySelectorAll("[data-route]").forEach((r) => r.classList.toggle("is-on", r.dataset.route === id));
      reach.querySelectorAll(".reach__pins [data-pin]").forEach((p) => p.classList.toggle("is-on", p.dataset.pin === id));
      const name = b.querySelector("b").textContent, km = +b.dataset.km;
      info.innerHTML = km ? "<b>" + name + "</b><strong>About " + km + " km</strong><span>Around " + b.dataset.min + " min by lorry from our yard</span>"
        : "<b>" + name + "</b><strong>Our yard</strong><span>Main Road, Gopalapuram, Nilaveli</span>";
      info.style.animation = "none"; void info.offsetWidth; info.style.animation = "";
    };
    btns.forEach((b) => b.addEventListener("click", () => pick(b.dataset.place)));
    reach.querySelectorAll("[data-pin]").forEach((p) => p.addEventListener("click", () => pick(p.dataset.pin)));
  }

  /* business card: tap to flip; turns itself once when first seen */
  const flip = $("#flip");
  if (flip) {
    let touched = false;
    flip.addEventListener("click", () => { touched = true; flip.classList.toggle("is-back"); });
    if ("IntersectionObserver" in window && !still) {
      const fo = new IntersectionObserver((es) => { if (es[0].isIntersecting) { fo.disconnect(); setTimeout(() => { if (!touched) { flip.classList.add("is-back"); setTimeout(() => { if (!touched) flip.classList.remove("is-back"); }, 2600); } }, 900); } }, { threshold: 0.5 });
      fo.observe(flip);
    }
  }

  renderCats(); renderPanel(); renderBasket();
})();

/* footer wave field: gentle pointer parallax */
(() => {
  const f = document.querySelector(".ffx"), ft = document.querySelector(".foot");
  if (!f || !ft || matchMedia("(prefers-reduced-motion:reduce)").matches || !matchMedia("(pointer:fine)").matches) return;
  ft.addEventListener("pointermove", (e) => { const r = ft.getBoundingClientRect(); f.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5) * 2); f.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5) * 2); });
  ft.addEventListener("pointerleave", () => { f.style.setProperty("--mx", 0); f.style.setProperty("--my", 0); });
})();

/* wave parallax */
(function(){var w=[].slice.call(document.querySelectorAll('.gwave,.bgw'));if(!w.length||matchMedia('(prefers-reduced-motion:reduce)').matches)return;var t=false;function u(){t=false;var h=innerHeight;for(var i=0;i<w.length;i++){var r=w[i].getBoundingClientRect();if(r.bottom<-50||r.top>h+50)continue;var p=((r.top+r.height/2)-h/2)/h;w[i].style.setProperty('--py',Math.max(-1,Math.min(1,p)).toFixed(3))}}function q(){if(!t){t=true;requestAnimationFrame(u)}}addEventListener('scroll',q,{passive:true});addEventListener('resize',q);u()})();
