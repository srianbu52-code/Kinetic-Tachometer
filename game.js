(() => {
  const canvas = document.querySelector("#flywheel");
  const shell = document.querySelector(".game-shell");
  const stage = document.querySelector("#screen-stage");
  const machineSvg = document.querySelector("#machine-art");
  const machineBoard = document.querySelector(".machine-board");

  if (!(canvas instanceof HTMLCanvasElement) || !(shell instanceof HTMLElement) || !(stage instanceof HTMLElement) || !(machineSvg instanceof SVGSVGElement) || !(machineBoard instanceof HTMLElement)) {
    throw new Error("Kinetic Tachometer requires its game canvas, shell, screen stage, and machine illustration.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("This browser does not support the 2D canvas renderer.");
  }

  const TAU = Math.PI * 2;

  function gearPath(teeth, rootRadius, toothDepth) {
    const points = [];
    for (let i = 0; i < teeth * 4; i += 1) {
      const phase = i % 4;
      const radius = rootRadius + (phase === 1 || phase === 2 ? toothDepth : 0);
      const angle = (i / (teeth * 4)) * TAU - Math.PI / 2;
      points.push(`${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`);
    }
    return `M${points.join(" L")}Z`;
  }

  function radialTicks(count, innerRadius, outerRadius) {
    const paths = [];
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * TAU - Math.PI / 2;
      const inner = i % 6 === 0 ? innerRadius - 5 : innerRadius;
      const x1 = Math.cos(angle) * inner;
      const y1 = Math.sin(angle) * inner;
      const x2 = Math.cos(angle) * outerRadius;
      const y2 = Math.sin(angle) * outerRadius;
      paths.push(`M${x1} ${y1}L${x2} ${y2}`);
    }
    return paths.join("");
  }

  function boltDetails(count, radius) {
    return Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * TAU - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      return `<circle cx="${x}" cy="${y}" r="5" fill="#17202a" stroke="#d8ae5b" stroke-width="2"/><path d="M${x - 2} ${y}h4" stroke="#f4d18a" stroke-width="1"/>`;
    }).join("");
  }

  function setRequiredSvg(selector, attribute, value) {
    const element = machineSvg.querySelector(selector);
    if (!(element instanceof SVGElement)) {
      throw new Error(`Missing machine component: ${selector}`);
    }
    element.setAttribute(attribute, value);
  }

  function layoutMachine() {
    const stacked = window.matchMedia("(max-width: 560px)").matches;
    const layout = stacked
      ? {
          viewBox: "0 0 700 1000",
          left: "translate(350 260)",
          right: "translate(350 740)",
          coupling: "translate(350 500)",
          shaft: "M350 260V740",
          shaftHighlight: "M354 260V740",
          shaftCoupler: "M350 319V681",
          shaftCouplerHighlight: "M354 319V681",
          collarLeft: "translate(350 320)",
          collarRight: "translate(350 680)",
          rail: "M350 85V915",
          sparks: [[350, 405], [350, 595], [305, 455], [395, 545]],
        }
      : {
          viewBox: "0 0 1200 600",
          left: "translate(350 300)",
          right: "translate(850 300)",
          coupling: "translate(600 300)",
          shaft: "M350 300H850",
          shaftHighlight: "M350 296H850",
          shaftCoupler: "M409 300H791",
          shaftCouplerHighlight: "M409 296H791",
          collarLeft: "translate(410 300)",
          collarRight: "translate(790 300)",
          rail: "M176 300H1024",
          sparks: [[600, 205], [600, 395], [565, 255], [635, 345]],
        };

    machineSvg.setAttribute("viewBox", layout.viewBox);
    machineBoard.classList.toggle("is-stacked", stacked);
    setRequiredSvg("#wheel-left", "transform", layout.left);
    setRequiredSvg("#wheel-right", "transform", layout.right);
    setRequiredSvg("#coupling-gear", "transform", layout.coupling);
    setRequiredSvg("#machine-shaft", "d", layout.shaft);
    setRequiredSvg("#machine-shaft-highlight", "d", layout.shaftHighlight);
    setRequiredSvg("#machine-shaft-coupler", "d", layout.shaftCoupler);
    setRequiredSvg("#machine-shaft-coupler-light", "d", layout.shaftCouplerHighlight);
    setRequiredSvg("#shaft-collar-left", "transform", layout.collarLeft);
    setRequiredSvg("#shaft-collar-right", "transform", layout.collarRight);
    setRequiredSvg("#machine-rail", "d", layout.rail);
    setRequiredSvg("#machine-rail-light", "d", layout.rail);
    ["#wheel-teeth-left", "#wheel-teeth-right"].forEach((selector) => {
      setRequiredSvg(selector, "d", gearPath(48, 164, 10));
    });
    setRequiredSvg("#coupling-teeth", "d", gearPath(24, 78, 9));
    setRequiredSvg("#wheel-ticks-left", "d", radialTicks(72, 143, 157));
    setRequiredSvg("#wheel-ticks-right", "d", radialTicks(72, 143, 157));
    const leftBolts = machineSvg.querySelector("#wheel-bolts-left");
    const rightBolts = machineSvg.querySelector("#wheel-bolts-right");
    if (!leftBolts || !rightBolts) {
      throw new Error("The flywheel fastener mounts are missing.");
    }
    leftBolts.innerHTML = boltDetails(16, 153);
    rightBolts.innerHTML = boltDetails(16, 153);

    ["#machine-spark-top", "#machine-spark-bottom", "#machine-spark-left", "#machine-spark-right"].forEach((selector, index) => {
      const spark = machineSvg.querySelector(selector);
      const [x, y] = layout.sparks[index];
      if (!(spark instanceof SVGElement)) {
        throw new Error(`Missing machine spark: ${selector}`);
      }
      spark.setAttribute("cx", String(x));
      spark.setAttribute("cy", String(y));
    });
  }

  function drawGear(ctx, cx, cy, radius, teeth, toothDepth, color, lineWidth, rotation = 0) {
    ctx.beginPath();
    for (let i = 0; i < teeth * 4; i += 1) {
      const step = TAU / (teeth * 4);
      const phase = i % 4;
      const r = radius + (phase === 1 || phase === 2 ? toothDepth : 0);
      const angle = rotation + i * step - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function drawFlywheel() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.min(bounds.width, bounds.height);
    const pixelSize = Math.round(size * dpr);
    if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }

    const ctx = context;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const scale = size / 500;
    const s = (value) => value * scale;

    const aura = ctx.createRadialGradient(cx, cy, s(90), cx, cy, s(237));
    aura.addColorStop(0, "rgba(40, 130, 170, .11)");
    aura.addColorStop(.58, "rgba(36, 81, 117, .08)");
    aura.addColorStop(1, "rgba(24, 35, 54, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.shadowColor = "rgba(50, 199, 255, .44)";
    ctx.shadowBlur = s(15);
    ctx.strokeStyle = "rgba(60, 202, 255, .67)";
    ctx.lineWidth = s(1.2);
    ctx.beginPath();
    ctx.arc(cx, cy, s(219), -Math.PI * .83, Math.PI * .68);
    ctx.stroke();
    ctx.shadowColor = "rgba(159, 92, 255, .58)";
    ctx.strokeStyle = "rgba(164, 101, 255, .72)";
    ctx.beginPath();
    ctx.arc(cx, cy, s(219), Math.PI * .73, Math.PI * 1.12);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = "rgba(108, 154, 185, .2)";
    ctx.lineWidth = s(1);
    [228, 211, 191, 157].forEach((radius, index) => {
      ctx.beginPath();
      ctx.arc(cx, cy, s(radius), 0, TAU);
      ctx.stroke();
      if (index < 2) {
        ctx.beginPath();
        ctx.arc(cx, cy, s(radius + 4), 0, TAU);
        ctx.strokeStyle = "rgba(209, 171, 102, .16)";
        ctx.stroke();
        ctx.strokeStyle = "rgba(108, 154, 185, .2)";
      }
    });

    for (let i = 0; i < 96; i += 1) {
      const angle = (i / 96) * TAU - Math.PI / 2;
      const major = i % 8 === 0;
      const inner = s(major ? 196 : 201);
      const outer = s(major ? 210 : 206);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.strokeStyle = major ? "rgba(230, 183, 95, .78)" : "rgba(155, 181, 201, .37)";
      ctx.lineWidth = s(major ? 1.6 : .8);
      ctx.stroke();
    }

    ctx.save();
    ctx.shadowColor = "rgba(230, 183, 95, .29)";
    ctx.shadowBlur = s(13);
    drawGear(ctx, cx, cy, s(169), 48, s(8), "rgba(230, 183, 95, .84)", s(2.2), Math.PI / 48);
    ctx.restore();
    drawGear(ctx, cx, cy, s(157), 48, s(5), "rgba(115, 82, 43, .75)", s(1.1));

    ctx.save();
    const brass = ctx.createRadialGradient(cx - s(50), cy - s(65), s(15), cx, cy, s(150));
    brass.addColorStop(0, "rgba(116, 87, 47, .12)");
    brass.addColorStop(.7, "rgba(13, 20, 29, .62)");
    brass.addColorStop(1, "rgba(9, 14, 21, .94)");
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.arc(cx, cy, s(151), 0, TAU);
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * TAU - Math.PI / 2;
      const bx = cx + Math.cos(angle) * s(144);
      const by = cy + Math.sin(angle) * s(144);
      ctx.beginPath();
      ctx.arc(bx, by, s(4.3), 0, TAU);
      ctx.fillStyle = "#342d22";
      ctx.fill();
      ctx.strokeStyle = "rgba(230, 183, 95, .74)";
      ctx.lineWidth = s(1.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - s(2), by);
      ctx.lineTo(bx + s(2), by);
      ctx.strokeStyle = "rgba(230, 183, 95, .66)";
      ctx.stroke();
    }

    ctx.save();
    ctx.shadowColor = "rgba(230, 183, 95, .28)";
    ctx.shadowBlur = s(10);
    drawGear(ctx, cx, cy, s(116), 36, s(5), "rgba(187, 144, 71, .91)", s(2), Math.PI / 36);
    ctx.restore();

    ctx.strokeStyle = "rgba(106, 134, 154, .46)";
    ctx.lineWidth = s(1);
    [108, 91, 67, 55].forEach((radius) => {
      ctx.beginPath();
      ctx.arc(cx, cy, s(radius), 0, TAU);
      ctx.stroke();
    });

    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * TAU - Math.PI / 2;
      const innerR = s(57);
      const outerR = s(103);
      const x1 = cx + Math.cos(angle) * innerR;
      const y1 = cy + Math.sin(angle) * innerR;
      const x2 = cx + Math.cos(angle) * outerR;
      const y2 = cy + Math.sin(angle) * outerR;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = "rgba(197, 154, 79, .64)";
      ctx.lineWidth = s(7);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 223, 148, .48)";
      ctx.lineWidth = s(1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x2, y2, s(3), 0, TAU);
      ctx.fillStyle = "#d9b469";
      ctx.fill();
    }

    ctx.save();
    ctx.shadowColor = "rgba(69, 217, 255, .75)";
    ctx.shadowBlur = s(25);
    const core = ctx.createRadialGradient(cx - s(13), cy - s(18), s(2), cx, cy, s(48));
    core.addColorStop(0, "rgba(173, 238, 255, .98)");
    core.addColorStop(.22, "rgba(69, 217, 255, .9)");
    core.addColorStop(.58, "rgba(38, 108, 159, .78)");
    core.addColorStop(1, "rgba(30, 45, 70, .16)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, s(43), 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "rgba(183, 238, 255, .84)";
    ctx.lineWidth = s(1.4);
    ctx.beginPath();
    ctx.arc(cx, cy, s(48), 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, s(34), 0, TAU);
    ctx.strokeStyle = "rgba(132, 219, 255, .38)";
    ctx.stroke();

    const energyAngles = [-.78, .08, 2.42];
    energyAngles.forEach((angle, index) => {
      const x = cx + Math.cos(angle) * s(218);
      const y = cy + Math.sin(angle) * s(218);
      ctx.save();
      ctx.shadowColor = index === 1 ? "#ae75ff" : "#4bdfff";
      ctx.shadowBlur = s(14);
      ctx.beginPath();
      ctx.arc(x, y, s(3.2), 0, TAU);
      ctx.fillStyle = index === 1 ? "#d1a2ff" : "#a8f3ff";
      ctx.fill();
      ctx.restore();
    });

    ctx.strokeStyle = "rgba(255, 129, 73, .56)";
    ctx.lineWidth = s(1.5);
    ctx.beginPath();
    ctx.arc(cx, cy, s(179), Math.PI * .84, Math.PI * 1.05);
    ctx.stroke();
  }

  const resizeObserver = new ResizeObserver(drawFlywheel);
  resizeObserver.observe(canvas);
  const machineResizeObserver = new ResizeObserver(layoutMachine);
  machineResizeObserver.observe(machineBoard);
  window.addEventListener("resize", () => {
    drawFlywheel();
    layoutMachine();
  });
  layoutMachine();
  drawFlywheel();

  const screens = Array.from(stage.querySelectorAll(".screen"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const settings = { motion: !reducedMotion, particles: true };

  function applySettings() {
    shell.classList.toggle("motion-off", !settings.motion);
    shell.classList.toggle("motion-user-enabled", settings.motion && reducedMotion);
    shell.classList.toggle("effects-off", !settings.particles);
    if (settings.motion && document.querySelector("#screen-machine")?.classList.contains("is-active")) {
      machineSvg.unpauseAnimations();
    } else {
      machineSvg.pauseAnimations();
    }
    for (const [name, enabled] of Object.entries(settings)) {
      const toggle = stage.querySelector(`[data-setting="${name}"]`);
      if (!(toggle instanceof HTMLButtonElement)) continue;
      toggle.setAttribute("aria-pressed", String(enabled));
      const value = toggle.querySelector("b");
      if (value) value.textContent = enabled ? "ON" : "OFF";
    }
  }

  function showScreen(name) {
    const next = document.querySelector(`#screen-${name}`);
    if (!(next instanceof HTMLElement) || !screens.includes(next)) {
      throw new Error(`Unknown Kinetic Tachometer screen: ${name}`);
    }

    for (const screen of screens) {
      const active = screen === next;
      screen.classList.toggle("is-active", active);
      screen.setAttribute("aria-hidden", String(!active));
      screen.inert = !active;
    }
    if (name === "machine" && settings.motion) machineSvg.unpauseAnimations();
    else machineSvg.pauseAnimations();

    const heading = next.querySelector("h1, h2");
    if (heading instanceof HTMLElement) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  function returnToMenu() {
    showScreen("menu");
  }

  stage.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("[data-screen], [data-action], [data-setting]");
    if (!(control instanceof HTMLButtonElement)) return;

    const screenName = control.dataset.screen;
    if (screenName) {
      showScreen(screenName);
      return;
    }

    if (control.dataset.action === "home") {
      returnToMenu();
      return;
    }

    const settingName = control.dataset.setting;
    if (settingName === "motion" || settingName === "particles") {
      settings[settingName] = !settings[settingName];
      control.setAttribute("aria-pressed", String(settings[settingName]));
      const value = control.querySelector("b");
      if (value) value.textContent = settings[settingName] ? "ON" : "OFF";
      applySettings();

      const status = stage.querySelector(".settings-note");
      if (status) status.textContent = `${settingName === "motion" ? "FLYWHEEL MOTION" : "ENERGY PARTICLES"} ${settings[settingName] ? "ENABLED" : "DISABLED"}.`;
    }
  });

  document.querySelector(".landing-header .brand")?.addEventListener("click", (event) => {
    event.preventDefault();
    returnToMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !document.querySelector("#screen-menu")?.classList.contains("is-active")) {
      returnToMenu();
    }
  });

  applySettings();
  for (const screen of screens) {
    screen.inert = !screen.classList.contains("is-active");
  }
})();
