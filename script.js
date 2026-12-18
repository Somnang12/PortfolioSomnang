/* ==========================================================================
   1. PORTFOLIO FILTERS, CONTACT FORM & FOOTER YEAR
   ========================================================================== */
(() => {
  const filterButtons = document.querySelectorAll(".filters button");
  const projectItems = document.querySelectorAll(".project");

  // Filter projects and replay pop animation on visible cards
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.f;

      filterButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn === button));
      });

      projectItems.forEach((item) => {
        const isMatch = selectedFilter === "all" || item.dataset.c === selectedFilter;
        item.hidden = !isMatch;

        item.classList.remove("pop");
        void item.offsetWidth; // Force reflow to restart CSS animation
        if (!item.hidden) {
          item.classList.add("pop");
        }
      });
    });
  });

  // Contact form validation and confirmation state
  const form = document.getElementById("form");
  const successBox = document.getElementById("ok");

  function setError(fieldId, message) {
    const errorEl = document.querySelector(`[data-for="${fieldId}"]`);
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = form.n.value.trim();
      const email = form.e.value.trim();
      const message = form.m.value.trim();
      let hasError = false;

      setError("n", name ? "" : "Enter your name.");
      setError("e", "");
      setError("m", "");

      if (!name) {
        hasError = true;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("e", "Enter a valid email address, like name@example.com.");
        hasError = true;
      }

      if (message.length < 10) {
        setError("m", "Write at least a short sentence about your project.");
        hasError = true;
      }

      if (hasError) return;

      form.hidden = true;
      if (successBox) {
        successBox.hidden = false;
        successBox.textContent = `Thanks, ${name}. Your message is ready to send. Connect this form to an email service to receive it.`;
      }
    });
  }

  // Keep copyright year current
  const yearEl = document.getElementById("yr");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();

/* ==========================================================================
   2. BACK TO TOP
   ========================================================================== */
(() => {
  const btn = document.getElementById("toTop");
  if (!btn) return;

  const scrollThreshold = 400;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toggleVisibility = () => {
    btn.classList.toggle("show", window.scrollY > scrollThreshold);
  };

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
})();

/* ==========================================================================
   3. SCROLL REVEAL (SECTIONS, CARDS, .rel-item, .cert)
   ========================================================================== */
(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("js");

  const mainTargets = document.querySelectorAll(
    ".wrap > h2, .filters, .project, .about > *, .contact, .rel-item, .cert"
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  mainTargets.forEach((el, index) => {
    el.classList.add("reveal");
    if (el.classList.contains("project")) {
      el.style.transitionDelay = `${(index % 2) * 0.12}s`;
    } else if (el.classList.contains("cert")) {
      el.style.transitionDelay = `${(index % 3) * 0.12}s`;
    }
    observer.observe(el);
  });
})();

/* ==========================================================================
   4. LIGHT / DARK THEME TOGGLE (DARK DEFAULT)
   ========================================================================== */
(() => {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme");
  if (!toggleBtn) return;

  function syncAriaLabel() {
    const isLight = root.getAttribute("data-theme") === "light";
    toggleBtn.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }

  syncAriaLabel();

  toggleBtn.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", nextTheme);

    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    syncAriaLabel();
  });
})();

/* ==========================================================================
   5. HASH ROUTING, COPY-TO-CLIPBOARD, CODE BOX & SCRIPT PICKER
   ========================================================================== */
