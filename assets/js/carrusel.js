/* ═══════════════════════════════════════════════════════════════
   Carrusel de "Quiénes somos" y el Instagram en el celular.
   Ligero: carga cada foto/video justo antes de mostrarlo, se pausa
   cuando no está a la vista y no baja videos con "ahorro de datos".
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ahorro = !!(navigator.connection && navigator.connection.saveData);

  function cargar(el) {
    if (!el || !el.dataset.src) return;
    if (el.tagName === "VIDEO") {
      if (el.dataset.poster) { el.poster = el.dataset.poster; delete el.dataset.poster; }
      if (ahorro) return; // con "ahorro de datos" solo se ve la portada
      el.src = el.dataset.src;
    }
    else el.src = el.dataset.src;
    delete el.dataset.src;
  }

  /* cuenta el tiempo solo mientras se ve y la pestaña está activa */
  function reloj(el, alVer) {
    var visible = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        visible = e[0].isIntersecting;
        if (visible && alVer) { alVer(); alVer = null; }
      }, { threshold: 0.3 }).observe(el);
    } else { visible = true; if (alVer) alVer(); }
    return function () { return visible && !document.hidden; };
  }

  /* ── 1. Quiénes somos ── */
  var fig = document.getElementById("introCarr");
  if (fig) {
    var slides = [].slice.call(fig.querySelectorAll(".sm-carr-s"));
    var cap = document.getElementById("introCap");
    var i = 0, t0 = 0, dur = 4500, ultimo = 0;
    // se observa el contenedor de al lado: Chrome reporta 0 en elementos con clip-path propio
    var activo = reloj(fig.parentElement || fig, function () { cargar(slides[1]); });

    function mostrar(n) {
      var antes = slides[i];
      antes.classList.remove("-on");
      if (antes.tagName === "VIDEO") antes.pause();
      i = (n + slides.length) % slides.length;
      var s = slides[i];
      cargar(s);
      void s.offsetWidth;
      s.classList.add("-on");
      if (s.tagName === "VIDEO" && !ahorro && !quieto) { try { s.currentTime = 0; } catch (e) {} var p = s.play(); if (p && p.catch) p.catch(function () {}); }
      cap.textContent = s.getAttribute("data-cap") || "";
      cargar(slides[(i + 1) % slides.length]);
      dur = s.tagName === "VIDEO" ? 5200 : 4500;
      t0 = performance.now();
    }
    fig.querySelector(".sm-carr-caja").addEventListener("click", function () { mostrar(i + 1); });
    var x0 = null;
    fig.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    fig.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) mostrar(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
    mostrar(0);
    if (!quieto) {
      (function tick(t) {
        if (!ultimo) ultimo = t;
        if (!activo()) t0 += t - ultimo; // en pausa: no corre el tiempo
        else {
          if (t - t0 >= dur) mostrar(i + 1);
        }
        ultimo = t;
        requestAnimationFrame(tick);
      })(performance.now());
    }
  }

  /* ── 2. El Instagram en el celular ── */
  var cel = document.getElementById("igCel");
  if (cel) {
    var posts = [].slice.call(cel.querySelectorAll(".ig-cel-s"));
    var tipo = document.getElementById("igTipo");
    var j = 0, c0 = 0, cUlt = 0, DUR = 3200, encima = false;
    var cImg = function (a) { cargar(a.querySelector("img")); };
    var celActivo = reloj(cel, function () { cImg(posts[1]); });
    cel.addEventListener("mouseenter", function () { encima = true; });
    cel.addEventListener("mouseleave", function () { encima = false; });

    function siguiente() {
      var antes = posts[j];
      antes.classList.remove("-on");
      antes.classList.add("-sale");
      setTimeout(function () { antes.classList.remove("-sale"); }, 750);
      j = (j + 1) % posts.length;
      cImg(posts[j]);
      posts[j].classList.add("-on");
      cImg(posts[(j + 1) % posts.length]);
      tipo.classList.toggle("-oculto", posts[j].getAttribute("data-tipo") !== "reel");
      c0 = performance.now();
    }
    tipo.classList.toggle("-oculto", posts[0].getAttribute("data-tipo") !== "reel");
    if (!quieto) {
      c0 = performance.now();
      (function tick2(t) {
        if (!cUlt) cUlt = t;
        if (!celActivo() || encima) c0 += t - cUlt;
        else {
          if (t - c0 >= DUR) siguiente();
        }
        cUlt = t;
        requestAnimationFrame(tick2);
      })(performance.now());
    }
  }
})();
