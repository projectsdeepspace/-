(() => {
  "use strict";

  const stage = document.getElementById("stage");
  const canvas = document.getElementById("fx");
  const ctx = canvas.getContext("2d", { alpha: true });

  const state = {
    screen: 1,              // 1..6
    picks: { 2: null, 3: null, 4: null, 5: null },
    canNext: false
  };

  // --- Screens config ---
  const screens = {
    1: {
      type: "intro",
      title: "Небольшое путешествие начинается…",
      sub: "Пара шагов — и сюрприз."
    },
    2: {
      type: "drag",
      title: "Перед тем как получить сюрприз, давай убедимся — ты действительно та самая Алёна?",
      options: ["🌸", "🎨", "📖"],
      toast: "Перетащи любую иконку на Алёну ✨"
    },
    3: {
      type: "drag",
      title: "Какой ужин тебе ближе?",
      options: [
        { value: "Готовим вместе", label: "Готовим вместе", iconHTML: `<svg class="miniIcon" viewBox="0 0 72 44" aria-hidden="true">
  <rect x="0.8" y="0.8" width="70.4" height="42.4" rx="14" fill="rgba(255,255,255,.75)" stroke="rgba(31,31,43,.18)"/>
  <!-- left chef -->
  <circle cx="26" cy="25" r="7.5" fill="#ffe6d4"/>
  <path d="M18 17 C18 10, 34 10, 34 17 C34 20, 18 20, 18 17Z" fill="#ffffff"/>
  <path d="M20 17 C20 13, 32 13, 32 17" fill="none" stroke="rgba(31,31,43,.10)" stroke-width="2" stroke-linecap="round"/>
  <!-- right chef -->
  <circle cx="46" cy="25" r="7.5" fill="#ffe6d4"/>
  <path d="M38 17 C38 10, 54 10, 54 17 C54 20, 38 20, 38 17Z" fill="#ffffff"/>
  <path d="M40 17 C40 13, 52 13, 52 17" fill="none" stroke="rgba(31,31,43,.10)" stroke-width="2" stroke-linecap="round"/>
  <!-- tiny heart -->
  <path d="M36 10 C34 7, 30 9, 32 12 C34 15, 36 16, 36 16 C36 16, 38 15, 40 12 C42 9, 38 7, 36 10Z" fill="rgba(255,122,168,.55)"/>
</svg>`, ghost: "Готовим вместе" },
        { value: "Готовлю я",     label: "Готовлю я",     iconHTML: `<svg class="miniIcon" viewBox="0 0 72 44" aria-hidden="true">
  <rect x="0.8" y="0.8" width="70.4" height="42.4" rx="14" fill="rgba(255,255,255,.75)" stroke="rgba(31,31,43,.18)"/>
  <circle cx="36" cy="26" r="9" fill="#ffe6d4"/>
  <path d="M26 18 C26 10, 46 10, 46 18 C46 22, 26 22, 26 18Z" fill="#ffffff"/>
  <path d="M29 18 C29 14, 43 14, 43 18" fill="none" stroke="rgba(31,31,43,.10)" stroke-width="2" stroke-linecap="round"/>
  <circle cx="36" cy="10" r="2" fill="rgba(127,240,215,.55)"/>
</svg>`, ghost: "Готовлю я" },
      ],
      toast: "Перетащи выбор на Алёну ✨"
    },
    4: {
      type: "drag",
      title: "Атмосфера вечера — это скорее…",
      options: ["🕯", "✨", "🌿"],
      toast: "Перетащи выбор на Алёну ✨"
    },
    5: {
      type: "drag",
      title: "Кажется, вечер сложился. Хочешь узнать детали?",
      options: [
        { value: "Хочу",         label: "Хочу",         ghost: "Хочу" },
        { value: "Хочу конечно", label: "Хочу конечно", ghost: "Хочу конечно" },
      ],
      toast: "Один жест — и детали открываются ✨"
    },
    6: {
      type: "final",
      title: "Финал",
      finalText:
`Ты приглашена на домашний ужин.

📅 Дата: с 22 февраля
🕖 Время: обговаривается
🏠 Место: моя квартира

Буду рад провести этот вечер вместе.`
    }
  };

  // --- Resize canvas ---
  function resizeCanvas() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // --- Simple particle engine ---
  const particles = [];
  let rafId = null;

  function rand(min, max) { return min + Math.random() * (max - min); }

  function burstConfetti(x, y, count = 70) {
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: "confetti",
        x, y,
        vx: rand(-3.2, 3.2),
        vy: rand(-5.5, -1.0),
        g: rand(0.09, 0.16),
        r: rand(2, 4),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.22, 0.22),
        life: rand(55, 95),
        t: 0,
        shape: Math.random() < 0.5 ? "rect" : "circle",
        // soft palette
        color: [ "rgba(255,122,168,.9)", "rgba(182,147,255,.9)", "rgba(255,211,106,.9)", "rgba(127,240,215,.9)" ][(Math.random()*4)|0]
      });
    }
    kickLoop();
  }

  function petalsFall(x, y, count = 55) {
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: "petal",
        x: x + rand(-40, 40),
        y: y + rand(-10, 10),
        vx: rand(-0.6, 0.6),
        vy: rand(0.8, 2.0),
        g: rand(0.01, 0.03),
        r: rand(4, 7),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.07, 0.07),
        life: rand(85, 140),
        t: 0,
        color: [ "rgba(255,122,168,.55)", "rgba(255,122,168,.38)", "rgba(255,211,106,.42)" ][(Math.random()*3)|0]
      });
    }
    kickLoop();
  }

  function sparkles(x, y, count = 45) {
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: "sparkle",
        x: x + rand(-18, 18),
        y: y + rand(-18, 18),
        vx: rand(-1.4, 1.4),
        vy: rand(-2.2, 0.9),
        g: rand(0.05, 0.09),
        r: rand(1.4, 2.6),
        rot: 0,
        vr: 0,
        life: rand(35, 65),
        t: 0,
        color: [ "rgba(255,255,255,.95)", "rgba(255,211,106,.9)", "rgba(182,147,255,.75)" ][(Math.random()*3)|0]
      });
    }
    kickLoop();
  }

  function kickLoop() {
    if (rafId) return;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.t += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.rot += p.vr;

        const alpha = 1 - (p.t / p.life);
        if (alpha <= 0 || p.y > window.innerHeight + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === "confetti") {
          ctx.fillStyle = p.color;
          if (p.shape === "rect") {
            ctx.fillRect(-p.r * 1.4, -p.r, p.r * 2.8, p.r * 2);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (p.kind === "petal") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.1, p.r * 0.75, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // sparkle
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-p.r * 2.2, 0);
          ctx.lineTo(p.r * 2.2, 0);
          ctx.moveTo(0, -p.r * 2.2);
          ctx.lineTo(0, p.r * 2.2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (particles.length === 0) {
        cancelAnimationFrame(rafId);
        rafId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  // --- Avatar Image (Princess) ---
    // --- Avatar SVG (simplified girl) ---
  function girlSVG() {
    return `<svg class="avatarSvg" viewBox="0 0 220 260" role="img" aria-label="Алёна">
  <defs>
    <linearGradient id="dressBlue" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a6dcff"/>
      <stop offset="1" stop-color="#5fa7ff"/>
    </linearGradient>
    <linearGradient id="hairY" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff2a8"/>
      <stop offset="1" stop-color="#ffd56a"/>
    </linearGradient>
  </defs>

  <!-- soft background -->
  <rect x="10" y="10" width="200" height="240" rx="34" fill="rgba(255,255,255,.72)"/>
  <circle cx="55" cy="55" r="12" fill="rgba(255,122,168,.18)"/>
  <circle cx="172" cy="52" r="10" fill="rgba(182,147,255,.18)"/>

  <!-- hair -->
  <path d="M55,85 C55,52 82,30 110,30
           C140,30 168,52 168,86
           C168,112 152,130 130,138
           C142,120 144,98 134,82
           C126,70 118,66 110,66
           C102,66 94,70 86,82
           C76,98 78,120 90,138
           C68,130 55,112 55,85Z"
        fill="url(#hairY)"/>

  <!-- head -->
  <circle cx="110" cy="78" r="26" fill="#ffe6d4"/>
  <!-- eyes -->
  <circle cx="100" cy="76" r="3.5" fill="#1f1f2b"/>
  <circle cx="120" cy="76" r="3.5" fill="#1f1f2b"/>
  <circle cx="99" cy="75" r="1.2" fill="#fff"/>
  <circle cx="119" cy="75" r="1.2" fill="#fff"/>
  <!-- smile -->
  <path d="M100,90 C104,94 116,94 120,90" fill="none" stroke="rgba(31,31,43,.55)" stroke-width="3" stroke-linecap="round"/>
  <!-- neck -->
  <rect x="104" y="100" width="12" height="14" rx="6" fill="#ffe6d4"/>

  <!-- shoulders / top -->
  <path d="M80,118 C92,108 128,108 140,118
           C132,126 88,126 80,118Z"
        fill="rgba(255,255,255,.85)"/>

  <!-- torso -->
  <path d="M90,118 C94,108 126,108 130,118
           L134,155
           C126,164 94,164 86,155
           Z"
        fill="url(#dressBlue)"/>

  <!-- skirt (simple) -->
  <path d="M86,155
           C66,182 62,215 64,238
           C94,252 126,252 156,238
           C158,215 154,182 134,155
           C124,165 96,165 86,155Z"
        fill="url(#dressBlue)"/>

  <!-- arm left -->
  <path d="M86,130 C74,145 72,165 76,182" fill="none" stroke="#ffe6d4" stroke-width="10" stroke-linecap="round"/>
  <!-- arm right -->
  <path d="M134,130 C146,145 148,165 144,182" fill="none" stroke="#ffe6d4" stroke-width="10" stroke-linecap="round"/>

  <!-- legs -->
  <path d="M104,238 L100,260" fill="none" stroke="#ffe6d4" stroke-width="10" stroke-linecap="round"/>
  <path d="M116,238 L120,260" fill="none" stroke="#ffe6d4" stroke-width="10" stroke-linecap="round"/>

  <!-- shoes -->
  <path d="M92,260 C96,266 104,268 112,268 C108,262 102,258 96,258Z" fill="rgba(31,31,43,.18)"/>
  <path d="M128,260 C124,266 116,268 108,268 C112,262 118,258 124,258Z" fill="rgba(31,31,43,.18)"/>
</svg>`;
  }


  // --- Render helpers ---
  function progressDots(current) {
    const wrap = document.createElement("div");
    wrap.className = "dots";
    for (let i = 1; i <= 6; i++) {
      const d = document.createElement("span");
      d.className = "dot" + (i === current ? " on" : "");
      wrap.appendChild(d);
    }
    return wrap;
  }

  function makeFooter(toastText) {
    const foot = document.createElement("div");
    foot.className = "footer";
    foot.appendChild(progressDots(state.screen));

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = toastText || "";
    foot.appendChild(toast);
    return foot;
  }

  // --- Drag & Drop (pointer-based) ---
  let ghost = null;
  let dragging = null;

  function ensureGhost() {
    if (ghost) return ghost;
    ghost = document.createElement("div");
    ghost.className = "dragGhost";
    document.body.appendChild(ghost);
    return ghost;
  }

  function pointInRect(x, y, rect) {
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  function bindDragAndDrop({ dropEl, onDrop, onHotChange }) {
    const opts = stage.querySelectorAll(".opt");
    opts.forEach((el) => {
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);

        dragging = { value: el.dataset.value, pointerId: e.pointerId };
        const g = ensureGhost();
        g.textContent = el.dataset.ghost || el.dataset.value;
        g.style.transform = `translate(${e.clientX - 32}px, ${e.clientY - 32}px)`;
        g.style.opacity = "1";

        el.classList.add("selected");

        let hot = false;

        const move = (ev) => {
          if (!dragging || ev.pointerId !== dragging.pointerId) return;
          g.style.transform = `translate(${ev.clientX - 32}px, ${ev.clientY - 32}px)`;

          const r = dropEl.getBoundingClientRect();
          const isHot = pointInRect(ev.clientX, ev.clientY, r);
          if (isHot !== hot) {
            hot = isHot;
            onHotChange?.(hot);
          }
        };

        const up = (ev) => {
          if (!dragging || ev.pointerId !== dragging.pointerId) return;

          const r = dropEl.getBoundingClientRect();
          const ok = pointInRect(ev.clientX, ev.clientY, r);

          // cleanup
          window.removeEventListener("pointermove", move, { passive: false });
          window.removeEventListener("pointerup", up, { passive: false });
          window.removeEventListener("pointercancel", up, { passive: false });

          g.style.opacity = "0";
          g.style.transform = "translate(-9999px,-9999px)";
          onHotChange?.(false);

          dragging = null;

          // remove all selected marks (so only state shows progression)
          stage.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));

          if (ok) onDrop(el.dataset.value);
        };

        window.addEventListener("pointermove", move, { passive: false });
        window.addEventListener("pointerup", up, { passive: false });
        window.addEventListener("pointercancel", up, { passive: false });
      }, { passive: false });

      // optional: tap-to-autoselect (но лучше drag) — сделаем мягко:
      el.addEventListener("click", () => {
        // на мобилке иногда click после drag — не мешаем
        // если еще не выбран и пользователь просто тапнул — засчитаем как "drop"
        const s = screens[state.screen];
        if (s?.type !== "drag") return;
        const already = state.picks[state.screen];
        if (already) return;
        // имитируем drop
        onTapSelect(el.dataset.value);
      });
    });

    function onTapSelect(val) {
      const r = dropEl.getBoundingClientRect();
      const x = r.left + r.width * 0.5;
      const y = r.top + r.height * 0.45;
      onHotChange?.(true);
      setTimeout(() => onHotChange?.(false), 220);
      onDrop(val, { tap: true, x, y });
    }
  }

  // --- Screen actions ---
  function goTo(n) {
    state.screen = n;
    state.canNext = (n === 1 || n === 6) ? true : Boolean(state.picks[n]);
    render();
  }

  function next() {
    const n = Math.min(6, state.screen + 1);
    goTo(n);
  }

  function playEffectForScreen(screenNo, val, dropEl) {
    const r = dropEl.getBoundingClientRect();
    const x = r.left + r.width * 0.5;
    const y = r.top + r.height * 0.38;

    // defaults
    if (screenNo === 2) {
      if (val === "🌸") {
        burstConfetti(x, y, 75);
        petalsFall(x, y, 60);
      } else if (val === "🎨") {
        dropEl.classList.add("glowOn");
        sparkles(x, y, 36);
        setTimeout(() => dropEl.classList.remove("glowOn"), 1250);
      } else if (val === "📖") {
        dropEl.classList.add("shimmerOn");
        sparkles(x, y, 28);
        setTimeout(() => dropEl.classList.remove("shimmerOn"), 1200);
      } else {
        sparkles(x, y, 40);
      }
      return;
    }

    if (screenNo === 3 || screenNo === 4 || screenNo === 5) {
      burstConfetti(x, y, 55);
      sparkles(x, y, 30);
    }
  }

  // --- Render ---
  function render() {
    const s = screens[state.screen];
    stage.innerHTML = "";

    const root = document.createElement("div");
    root.className = "screen";

    // title/sub
    if (state.screen === 1) {
      root.appendChild(renderIntro());
      stage.appendChild(root);
      return;
    }

    if (state.screen === 6) {
      root.appendChild(renderFinal());
      stage.appendChild(root);
      // мягкое конфетти при появлении
      setTimeout(() => {
        burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.25, 85);
        sparkles(window.innerWidth * 0.5, window.innerHeight * 0.25, 40);
      }, 120);
      return;
    }

    const h1 = document.createElement("h1");
    h1.className = "h1";
    h1.textContent = s.title;
    root.appendChild(h1);

    if (s.sub) {
      const sub = document.createElement("p");
      sub.className = "sub";
      sub.textContent = s.sub;
      root.appendChild(sub);
    }

    // interactive grid
    const row = document.createElement("div");
    row.className = "row";

    // drop side
    const dropWrap = document.createElement("div");
    dropWrap.className = "dropWrap";

    const dropZone = document.createElement("div");
    dropZone.className = "dropZone";
    dropZone.innerHTML = `
      <div class="glowPulse"></div>
      <div class="shimmer"></div>
      ${girlSVG()}
      <p class="dropLabel">перетащи сюда ✨</p>
    `;
    dropWrap.appendChild(dropZone);

    row.appendChild(dropWrap);

    // options side
    const options = document.createElement("div");
    options.className = "options";

    const grid = document.createElement("div");
    grid.className = "optGrid";

    s.options.forEach((opt) => {
      const o = document.createElement("button");
      o.type = "button";

      const isString = (typeof opt === "string");
      const value = isString ? opt : (opt.value ?? opt.label ?? "");
      const label = isString ? "" : (opt.label ?? "");
      const ghost = isString ? opt : (opt.ghost ?? label ?? value);

      o.className = "opt" + (label ? " opt-text" : " opt-iconOnly");
      o.dataset.value = value;
      o.dataset.ghost = ghost;
      o.setAttribute("aria-label", label ? label : `Выбор ${value}`);

      if (!isString && opt.iconHTML) {
        const wrap = document.createElement("span");
        wrap.className = "optIcon";
        wrap.innerHTML = opt.iconHTML;
        o.appendChild(wrap);
      } else if (isString) {
        const em = document.createElement("span");
        em.className = "optEmoji";
        em.textContent = opt;
        o.appendChild(em);
      }

      if (label) {
        const t = document.createElement("span");
        t.className = "optLabel";
        t.textContent = label;
        o.appendChild(t);
      }

      grid.appendChild(o);
    });

    options.appendChild(grid);

    // next button (appears after drop)
    const nextBtn = document.createElement("button");
    nextBtn.className = "btn btn-primary";
    nextBtn.type = "button";
    nextBtn.textContent = "Дальше";
    nextBtn.disabled = !state.canNext;
    nextBtn.addEventListener("click", next);
    options.appendChild(nextBtn);

    row.appendChild(options);
    root.appendChild(row);

    // footer
    root.appendChild(makeFooter(s.toast || ""));

    stage.appendChild(root);

    // bind dnd
    bindDragAndDrop({
      dropEl: dropZone,
      onHotChange: (hot) => dropZone.classList.toggle("hot", hot),
      onDrop: (val) => {
        // any choice is "correct"
        state.picks[state.screen] = val;
        state.canNext = true;
        nextBtn.disabled = false;

        playEffectForScreen(state.screen, val, dropZone);
      }
    });
  }

  function renderIntro() {
    const s = screens[1];

    const h1 = document.createElement("h1");
    h1.className = "h1";
    h1.textContent = s.title;

    const sub = document.createElement("p");
    sub.className = "sub";
    sub.textContent = s.sub;

    const grid = document.createElement("div");
    grid.className = "introGrid";

    const left = document.createElement("div");
    left.className = "artBox";
    left.innerHTML = girlSVG();

    const right = document.createElement("div");
    right.style.display = "flex";
    right.style.flexDirection = "column";
    right.style.gap = "12px";
    right.style.alignItems = "flex-start";
    right.style.justifyContent = "center";

    const badge = document.createElement("div");
    badge.className = "badge";
    badge.textContent = "Алёна путешественница ✈️";

    const startBtn = document.createElement("button");
    startBtn.className = "btn btn-primary";
    startBtn.type = "button";
    startBtn.textContent = "Начать";
    startBtn.addEventListener("click", () => goTo(2));

    right.appendChild(badge);
    right.appendChild(startBtn);

    grid.appendChild(left);
    grid.appendChild(right);

    const wrap = document.createElement("div");
    wrap.className = "screen";
    wrap.appendChild(h1);
    wrap.appendChild(sub);
    wrap.appendChild(grid);
    wrap.appendChild(makeFooter("Никаких неправильных ответов — только настроение ✨"));

    return wrap;
  }

  function renderFinal() {
    const s = screens[6];

    const wrap = document.createElement("div");
    wrap.className = "screen";

    const h1 = document.createElement("h1");
    h1.className = "h1";
    h1.textContent = "Готово 💫";
    wrap.appendChild(h1);

    const block = document.createElement("div");
    block.className = "finalText";
    block.textContent = s.finalText;
    wrap.appendChild(block);

    const btns = document.createElement("div");
    btns.className = "finalBtns";

    const shareBtn = document.createElement("button");
    shareBtn.className = "btn btn-primary";
    shareBtn.type = "button";
    shareBtn.textContent = "Поделиться";
    shareBtn.addEventListener("click", shareLink);

    const restartBtn = document.createElement("button");
    restartBtn.className = "btn btn-ghost";
    restartBtn.type = "button";
    restartBtn.textContent = "С начала";
    restartBtn.addEventListener("click", () => {
      state.picks = { 2: null, 3: null, 4: null, 5: null };
      goTo(1);
    });

    btns.appendChild(shareBtn);
    btns.appendChild(restartBtn);
    wrap.appendChild(btns);

    wrap.appendChild(makeFooter("Можно поделиться ссылкой ✨"));

    return wrap;
  }

  async function shareLink() {
    const url = location.href;
    const text = "Микро-квест 🙂";

    try {
      if (navigator.share) {
        await navigator.share({ title: "Микро-Квиз", text, url });
        burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.2, 70);
        return;
      }
    } catch (_) {
      // user cancelled / not available
    }

    try {
      await navigator.clipboard.writeText(url);
      sparkles(window.innerWidth * 0.5, window.innerHeight * 0.2, 55);
      // маленький UX без алертов: меняем подпись на секунду
      const btn = [...stage.querySelectorAll("button")].find(b => b.textContent.includes("Поделиться"));
      if (btn) {
        const old = btn.textContent;
        btn.textContent = "Ссылка скопирована ✓";
        setTimeout(() => btn.textContent = old, 1200);
      }
    } catch (_) {
      // fallback
      prompt("Скопируй ссылку:", url);
    }
  }

  // start
  render();

})(); 