(() => {
  const siteSections = document.querySelectorAll(".frame, main");
  const codePage = document.getElementById("codepage");
  const views = codePage ? codePage.querySelectorAll(".code-view") : [];
  let wasOpen = false;

  function route() {
    const hashId = location.hash.slice(1);
    const activeView = /^code-/.test(hashId) ? document.getElementById(hashId) : null;
    const isOpen = Boolean(activeView);

    if (codePage) {
      codePage.hidden = !isOpen;
    }

    siteSections.forEach((section) => {
      section.hidden = isOpen;
    });

    views.forEach((view) => {
      view.hidden = view !== activeView;
    });

    if (isOpen) {
      const heading = activeView.querySelector("h1");
      document.title = `${heading.textContent} code – Y Somnang`;
      window.scrollTo(0, 0);
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    } else {
      document.title = "Y Somnang – Web Developer";
      if (wasOpen) {
        const target = hashId && document.getElementById(hashId);
        if (target) {
          target.scrollIntoView();
        } else {
          window.scrollTo(0, 0);
        }
      }
    }

    wasOpen = isOpen;
  }

  window.addEventListener("hashchange", route);
  route();

  document.addEventListener("click", (event) => {
    const copyBtn = event.target.closest(".copy");
    if (copyBtn) {
      const codeEl = copyBtn.closest(".code-view")?.querySelector("code");
      const text = codeEl ? codeEl.textContent : "";

      function finishCopy(copied) {
        copyBtn.textContent = copied ? "Copied" : "Select and copy";
        window.setTimeout(() => {
          copyBtn.textContent = "Copy code";
        }, 1800);
      }

      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(
          () => finishCopy(true),
          () => finishCopy(false)
        );
      } else {
        finishCopy(false);
      }
      return;
    }

    const toggleBtn = event.target.closest(".toggle");
    if (!toggleBtn) return;

    const view = toggleBtn.closest(".code-view");
    const codeBody = view?.querySelector(".code-body");
    if (!view || !codeBody) return;

    const isClosed = view.classList.toggle("closed");
    toggleBtn.textContent = isClosed ? "Open" : "Close";
    toggleBtn.setAttribute("aria-expanded", String(!isClosed));
    codeBody.inert = isClosed;
  });

  document.addEventListener("change", (event) => {
    if (event.target.classList.contains("pick")) {
      location.hash = event.target.value;
    }
  });
})();

/* ==========================================================================
   6. PLAY A GAME BOX — SNAKE GAME
   ========================================================================== */
