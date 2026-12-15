/* ═══════════════════════════════════════════════════════════════
   SONRÍE · COLECTA DE REYES — interacción
   Sin librerías. Todo se coordina por mensaje (WhatsApp / Instagram).
   ═══════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  /* ───────── datos que se pueden cambiar ───────── */
  const WHATSAPP = "524111271872";
  const INSTAGRAM_DM = "https://ig.me/m/sonrie_mexico";
  const CIERRE = new Date("2027-01-05T23:59:59-06:00"); // recibimos hasta la noche del 5
  const URL_PAGINA = "https://sonriemexico.org/reyes/";

  const JUGUETES = [
    { id: "carrito",  nom: "Carrito de control", uno: "carrito de control", varios: "carritos de control" },
    { id: "muneca",   nom: "Muñeca",             uno: "muñeca",             varios: "muñecas" },
    { id: "balon",    nom: "Balón",              uno: "balón",              varios: "balones" },
    { id: "dino",     nom: "Dinosaurio",         uno: "dinosaurio",         varios: "dinosaurios" },
    { id: "peluche",  nom: "Peluche",            uno: "peluche",            varios: "peluches" },
    { id: "te",       nom: "Juego de té",        uno: "juego de té",        varios: "juegos de té" },
    { id: "bloques",  nom: "Bloques",            uno: "juego de bloques",   varios: "juegos de bloques" },
    { id: "bici",     nom: "Bici",               uno: "bici",               varios: "bicis" },
    { id: "cocinita", nom: "Cocinita",           uno: "cocinita",           varios: "cocinitas" },
    { id: "camion",   nom: "Camión",             uno: "camión",             varios: "camiones" },
    { id: "lele",     nom: "Muñeca de trapo",    uno: "muñeca de trapo",    varios: "muñecas de trapo" },
    { id: "patines",  nom: "Patines",            uno: "par de patines",     varios: "pares de patines" },
    { id: "loteria",  nom: "Juego de mesa",      uno: "juego de mesa",      varios: "juegos de mesa" },
    { id: "luchador", nom: "Figura de acción",   uno: "figura de acción",   varios: "figuras de acción" },
    { id: "trompo",   nom: "Trompo",             uno: "trompo",             varios: "trompos" },
    { id: "otro",     nom: "Otro juguete",       uno: "otro juguete",       varios: "otros juguetes" },
  ];
  const img = (id) => `/assets/img/reyes/j-${id}.webp`;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wa = (txt) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(txt)}`;
  const evento = (n, p) => { try { window.gtag && gtag("event", n, p || {}); } catch (e) {} };

  /* ───────── avisito ───────── */
  const toast = $("#toast");
  let tToast;
  function avisar(txt) {
    toast.textContent = txt;
    toast.classList.add("-vis");
    clearTimeout(tToast);
    tToast = setTimeout(() => toast.classList.remove("-vis"), 2600);
  }

  /* ───────── chispitas ───────── */
  function chispas(x, y, n = 10) {
    if (quieto) return;
    const colores = ["#8bc2eb", "#ffffff", "#e85a8b", "#1b8fcf"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("i");
      c.className = "chispa";
      c.style.cssText = `left:${x - 5}px;top:${y - 5}px;--c:${colores[i % colores.length]}`;
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
      c.animate(
        [{ transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
         { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2) rotate(180deg)`, opacity: 0 }],
        { duration: 650 + Math.random() * 300, easing: "cubic-bezier(.19,1,.22,1)" }
      ).onfinish = () => c.remove();
    }
  }

  /* ═════════════ PORTADA: cielo, estrellas, Reyes ═════════════ */
  const hero = $("#inicio");
  const canvas = $("#estrellas");
  const ctx = canvas.getContext("2d");
  const capa = $("#capaCielo");
  const duna = $("#duna");
  const reyes = $$(".rey", duna);
  const nombres = $$(".nombre-estrella");
  // perfil de la cresta de la duna (y como fracción del alto de la imagen, 25 puntos de izq. a der.)
  const CRESTA = [0.1264, 0.1164, 0.1057, 0.0971, 0.09, 0.0807, 0.0686, 0.0607, 0.0521, 0.0443, 0.0379, 0.0321, 0.0286, 0.0243, 0.0221, 0.0236, 0.03, 0.0379, 0.0429, 0.0521, 0.0636, 0.0757, 0.09, 0.1036, 0.115];
  const IMG_W = 1200, IMG_H = 778;

  let W = 0, H = 0, dpr = 1, puntos = [], reyesEstrella = [], fugaz = null, t0 = performance.now(), heroVisible = true;
  let dunaBox = { w: 0, h: 0, top: 0, s: 1, ox: 0 };

  function crestaY(xDuna) {
    const fx = (xDuna - dunaBox.ox) / (IMG_W * dunaBox.s);
    const f = Math.min(Math.max(fx, 0), 1) * (CRESTA.length - 1);
    const i = Math.floor(f), r = f - i;
    const y = CRESTA[i] + (CRESTA[Math.min(i + 1, CRESTA.length - 1)] - CRESTA[i]) * r;
    return y * IMG_H * dunaBox.s; // px desde arriba de la duna
  }

  function medir() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const dr = duna.getBoundingClientRect();
    const s = Math.max(dr.width / IMG_W, dr.height / IMG_H);
    dunaBox = { w: dr.width, h: dr.height, top: dr.top - r.top, s, ox: (dr.width - IMG_W * s) / 2 };

    // estrellitas de fondo (solo en el cielo)
    const n = Math.round(Math.min(160, W * H / 5200));
    puntos = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * (dunaBox.top + dunaBox.h * 0.05),
      r: Math.random() < 0.85 ? 0.5 + Math.random() * 0.8 : 1.2 + Math.random() * 0.9,
      f: 0.6 + Math.random() * 2.2,
      p: Math.random() * Math.PI * 2,
    }));

    // las 3 estrellas de los Reyes: abajo del título, arriba de la duna
    const tit = $("#titulo").getBoundingClientRect();
    const ancho = W >= 760;
    const xs = ancho ? [0.6, 0.69, 0.78] : [0.5, 0.64, 0.78];
    const finTitulo = tit.bottom - r.top;
    let y0 = ancho ? H * 0.3 : Math.max(finTitulo + 34, H * 0.33);
    const paso = Math.min(H * 0.04, 34);
    const techo = dunaBox.top + crestaY(W * xs[2]) - 46;
    if (y0 + paso * 2 > techo) y0 = techo - paso * 2;
    const chocan = !ancho && y0 < finTitulo + 26;
    nombres.forEach((el) => { el.style.display = chocan ? "none" : ""; });
    reyesEstrella = xs.map((fx, i) => ({ x: W * fx, y: y0 + paso * i, nace: 400 + i * 520 }));
    nombres.forEach((el, i) => {
      el.style.left = (reyesEstrella[i].x + 9) + "px";
      el.style.top = (reyesEstrella[i].y + 7) + "px";
    });

    // tamaño de los Reyes según la duna
    const alto = Math.max(44, Math.min(dunaBox.h * 0.17, 104));
    reyes.forEach((el) => { el.style.height = alto + "px"; });
  }

  // camino de luz: de Baltasar hacia la orilla derecha, bajando a la duna
  function camino(u) {
    const a = reyesEstrella[2];
    const fin = { x: W * 1.04, y: dunaBox.top + crestaY(W) + dunaBox.h * 0.18 };
    const c = { x: a.x + (fin.x - a.x) * 0.35, y: a.y + (fin.y - a.y) * 0.05 };
    const m = 1 - u;
    return { x: m * m * a.x + 2 * m * u * c.x + u * u * fin.x, y: m * m * a.y + 2 * m * u * c.y + u * u * fin.y };
  }

  function destello(x, y, tam, alfa) {
    ctx.save();
    ctx.globalAlpha = alfa;
    const g = ctx.createRadialGradient(x, y, 0, x, y, tam * 4);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(200,228,255,.75)");
    g.addColorStop(1, "rgba(139,194,235,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, tam * 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - tam * 5, y); ctx.lineTo(x + tam * 5, y);
    ctx.moveTo(x, y - tam * 5); ctx.lineTo(x, y + tam * 5);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x, y, tam * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function dibujar(ahora) {
    const t = ahora - t0;
    ctx.clearRect(0, 0, W, H);

    // estrellitas que titilan
    for (const p of puntos) {
      const a = quieto ? 0.7 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.p + t / 1000 * p.f));
      ctx.globalAlpha = a;
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // línea punteada entre las 3 estrellas
    const lista = quieto ? 1 : Math.min(Math.max((t - 1900) / 700, 0), 1);
    if (lista > 0) {
      ctx.save();
      ctx.globalAlpha = 0.45 * lista;
      ctx.setLineDash([2, 5]);
      ctx.strokeStyle = "#cfe6f7";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(reyesEstrella[0].x, reyesEstrella[0].y);
      ctx.lineTo(reyesEstrella[1].x, reyesEstrella[1].y);
      ctx.lineTo(reyesEstrella[2].x, reyesEstrella[2].y);
      ctx.stroke();
      ctx.restore();
    }

    // camino de luz que se dibuja
    const uFin = quieto ? 1 : Math.min(Math.max((t - 2100) / 2600, 0), 1);
    if (uFin > 0) {
      const pasos = 60;
      for (let capaL = 0; capaL < 2; capaL++) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = capaL ? "rgba(244,248,255,.95)" : "rgba(139,194,235,.28)";
        ctx.lineWidth = capaL ? 2.2 : 6;
        ctx.shadowColor = "rgba(139,194,235,.9)";
        ctx.shadowBlur = capaL ? 6 : 14;
        ctx.beginPath();
        for (let k = 0; k <= pasos; k++) {
          const q = camino((k / pasos) * uFin);
          k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
        }
        ctx.stroke();
        ctx.restore();
      }
      // chispitas que corren por la luz
      if (!quieto) {
        for (let k = 0; k < 3; k++) {
          const u = ((t / 4200) + k / 3) % 1;
          if (u > uFin) continue;
          const q = camino(u);
          destello(q.x, q.y, 1.3, 0.75 * Math.sin(u * Math.PI));
        }
        if (uFin < 1) { const q = camino(uFin); destello(q.x, q.y, 2.2, 1); }
      }
    }

    // las 3 estrellas de los Reyes, una por una
    reyesEstrella.forEach((e, i) => {
      const k = quieto ? 1 : Math.min(Math.max((t - e.nace) / 600, 0), 1);
      if (k <= 0) return;
      const brillo = 2.3 + 0.35 * Math.sin(t / 700 + i * 1.7);
      const flash = quieto ? 0 : Math.max(0, 1 - Math.abs((t - e.nace - 250) / 260));
      destello(e.x, e.y, brillo + flash * 2.5, k);
      if (k >= 1 && !nombres[i].classList.contains("-vis")) nombres[i].classList.add("-vis");
    });

    // estrella fugaz de vez en cuando
    if (!quieto) {
      if (!fugaz && t > 3500 && Math.random() < 0.006) {
        fugaz = { x: W * (0.1 + Math.random() * 0.5), y: H * (0.05 + Math.random() * 0.15), v: 7 + Math.random() * 4, vida: 0 };
      }
      if (fugaz) {
        fugaz.vida++;
        const fx = fugaz.x + fugaz.vida * fugaz.v, fy = fugaz.y + fugaz.vida * fugaz.v * 0.42;
        const g = ctx.createLinearGradient(fx, fy, fx - 90, fy - 38);
        g.addColorStop(0, "rgba(255,255,255,.95)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - 90, fy - 38); ctx.stroke();
        if (fugaz.vida > 50) fugaz = null;
      }
    }

    // los Reyes caminan por la cresta
    moverReyes(t);
  }

  function moverReyes(t) {
    if (!reyes.length || !dunaBox.w) return;
    const alto = parseFloat(reyes[0].style.height) || 70;
    const ancho = alto * 0.79;
    const sep = ancho * 1.05;
    const ida = 90000; // 90 s por vuelta
    const desde = dunaBox.w * 0.04, hasta = dunaBox.w * (W >= 760 ? 0.62 : 0.6);
    const extra = quieto ? 0 : Math.min(scrollY / Math.max(H, 1), 1) * 0.22;
    const u = quieto ? 0.45 : (((t + 30000) % ida) / ida + extra) % 1;
    const fade = quieto ? 1 : Math.min(1, u * 12, (1 - u) * 12);
    reyes.forEach((el, i) => {
      const x = desde + (hasta - desde) * u + (2 - i) * sep;
      const y = crestaY(x);
      const pend = (crestaY(x + 6) - crestaY(x - 6)) / 12;
      const bob = quieto ? 0 : Math.abs(Math.sin(t / 380 + i * 1.1)) * 2.2;
      const ang = Math.atan(pend) * 57 * 0.8 + (quieto ? 0 : Math.sin(t / 380 + i * 1.1) * 1.2);
      el.style.transform = `translate(${x - ancho / 2}px, ${y - alto + alto * 0.06 - bob}px) rotate(${ang}deg)`;
      el.style.opacity = fade;
    });
  }

  let raf = 0;
  function loop(ahora) {
    if (heroVisible && !document.hidden) dibujar(ahora);
    raf = requestAnimationFrame(loop);
  }

  function arrancarPortada() {
    medir();
    reyes.forEach((el) => el.classList.add("-vis"));
    if (quieto) { dibujar(performance.now() + 99999); return; }
    raf = requestAnimationFrame(loop);
  }

  // título palabra por palabra
  $$("#titulo .palabra").forEach((p, i) => {
    if (quieto) return p.classList.add("-vis");
    setTimeout(() => p.classList.add("-vis"), 40 + i * 85);
  });

  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

  let tRes;
  addEventListener("resize", () => { clearTimeout(tRes); tRes = setTimeout(medir, 150); });

  // parallax suave
  const arriba = $(".hero-arriba");
  if (!quieto) {
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(scrollY, H);
        capa.style.transform = `translate3d(0,${y * 0.32}px,0)`;
        duna.style.transform = `translate3d(0,${y * 0.1}px,0)`;
        arriba.style.transform = `translate3d(0,${y * -0.18}px,0)`;
        arriba.style.opacity = String(Math.max(0, 1 - y / (H * 0.55)));
        ticking = false;
      });
    }, { passive: true });
  }

  // la cinta acelera cuando bajas rápido
  const cintaAnim = () => { const a = $(".cinta-pista"); return a && a.getAnimations ? a.getAnimations()[0] : null; };
  if (!quieto) {
    let yAnt = scrollY, vel = 0;
    addEventListener("scroll", () => { vel = Math.min(Math.abs(scrollY - yAnt), 80); yAnt = scrollY; }, { passive: true });
    (function frena() {
      const an = cintaAnim();
      if (an) an.playbackRate = 1 + vel * 0.12;
      vel *= 0.9;
      requestAnimationFrame(frena);
    })();
  }

  const dunaImg = $(".duna", duna);
  if (dunaImg.complete) arrancarPortada(); else dunaImg.addEventListener("load", arrancarPortada, { once: true });
  document.fonts && document.fonts.ready.then(medir);

  /* ═════════════ CUENTA REGRESIVA ═════════════ */
  const cuenta = { d: $('[data-c="d"]'), h: $('[data-c="h"]'), m: $('[data-c="m"]'), s: $('[data-c="s"]') };
  const dos = (n) => String(n).padStart(2, "0");
  function tic() {
    let ms = CIERRE - Date.now();
    if (ms <= 0) {
      $("#cuenta").hidden = true;
      $("#cuentaPie").innerHTML = "<b>¡Ya llegaron los Reyes!</b> Gracias a todos los que donaron.";
      return;
    }
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    cuenta.d.textContent = dos(d); cuenta.h.textContent = dos(h);
    cuenta.m.textContent = dos(m); cuenta.s.textContent = dos(Math.floor(ms / 1000));
    setTimeout(tic, 1000 - (Date.now() % 1000));
  }
  tic();

  /* ═════════════ CATÁLOGO: encierra el juguete ═════════════ */
  const cont = $("#juguetes");
  const lista = $("#lista");
  const barra = $("#barra");
  const barraCaja = $("#barraCaja");
  const carta = $("#miCaja");
  const nombreIn = $("#nombre");
  let caja = {};
  try {
    const g = JSON.parse(localStorage.getItem("sonrie-reyes-caja") || "{}");
    if (g && g.caja) caja = g.caja;
    if (g && g.nombre) nombreIn.value = g.nombre;
  } catch (e) {}

  // tamaños (como se verían en un catálogo) y giros
  const TAM = { carrito: 0.86, muneca: 1, balon: 0.62, dino: 0.9, peluche: 0.86, te: 0.72, bloques: 0.8, bici: 0.95, cocinita: 1, camion: 0.85, lele: 0.88, patines: 0.78, loteria: 0.76, luchador: 0.86, trompo: 0.62, otro: 0.7 };
  const CIRCULOS = [
    "M100 14C52 12 14 44 16 98c2 52 44 88 92 86 50-2 80-40 78-90-2-46-36-82-90-80-26 1-48 12-60 26",
    "M112 18c-50-8-96 24-98 78-2 50 38 92 90 90 52-2 86-36 84-86-1-44-30-78-78-84-22-2-44 4-60 16",
    "M96 12C46 16 10 52 18 104c8 46 50 80 96 74 46-6 76-46 70-94-6-42-40-74-86-72-30 1-54 16-66 34",
  ];
  const marcaSvg = (i) => `<svg class="circulo" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="${CIRCULOS[i % 3]}" pathLength="1"/></svg>`;

  cont.innerHTML = JUGUETES.map((j, i) => `
    <div class="jug" role="button" tabindex="0" data-id="${j.id}" aria-label="Encerrar ${j.uno}" style="--rot:${(((i * 47) % 11) - 5)}deg;--tam:${TAM[j.id]}">
      <div class="jug-foto">
        ${marcaSvg(i)}
        ${j.id === "otro" ? '<span class="jug-otro">¿otro?</span>' : `<img src="${img(j.id)}" alt="" loading="lazy" draggable="false">`}
        <span class="jug-x" aria-hidden="true"></span>
      </div>
      <span class="jug-etq"><i aria-hidden="true"></i>${j.nom.toLowerCase()}</span>
    </div>`).join("");

  const total = () => Object.values(caja).reduce((a, b) => a + b, 0);
  const nombre = () => nombreIn.value.trim().replace(/\s+/g, " ");
  const cosa = (j) => `${caja[j.id]} ${caja[j.id] === 1 ? j.uno : j.varios}`;
  function enLista(arr) {
    if (arr.length < 2) return arr.join("");
    return arr.slice(0, -1).join(", ") + " y " + arr[arr.length - 1];
  }

  function mensaje() {
    const items = JUGUETES.filter((j) => caja[j.id]).map((j) => `• ${cosa(j)}`);
    const soy = nombre() ? ` Soy ${nombre()}.` : "";
    if (!items.length) return `Hola Sonríe.${soy} Quiero donar un juguete para la colecta de Reyes. ¿Cómo se los hago llegar?`;
    return `Hola Sonríe 😁${soy} Quiero donar para la colecta de Reyes:\n${items.join("\n")}\n¿Cómo se los hago llegar?`;
  }

  function guardar() {
    try { localStorage.setItem("sonrie-reyes-caja", JSON.stringify({ caja, nombre: nombre() })); } catch (e) {}
  }

  let textoAnt = "";
  function pintar() {
    const n = total();
    $$(".jug", cont).forEach((el) => {
      const c = caja[el.dataset.id] || 0;
      el.classList.toggle("-si", c > 0);
      el.setAttribute("aria-pressed", String(c > 0));
      $(".jug-x", el).textContent = c > 1 ? `×${c}` : "";
    });
    const cosas = JUGUETES.filter((j) => caja[j.id]);
    const txt = n === 0
      ? "Todavía no encierras ningún juguete."
      : `Este año les mando ${enLista(cosas.map((j) => `<b>${cosa(j)}</b>`))} para los niños de las comunidades de Cortazar.`;
    const ct = $("#cartaTexto");
    if (txt !== textoAnt) {
      ct.innerHTML = txt;
      if (!quieto && textoAnt) { ct.classList.remove("-escribe"); void ct.offsetWidth; ct.classList.add("-escribe"); }
      textoAnt = txt;
    }
    lista.innerHTML = cosas.map((j) => `
      <li><span>${cosa(j)}</span>
        <button type="button" data-menos="${j.id}" aria-label="Quitar ${j.uno}">−</button>
        <button type="button" data-mas="${j.id}" aria-label="Agregar ${j.uno}">+</button></li>`).join("");
    carta.classList.toggle("-hay", n > 0);
    $("#cajaTitulo").textContent = n === 0 ? "Tu carta está vacía" : `Ya eres Rey Mago de ${n} ${n === 1 ? "niño" : "niños"}`;
    $("#mandarWA").href = wa(mensaje());

    $("#barraNum").textContent = n;
    barra.classList.toggle("-lleno", n > 0);
    const bt = $("#barraBtn");
    if (n > 0) {
      $("#barraTxt").innerHTML = `Ya eres Rey Mago<small>de ${n} ${n === 1 ? "niño" : "niños"}</small>`;
      bt.textContent = "Ver mi carta";
      bt.href = "#miCaja";
    } else {
      $("#barraTxt").innerHTML = "Encierra un juguete<small>para un niño de Cortazar</small>";
      bt.textContent = "Ver juguetes";
      bt.href = "#arma";
    }
    guardar();
  }

  function enVista(el) {
    const r = el.getBoundingClientRect();
    return r.top < innerHeight - 60 && r.bottom > 60 && r.width > 0;
  }
  function brincar(el) { el.classList.remove("-brinca"); void el.offsetWidth; el.classList.add("-brinca"); }

  function volar(desde, id) {
    const destino = enVista(carta) ? $("#huacalMini") : barraCaja;
    if (quieto || !desde) return brincar(destino);
    const a = desde.getBoundingClientRect(), b = destino.getBoundingClientRect();
    const f = document.createElement("img");
    f.className = "vuela";
    f.src = id === "otro" ? img("peluche") : img(id);
    const tam = Math.min(a.width, a.height, 110);
    f.style.cssText = `left:${a.left + a.width / 2 - tam / 2}px;top:${a.top + a.height / 2 - tam / 2}px;width:${tam}px;height:${tam}px`;
    document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    f.animate([
      { transform: "translate(0,0) scale(1) rotate(0)" },
      { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 110}px) scale(.85) rotate(-18deg)`, offset: 0.45 },
      { transform: `translate(${dx}px,${dy}px) scale(.22) rotate(10deg)`, opacity: 0.5 },
    ], { duration: 720, easing: "cubic-bezier(.45,0,.25,1)" }).onfinish = () => {
      f.remove();
      brincar(destino);
      chispas(b.left + b.width / 2, b.top + b.height / 3, 6);
    };
  }

  function agregar(id, el) {
    const nuevo = !caja[id];
    caja[id] = (caja[id] || 0) + 1;
    navigator.vibrate && navigator.vibrate(nuevo ? [10, 30, 10] : 12);
    pintar();
    if (el) {
      const foto = $(".jug-foto", el);
      foto.classList.remove("-salta"); void foto.offsetWidth; foto.classList.add("-salta");
      volar($("img", foto) || foto, id);
      masUno(el);
    }
    if (total() === 1) evento("reyes_primer_juguete");
  }
  function quitar(id) {
    if (!caja[id]) return;
    caja[id]--;
    if (!caja[id]) delete caja[id];
    pintar();
  }

  cont.addEventListener("click", (e) => {
    const card = e.target.closest(".jug");
    if (card) agregar(card.dataset.id, card);
  });
  cont.addEventListener("keydown", (e) => {
    const card = e.target.closest(".jug");
    if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); agregar(card.dataset.id, card); }
  });
  lista.addEventListener("click", (e) => {
    const m = e.target.closest("[data-menos]"), p = e.target.closest("[data-mas]");
    if (m) quitar(m.dataset.menos);
    if (p) agregar(p.dataset.mas, null);
  });
  nombreIn.addEventListener("input", () => { $("#mandarWA").href = wa(mensaje()); guardar(); });

  // mandar: la carta sale volando
  function mandarCarta() {
    const hoja = $(".carta-hoja", carta);
    if (!quieto) {
      hoja.classList.remove("-vuela"); void hoja.offsetWidth; hoja.classList.add("-vuela");
      setTimeout(() => hoja.classList.remove("-vuela"), 1500);
    }
    darGracias();
  }
  $("#mandarWA").addEventListener("click", () => { evento("reyes_whatsapp", { juguetes: total() }); mandarCarta(); });
  $("#mandarIG").addEventListener("click", () => {
    if (navigator.clipboard) navigator.clipboard.writeText(mensaje()).catch(() => {});
    avisar("Copiamos tu carta. Nomás pégala en el chat");
    evento("reyes_instagram", { juguetes: total() });
    mandarCarta();
  });

  // la barra se esconde cuando la carta ya está a la vista
  let cartaVisible = false, heroFuera = false, zapVisible = false;
  const barraVis = () => barra.classList.toggle("-vis", heroFuera && !cartaVisible && !zapVisible);
  new IntersectionObserver(([e]) => { zapVisible = e.isIntersecting; barraVis(); }, { threshold: 0, rootMargin: "0px 0px -35% 0px" }).observe($("#zapato"));
  new IntersectionObserver(([e]) => { heroFuera = !e.isIntersecting; barraVis(); }, { threshold: 0.25 }).observe(hero);
  new IntersectionObserver(([e]) => { cartaVisible = e.isIntersecting; barraVis(); }, { threshold: 0.35 }).observe(carta);

  // los juguetes entran al bajar y flotan a distinta velocidad
  const jugs = $$(".jug", cont);
  const ioJ = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("-entra"); ioJ.unobserve(e.target); }
  }), { threshold: 0.2, rootMargin: "0px 0px -4% 0px" });
  jugs.forEach((el, i) => { el.style.transitionDelay = `${(i % 2) * 90}ms`; ioJ.observe(el); });
  if (!quieto) {
    let tk = false;
    const flota = () => {
      const c = innerHeight / 2;
      jugs.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        const k = (i % 2 ? -0.07 : 0.04) * (0.8 + (i % 3) * 0.2);
        el.style.setProperty("--py", `${((r.top + r.height / 2) - c) * k}px`);
      });
      tk = false;
    };
    addEventListener("scroll", () => { if (!tk) { tk = true; requestAnimationFrame(flota); } }, { passive: true });
    flota();
  }

  pintar();

  /* ═════════════ EL ZAPATITO: escena fija ═════════════ */
  const zap = $("#zapato");
  const zTextos = $$(".zt", zap), zJug = $$(".zj", zap);
  function escenaZapato() {
    const r = zap.getBoundingClientRect();
    const p = quieto ? 1 : Math.min(Math.max(-r.top / Math.max(r.height - innerHeight, 1), 0), 1);
    zTextos.forEach((t, i) => t.classList.toggle("-on", p > [0.02, 0.2, 0.42][i]));
    zJug.forEach((t, i) => t.classList.toggle("-cae", p > 0.5 + i * 0.09));
    zap.style.setProperty("--p", p.toFixed(3));
    zap.classList.toggle("-fin", p > 0.86);
  }
  if (quieto) { zap.classList.add("-quieto"); escenaZapato(); }
  else {
    let tz = false;
    addEventListener("scroll", () => { if (!tz) { tz = true; requestAnimationFrame(() => { escenaZapato(); tz = false; }); } }, { passive: true });
    escenaZapato();
  }

  /* ═════════════ LIGAS DE WHATSAPP CON MENSAJE ═════════════ */
  $$("[data-wa]").forEach((a) => {
    a.href = wa(a.dataset.wa);
    a.addEventListener("click", () => evento("reyes_whatsapp_otro", { texto: a.dataset.wa.slice(0, 40) }));
  });

  /* ═════════════ MANDAR AL GRUPO DE WHATSAPP ═════════════ */
  const TEXTO_GRUPO = "¿Alguien tiene juguetes que ya no usen en su casa? En Sonríe los juntamos para los niños de las comunidades de Cortazar para el 6 de enero 🎁 " + URL_PAGINA;
  $$("[data-grupo]").forEach((a) => {
    a.href = `https://wa.me/?text=${encodeURIComponent(TEXTO_GRUPO)}`;
    a.addEventListener("click", () => evento("reyes_grupo"));
  });

  /* ═════════════ COMPARTIR ═════════════ */
  $$("[data-compartir]").forEach((b) => b.addEventListener("click", async () => {
    const datos = { title: "Colecta de Reyes · Sonríe", text: "Melchor, Gaspar, Baltasar… y tú. Sonríe junta juguetes para los niños de las comunidades de Cortazar hasta el 5 de enero:", url: URL_PAGINA };
    evento("reyes_compartir");
    if (navigator.share) { try { await navigator.share(datos); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(`${datos.text} ${datos.url}`); avisar("Liga copiada. Pégala en tu grupo 🙌"); }
    catch (e) { avisar(URL_PAGINA); }
  }));

  /* ═════════════ ¿SIRVE MI JUGUETE? ═════════════ */
  const resp = [null, null, null];
  const v = $("#veredicto");
  $$("#sirve .preg").forEach((p, i) => {
    $$("button", p).forEach((b) => b.addEventListener("click", () => {
      resp[i] = b.classList.contains("si");
      $$("button", p).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      juzgar(b);
    }));
  });
  function juzgar(b) {
    v.classList.remove("-si", "-no");
    if (resp.includes(false)) {
      v.classList.add("-no");
      $("#vIco").textContent = "uy";
      $("#vTit").textContent = "Ese mejor no";
      $("#vTxt").textContent = "¿Tienes otro?";
    } else if (resp.every((r) => r === true)) {
      v.classList.add("-si");
      $("#vIco").textContent = "¡sí!";
      $("#vTit").textContent = "¡Sirve!";
      $("#vTxt").innerHTML = '<a href="#arma">Agrégalo a tu caja</a>';
      const r = v.getBoundingClientRect();
      chispas(r.left + 40, r.top + r.height / 2, 14);
    } else {
      $("#vIco").textContent = "?";
      $("#vTit").textContent = `Te faltan ${resp.filter((r) => r === null).length}`;
      $("#vTxt").textContent = "";
    }
  }

  /* ═════════════ PASOS: la luz se dibuja al bajar ═════════════ */
  const pasosBox = $("#listaPasos");
  const luz = [$("#luzLinea"), $("#luzHalo")];
  const pasos = $$(".paso", pasosBox);
  function luzPasos() {
    const r = pasosBox.getBoundingClientRect();
    const centro = innerHeight * 0.62;
    const p = Math.min(Math.max((centro - r.top) / r.height, 0), 1);
    luz.forEach((l) => l.setAttribute("stroke-dashoffset", String(1 - p)));
    pasos.forEach((s) => s.classList.toggle("-on", s.getBoundingClientRect().top < centro));
  }
  if (quieto) { luz.forEach((l) => l.setAttribute("stroke-dashoffset", "0")); pasos.forEach((s) => s.classList.add("-on")); }
  else {
    let tk = false;
    addEventListener("scroll", () => { if (tk) return; tk = true; requestAnimationFrame(() => { luzPasos(); tk = false; }); }, { passive: true });
    luzPasos();
  }

  /* ═════════════ REVELADOS Y CONTADOR ═════════════ */
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("vis");
      io.unobserve(e.target);
      const n = $("[data-cuenta]", e.target);
      if (n && !quieto) {
        const fin = +n.dataset.cuenta, t1 = performance.now();
        const paso = (a) => { const k = Math.min((a - t1) / 1400, 1); n.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); };
        requestAnimationFrame(paso);
      }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  $$("[data-r]").forEach((el) => io.observe(el));

  /* ═════════════ +1 y GRACIAS ═════════════ */
  function masUno(el) {
    if (quieto) return;
    const r = el.getBoundingClientRect();
    const m = document.createElement("span");
    m.className = "mas-uno";
    m.textContent = "+1 niño contento";
    m.style.left = r.left + r.width / 2 - 64 + "px";
    m.style.top = r.top + 10 + "px";
    document.body.appendChild(m);
    m.animate([{ transform: "translateY(0) scale(.8)", opacity: 0 }, { transform: "translateY(-18px) scale(1)", opacity: 1, offset: 0.25 }, { transform: "translateY(-60px)", opacity: 0 }],
      { duration: 1100, easing: "cubic-bezier(.19,1,.22,1)" }).onfinish = () => m.remove();
  }
  const gracias = $("#gracias");
  function darGracias() {
    const n = total();
    $("#gTxt").textContent = n > 1 ? `${n} niños van a tener su regalo. Ahorita te contestamos.` : "Un niño va a tener su regalo. Ahorita te contestamos.";
    setTimeout(() => {
      gracias.hidden = false;
      chispas(innerWidth / 2, innerHeight * 0.55, 22);
    }, 700);
  }
  const cerrar = () => { gracias.hidden = true; };
  $("#gCerrar").addEventListener("click", cerrar);
  gracias.addEventListener("click", (e) => { if (e.target === gracias) cerrar(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
  $(".hero-ctas .-wa").addEventListener("click", darGracias);
})();