(() => {
  const box = document.getElementById("gameBox");
  if (!box) return;

  const panel = document.getElementById("gamePanel");
  const playBtn = document.getElementById("playBtn");
  const playLabel = playBtn?.querySelector(".play-lbl");
  const canvas = box.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  const overlay = box.querySelector(".sg-overlay");
  const overlayTitle = box.querySelector(".sg-title");
  const overlayText = box.querySelector(".sg-text");
  const goBtn = box.querySelector(".sg-go");
  const pauseBtn = box.querySelector(".sg-pause");
  const scoreEl = box.querySelector(".sg-score");
  const bestEl = box.querySelector(".sg-best");
  const board = box.querySelector(".sg-board");

  if (!panel || !playBtn || !canvas || !ctx || !goBtn || !pauseBtn || !scoreEl || !bestEl || !board) {
    return;
  }

  const GRID_SIZE = 20;
  const INITIAL_DELAY = 140;
  const MIN_DELAY = 70;
  const SPEED_STEP = 4;

  const KEY_DIRS = {
    ArrowUp: [0, -1],
    w: [0, -1],
    W: [0, -1],
    ArrowDown: [0, 1],
    s: [0, 1],
    S: [0, 1],
    ArrowLeft: [-1, 0],
    a: [-1, 0],
    A: [-1, 0],
    ArrowRight: [1, 0],
    d: [1, 0],
    D: [1, 0],
  };

  const PAD_DIRS = {
    u: [0, -1],
    d: [0, 1],
    l: [-1, 0],
    r: [1, 0],
  };

  let snake;
  let dir;
  let queue;
  let food;
  let score;
  let delay;
  let timerId;
  let state = "ready";
  let bestScore = 0;

  try {
    bestScore = Number(localStorage.getItem("snake-best")) || 0;
  } catch {
    // Ignore storage access errors
  }
  bestEl.textContent = String(bestScore);

  function placeFood() {
    do {
      food = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
  }

  function resetGame() {
    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    dir = { x: 1, y: 0 };
    queue = [];
    score = 0;
    delay = INITIAL_DELAY;
    scoreEl.textContent = "0";
    placeFood();
    drawBoard();
  }

  function showOverlay(title, text, actionLabel) {
    if (!overlay) return;
    if (overlayTitle) overlayTitle.textContent = title;
    if (overlayText) overlayText.textContent = text;
    goBtn.textContent = actionLabel;
    overlay.hidden = false;
  }

  function startGame() {
    resetGame();
    state = "run";
    if (overlay) overlay.hidden = true;
    pauseBtn.textContent = "Pause";
    window.clearTimeout(timerId);
    timerId = window.setTimeout(tick, delay);
  }

  function togglePause() {
    if (state === "run") {
      state = "pause";
      window.clearTimeout(timerId);
      pauseBtn.textContent = "Resume";
      showOverlay("Paused", "Take a breath.", "Resume");
    } else if (state === "pause") {
      state = "run";
      if (overlay) overlay.hidden = true;
      pauseBtn.textContent = "Pause";
      timerId = window.setTimeout(tick, delay);
    }
  }

  function gameOver() {
    state = "over";
    window.clearTimeout(timerId);

    let summary = `Score: ${score}`;
    if (score > bestScore) {
      bestScore = score;
      bestEl.textContent = String(bestScore);
      summary += " (new best!)";
      try {
        localStorage.setItem("snake-best", String(bestScore));
      } catch {
        // Ignore storage write errors
      }
    }

    showOverlay("Game over", summary, "Play again");
  }

  function tick() {
    if (state !== "run") return;

    if (queue.length > 0) {
      dir = queue.shift();
    }

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID_SIZE || head.y >= GRID_SIZE;
    const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

    if (hitWall || hitSelf) {
      drawBoard();
      gameOver();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 1;
      scoreEl.textContent = String(score);
      delay = Math.max(MIN_DELAY, delay - SPEED_STEP);
      placeFood();
    } else {
      snake.pop();
    }

    drawBoard();
    timerId = window.setTimeout(tick, delay);
  }

  function queueTurn(dx, dy) {
    if (state !== "run") return;

    const lastDir = queue.length > 0 ? queue[queue.length - 1] : dir;
    const isReverse = dx === -lastDir.x && dy === -lastDir.y;
    const isSame = dx === lastDir.x && dy === lastDir.y;

    if (isReverse || isSame) return;
    if (queue.length < 3) {
      queue.push({ x: dx, y: dy });
    }
  }

  function getCssVar(name) {
    return getComputedStyle(box).getPropertyValue(name).trim();
  }

  function drawCell(gx, gy, cellSize, inset, color) {
    ctx.fillStyle = color;
    const px = gx * cellSize + inset;
    const py = gy * cellSize + inset;
    const size = cellSize - inset * 2;
    const radius = size * 0.3;

    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(px, py, size, size, radius);
    } else {
      ctx.rect(px, py, size, size);
    }
    ctx.fill();
  }

  function drawBoard() {
    const cellSize = canvas.width / GRID_SIZE;
    const panelColor = getCssVar("--panel") || "#050510";
    const accentColor = getCssVar("--p") || "#9B83FF";
    const headColor = getCssVar("--ink") || "#FFFFFF";
    const foodColor = getCssVar("--g-food") || "#F0555E";

    ctx.globalAlpha = 1;
    ctx.fillStyle = panelColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.globalAlpha = 0.09;
    ctx.fillStyle = accentColor;
    for (let row = 0; row < GRID_SIZE; row += 1) {
      for (let col = 0; col < GRID_SIZE; col += 1) {
        if ((row + col) % 2 === 1) {
          ctx.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    ctx.globalAlpha = 1;
    drawCell(food.x, food.y, cellSize, cellSize * 0.18, foodColor);

    for (let i = snake.length - 1; i >= 0; i -= 1) {
      const isHead = i === 0;
      const inset = isHead ? cellSize * 0.03 : cellSize * 0.07;
      const color = isHead ? headColor : accentColor;
      drawCell(snake[i].x, snake[i].y, cellSize, inset, color);
    }
  }

  function syncCanvasSize() {
    const dpr = window.devicePixelRatio || 1;
    const pixelSize = Math.round(canvas.clientWidth * dpr);
    if (pixelSize > 0 && canvas.width !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }
    if (snake) {
      drawBoard();
    }
  }

  function setPanelOpen(isOpen) {
    panel.classList.toggle("open", isOpen);
    panel.inert = !isOpen;
    playBtn.setAttribute("aria-expanded", String(isOpen));
    if (playLabel) {
      playLabel.textContent = isOpen ? "Close game" : "Play game";
    }

    if (isOpen) {
      syncCanvasSize();
      const smoothScroll = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => {
        goBtn.focus({ preventScroll: true });
        box.scrollIntoView({ behavior: smoothScroll ? "smooth" : "auto", block: "center" });
      }, 120);
    } else if (state === "run") {
      togglePause();
    }
  }

  playBtn.addEventListener("click", () => {
    setPanelOpen(!panel.classList.contains("open"));
  });

  document.addEventListener("keydown", (event) => {
    if (state !== "run" || !panel.classList.contains("open")) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;

    const nextDir = KEY_DIRS[event.key];
    if (nextDir) {
      event.preventDefault();
      queueTurn(nextDir[0], nextDir[1]);
    } else if (event.key === " " || event.key === "p" || event.key === "P") {
      event.preventDefault();
      togglePause();
    }
  });

  goBtn.addEventListener("click", () => {
    if (state === "pause") {
      togglePause();
    } else {
      startGame();
    }
  });

  pauseBtn.addEventListener("click", () => {
    if (state === "run" || state === "pause") {
      togglePause();
    }
  });

  box.querySelectorAll(".sg-pad button").forEach((padBtn) => {
    padBtn.addEventListener("click", () => {
      const nextDir = PAD_DIRS[padBtn.className];
      if (nextDir) {
        queueTurn(nextDir[0], nextDir[1]);
      }
    });
  });

  let touchStartX = null;
  let touchStartY = null;

  board.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    },
    { passive: true }
  );

  board.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null || touchStartY === null) return;
      const touch = event.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;

      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;

      if (Math.abs(dx) > Math.abs(dy)) {
        queueTurn(dx > 0 ? 1 : -1, 0);
      } else {
        queueTurn(0, dy > 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", syncCanvasSize);

  resetGame();
  syncCanvasSize();
})();

/* ==========================================================================
   7. GAME BOX ANIMATIONS (WEB ANIMATIONS API)
   ========================================================================== */
(() => {
  const box = document.getElementById("gameBox");
  const panel = document.getElementById("gamePanel");
  const playBtn = document.getElementById("playBtn");
  if (!box || !panel || !playBtn) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const heading = box.closest("section")?.querySelector("h2");
  const gameIcon = box.querySelector(".game-icon");
  const playIcon = playBtn.querySelector("svg");
  const innerWrap = panel.firstElementChild;
  const SPRING_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

  const entranceObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        if (heading) {
          heading.animate(
            [
              { opacity: 0, transform: "translateY(1.25rem)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 600, easing: SPRING_EASE, fill: "both" }
          );
        }

        box.animate(
          [
            { opacity: 0, transform: "translateY(1.75rem) scale(0.97)" },
            { opacity: 1, transform: "translateY(0) scale(1)" },
          ],
          { duration: 750, delay: 100, easing: SPRING_EASE, fill: "both" }
        );

        entranceObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );
  entranceObserver.observe(box);

  if (gameIcon) {
    gameIcon.animate(
      [
        { transform: "translateY(0) rotate(0deg)" },
        { transform: "translateY(-4px) rotate(-4deg)" },
        { transform: "translateY(0) rotate(0deg)" },
      ],
      { duration: 3200, iterations: Infinity, easing: "ease-in-out" }
    );
  }

  playBtn.animate(
    [
      { boxShadow: "0 6px 20px rgba(124, 92, 255, 0.35)" },
      { boxShadow: "0 8px 30px rgba(155, 131, 255, 0.65)" },
      { boxShadow: "0 6px 20px rgba(124, 92, 255, 0.35)" },
    ],
    { duration: 2800, iterations: Infinity, easing: "ease-in-out" }
  );

  box.style.transformStyle = "preserve-3d";
  box.style.willChange = "transform";

  box.addEventListener("pointermove", (event) => {
    if (panel.classList.contains("open")) return;

    const rect = box.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    box.animate(
      [
        {
          transform: `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-3px)`,
          borderColor: "var(--p)",
        },
      ],
      { duration: 220, fill: "forwards", easing: "ease-out" }
    );
  });

  box.addEventListener("pointerleave", () => {
    box.animate(
      [
        {
          transform: "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)",
          borderColor: "var(--line)",
        },
      ],
      { duration: 350, fill: "forwards", easing: SPRING_EASE }
    );
  });

  playBtn.addEventListener("pointerenter", () => {
    playBtn.animate([{ transform: "scale(1)" }, { transform: "scale(1.05)" }], {
      duration: 200,
      fill: "forwards",
      easing: SPRING_EASE,
    });
    if (playIcon) {
      playIcon.animate([{ transform: "translateX(0)" }, { transform: "translateX(3px)" }], {
        duration: 200,
        fill: "forwards",
        easing: SPRING_EASE,
      });
    }
  });

  playBtn.addEventListener("pointerleave", () => {
    playBtn.animate([{ transform: "scale(1.05)" }, { transform: "scale(1)" }], {
      duration: 200,
      fill: "forwards",
      easing: SPRING_EASE,
    });
    if (playIcon) {
      playIcon.animate([{ transform: "translateX(3px)" }, { transform: "translateX(0)" }], {
        duration: 200,
        fill: "forwards",
        easing: SPRING_EASE,
      });
    }
  });

  const panelObserver = new MutationObserver(() => {
    if (!panel.classList.contains("open")) return;

    box.animate(
      [
        {
          transform: "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)",
          borderColor: "var(--p)",
        },
      ],
      { duration: 250, fill: "forwards", easing: SPRING_EASE }
    );

    if (innerWrap) {
      innerWrap.animate(
        [
          { opacity: 0, transform: "translateY(-0.75rem) scale(0.97)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        { duration: 420, delay: 80, easing: SPRING_EASE, fill: "both" }
      );
    }
  });

  panelObserver.observe(panel, { attributes: true, attributeFilter: ["class"] });
})();

/* ==========================================================================
   8. HAMBURGER MENU
   ========================================================================== */
(() => {
  const btn = document.getElementById("menuBtn");
  const nav = document.querySelector('header nav[aria-label="Main"]');

  if (!btn || !nav) return;

  if (!nav.id) {
    nav.id = "mainNav";
  }

  btn.setAttribute("aria-controls", nav.id);

  function set(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function isOpen() {
    return nav.classList.contains("open");
  }

  btn.addEventListener("click", () => {
    set(!isOpen());
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      set(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      set(false);
      btn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (isOpen() && !nav.contains(event.target) && !btn.contains(event.target)) {
      set(false);
    }
  });
})();

/* ==========================================================================
   9. EDUCATION LOGO FALLBACK & SCROLL ANIMATION
   ========================================================================== */
(() => {
  document.querySelectorAll(".edu-logo img").forEach((img) => {
    function hide() {
      img.remove();
    }

    img.addEventListener("error", hide);

    if (img.complete && img.naturalWidth === 0) {
      hide();
    }
  });

  const items = document.querySelectorAll(".edu-item");
  const list = document.querySelector(".edu-list");

  if (
    !items.length ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  document.documentElement.classList.add("js-edu");

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  if (list) {
    io.observe(list);
  }

  items.forEach((el, i) => {
    el.style.setProperty("--d", `${i * 0.2}s`);
    io.observe(el);
  });

  // Skills: groups fade in on scroll and the logo chips pop in one by one
(function () {
  var groups = document.querySelectorAll('.skill-group');

  if (
    !groups.length ||
    !('IntersectionObserver' in window) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  document.documentElement.classList.add('js-skills');

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  groups.forEach(function (g) {
    g.querySelectorAll('.skill-chips li').forEach(function (li, i) {
      li.style.setProperty('--i', i);
    });

    io.observe(g);
  });
})();
/**
 * Memory Card Game
 * Opens inside #memBox when the #memBtn trigger is clicked.
 */
(() => {
  const box = document.getElementById('memBox');
  if (!box) return;

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------
  const ui = {
    panel: document.getElementById('memPanel'),
    playBtn: document.getElementById('memBtn'),
    playLabel: document.getElementById('memBtn')?.querySelector('.play-lbl'),
    board: box.querySelector('.mg-board'),
    moves: box.querySelector('.mg-moves'),
    time: box.querySelector('.mg-time'),
    best: box.querySelector('.mg-best'),
    overlay: box.querySelector('.mg-overlay'),
    overlayText: box.querySelector('.mg-text'),
    restartBtn: box.querySelector('.mg-restart'),
    playAgainBtn: box.querySelector('.mg-again'),
  };

  // ---------------------------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------------------------
  const STORAGE_KEY = 'memory-best';
  const FLIP_DELAY_MS = 800;
  const WIN_OVERLAY_DELAY_MS = 700;
  const FOCUS_DELAY_MS = 120;

  const CARDS = [
    { key: 'html5',      name: 'HTML',        src: 'img/skills/html5.svg' },
    { key: 'css3',       name: 'CSS',         src: 'img/skills/css3.svg' },
    { key: 'javascript', name: 'JavaScript',  src: 'img/skills/javascript.svg' },
    { key: 'java',       name: 'Java',        src: 'img/skills/java.svg' },
    { key: 'spring',     name: 'Spring Boot', src: 'img/skills/spring.svg' },
    { key: 'mysql',      name: 'MySQL',       src: 'img/skills/mysql.svg' },
    { key: 'postgresql', name: 'PostgreSQL',  src: 'img/skills/postgresql.svg' },
    { key: 'github',     name: 'GitHub',      src: 'img/skills/github.svg' },
  ];

  // ---------------------------------------------------------------------------
  // Game State
  // ---------------------------------------------------------------------------
  const state = {
    openCards: [],
    isLocked: false,
    moves: 0,
    matches: 0,
    seconds: 0,
    timerId: null,
    hasStarted: false,
    hasWon: false,
    bestScore: loadBestScore(),
  };

  ui.best.textContent = state.bestScore || '–';

  // ---------------------------------------------------------------------------
  // Utility Functions
  // ---------------------------------------------------------------------------
  function loadBestScore() {
    try {
      return Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(score) {
    try {
      localStorage.setItem(STORAGE_KEY, String(score));
    } catch {
      // Ignore storage errors (e.g., private browsing)
    }
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function focusFirstCard() {
    const firstCard = ui.board.querySelector('.mg-card');
    firstCard?.focus({ preventScroll: true });
  }

  function setCardAriaLabel(card, status) {
    const number = card.dataset.index;
    const name = card.dataset.name;

    if (status === 'down') {
      card.setAttribute('aria-label', `Card ${number}, face down`);
    } else {
      const stateText = status === 'matched' ? 'matched' : 'face up';
      card.setAttribute('aria-label', `Card ${number}, ${name}, ${stateText}`);
    }
  }

  // ---------------------------------------------------------------------------
  // Timer Controls
  // ---------------------------------------------------------------------------
  function startTimer() {
    if (state.timerId || state.hasWon) return;

    state.timerId = setInterval(() => {
      state.seconds += 1;
      ui.time.textContent = `${state.seconds}s`;
    }, 1000);
  }

  function stopTimer() {
    clearInterval(state.timerId);
    state.timerId = null;
  }

  // ---------------------------------------------------------------------------
  // Core Game Logic
  // ---------------------------------------------------------------------------
  function createCardElement(cardData, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mg-card';
    button.dataset.k = cardData.key;
    button.dataset.name = cardData.name;
    button.dataset.index = String(index + 1);
    setCardAriaLabel(button, 'down');

    button.innerHTML = `
      <span class="mg-inner">
        <span class="mg-face mg-back" aria-hidden="true">?</span>
        <span class="mg-face mg-front" aria-hidden="true">
          <img src="${cardData.src}" alt="" width="40" height="40">
          <span>${cardData.name}</span>
        </span>
      </span>
    `;

    return button;
  }

  function resetGame() {
    stopTimer();

    Object.assign(state, {
      openCards: [],
      isLocked: false,
      moves: 0,
      matches: 0,
      seconds: 0,
      hasStarted: false,
      hasWon: false,
    });

    ui.moves.textContent = '0';
    ui.time.textContent = '0s';
    ui.overlay.hidden = true;

    const deck = shuffle([...CARDS, ...CARDS]);
    const fragment = document.createDocumentFragment();

    deck.forEach((cardData, index) => {
      fragment.appendChild(createCardElement(cardData, index));
    });

    ui.board.replaceChildren(fragment);
  }

  function handleWin() {
    state.hasWon = true;
    stopTimer();

    let message = `${state.moves} moves in ${state.seconds}s.`;

    if (!state.bestScore || state.moves < state.bestScore) {
      state.bestScore = state.moves;
      ui.best.textContent = String(state.bestScore);
      saveBestScore(state.bestScore);
      message += ' New best!';
    }

    ui.overlayText.textContent = message;

    setTimeout(() => {
      ui.overlay.hidden = false;
      ui.playAgainBtn?.focus({ preventScroll: true });
    }, WIN_OVERLAY_DELAY_MS);
  }

  function checkForMatch() {
    const [firstCard, secondCard] = state.openCards;
    const isMatch = firstCard.dataset.k === secondCard.dataset.k;

    if (isMatch) {
      [firstCard, secondCard].forEach((card) => {
        card.classList.remove('flipped');
        card.classList.add('matched');
        card.disabled = true;
        setCardAriaLabel(card, 'matched');
      });

      state.openCards = [];
      state.isLocked = false;
      state.matches += 1;

      if (state.matches === CARDS.length) {
        handleWin();
      }
      return;
    }

    setTimeout(() => {
      [firstCard, secondCard].forEach((card) => {
        card.classList.remove('flipped');
        setCardAriaLabel(card, 'down');
      });

      state.openCards = [];
      state.isLocked = false;
    }, FLIP_DELAY_MS);
  }

  function flipCard(card) {
    const isInvalid =
      state.isLocked ||
      card.classList.contains('flipped') ||
      card.classList.contains('matched');

    if (isInvalid) return;

    if (!state.hasStarted) {
      state.hasStarted = true;
      startTimer();
    }

    card.classList.add('flipped');
    setCardAriaLabel(card, 'up');
    state.openCards.push(card);

    if (state.openCards.length < 2) return;

    state.moves += 1;
    ui.moves.textContent = String(state.moves);
    state.isLocked = true;

    checkForMatch();
  }

  // ---------------------------------------------------------------------------
  // Panel Toggle
  // ---------------------------------------------------------------------------
  function setPanelOpen(isOpen) {
    ui.panel.classList.toggle('open', isOpen);
    ui.panel.inert = !isOpen;
    ui.playBtn.setAttribute('aria-expanded', String(isOpen));

    if (ui.playLabel) {
      ui.playLabel.textContent = isOpen ? 'Close game' : 'Play game';
    }

    if (!isOpen) {
      stopTimer();
      return;
    }

    if (state.hasStarted && !state.hasWon) {
      startTimer();
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      focusFirstCard();
      box.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, FOCUS_DELAY_MS);
  }

  // ---------------------------------------------------------------------------
  // Event Listeners
  // ---------------------------------------------------------------------------
  ui.board.addEventListener('click', (event) => {
    const card = event.target.closest('.mg-card');
    if (card) flipCard(card);
  });

  ui.restartBtn?.addEventListener('click', () => {
    resetGame();
    if (ui.panel.classList.contains('open')) focusFirstCard();
  });

  ui.playAgainBtn?.addEventListener('click', () => {
    resetGame();
    focusFirstCard();
  });

  ui.playBtn?.addEventListener('click', () => {
    const isCurrentlyOpen = ui.panel.classList.contains('open');
    setPanelOpen(!isCurrentlyOpen);
  });

  // Initialize game on load
  resetGame();
})();



})();