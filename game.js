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
  const machineScreen = stage.querySelector("#screen-machine");
  const leftRotor = machineSvg.querySelector("#wheel-left .machine-rotor");
  const rightRotor = machineSvg.querySelector("#wheel-right .machine-rotor");
  const idlerRotor = machineSvg.querySelector("#coupling-gear .idler-rotor");
  const rpmReadout = stage.querySelector("#machine-rpm");
  const targetRpmReadout = stage.querySelector("#machine-target-rpm");
  const rpmMeter = stage.querySelector(".machine-rpm-track");
  const rpmFill = stage.querySelector("#machine-rpm-fill");
  const overallStateReadout = stage.querySelector("#machine-overall-state");
  const overallStateLabel = stage.querySelector("#machine-overall-label");
  const machineAlert = stage.querySelector("#machine-alert");
  const machineAlertDetail = machineAlert?.querySelector("small");
  const selectedActionReadout = stage.querySelector("#selected-action");
  const feedbackReadout = stage.querySelector("#control-feedback");
  const feedbackText = stage.querySelector("#control-feedback b");
  const controlButtons = Array.from(stage.querySelectorAll(".crank-control"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const settings = { motion: !reducedMotion, particles: true };
  const RPM_LIMITS = { min: 0, max: 480, safeMin: 120, safeMax: 300, warning: 360, redline: 420 };
  const ACTION_COOLDOWN_MS = 480;
  const ACCELERATION_STEP_RPM = 80;
  const PRESSURE_RELEASE_STEP_RPM = 110;
  const VISUAL_DEGREES_PER_RPM_SECOND = 0.75;
  const flywheelSpeed = { leftRPM: 0, rightRPM: 0, targetRPM: 0 };
  const rotorAngle = { left: 0, right: 0, idler: 0 };
  let actionLocked = false;
  let stabilizing = false;
  let machineFrameId = 0;
  let previousFrameTime = 0;
  let cooldownTimer = 0;
  let effectTimer = 0;
  let pressTimer = 0;

  function getGauge(letter) {
    const prefix = `gauge-${letter}`;
    const root = stage.querySelector(`#${prefix}`);
    const dial = root?.querySelector(".tachometer-dial");
    const needle = stage.querySelector(`#${prefix}-needle`);
    const track = stage.querySelector(`#${prefix}-track`);
    const idleZone = stage.querySelector(`#${prefix}-idle-zone`);
    const safeZone = stage.querySelector(`#${prefix}-safe-zone`);
    const warningZone = stage.querySelector(`#${prefix}-warning-zone`);
    const criticalZone = stage.querySelector(`#${prefix}-critical-zone`);
    const minorTicks = stage.querySelector(`#${prefix}-minor-ticks`);
    const majorTicks = stage.querySelector(`#${prefix}-major-ticks`);
    const labels = stage.querySelector(`#${prefix}-labels`);
    const rpmReadout = stage.querySelector(`#${prefix}-rpm`);
    const status = stage.querySelector(`#${prefix}-status`);
    const statusLabel = status?.querySelector("b");
    if (!(root instanceof HTMLElement) ||
        !(dial instanceof SVGSVGElement) ||
        !(needle instanceof SVGGElement) ||
        !(track instanceof SVGPathElement) ||
        !(idleZone instanceof SVGPathElement) ||
        !(safeZone instanceof SVGPathElement) ||
        !(warningZone instanceof SVGPathElement) ||
        !(criticalZone instanceof SVGPathElement) ||
        !(minorTicks instanceof SVGGElement) ||
        !(majorTicks instanceof SVGGElement) ||
        !(labels instanceof SVGGElement) ||
        !(rpmReadout instanceof HTMLElement) ||
        !(status instanceof HTMLElement) ||
        !(statusLabel instanceof HTMLElement)) {
      throw new Error(`Kinetic Tachometer is missing the Flywheel ${letter.toUpperCase()} gauge components.`);
    }
    return { root, dial, needle, track, idleZone, safeZone, warningZone, criticalZone, minorTicks, majorTicks, labels, rpmReadout, status, statusLabel };
  }

  const gauges = { left: getGauge("a"), right: getGauge("b") };

  if (!(machineScreen instanceof HTMLElement) ||
      !(leftRotor instanceof SVGGElement) ||
      !(rightRotor instanceof SVGGElement) ||
      !(idlerRotor instanceof SVGGElement) ||
      !(rpmReadout instanceof HTMLElement) ||
      !(targetRpmReadout instanceof HTMLElement) ||
      !(rpmMeter instanceof HTMLElement) ||
      !(rpmFill instanceof HTMLElement) ||
      !(overallStateReadout instanceof HTMLElement) ||
      !(overallStateLabel instanceof HTMLElement) ||
      !(machineAlert instanceof HTMLElement) ||
      !(machineAlertDetail instanceof HTMLElement) ||
      !(selectedActionReadout instanceof HTMLElement) ||
      !(feedbackReadout instanceof HTMLElement) ||
      !(feedbackText instanceof HTMLElement) ||
      controlButtons.length !== 3) {
    throw new Error("Kinetic Tachometer is missing one or more crank controls or speed readouts.");
  }

  function formatRpm(value) {
    return String(Math.round(value)).padStart(3, "0");
  }

  function updateText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function gaugeAngle(rpm) {
    return -135 + (Math.max(RPM_LIMITS.min, Math.min(RPM_LIMITS.max, rpm)) / RPM_LIMITS.max) * 270;
  }

  function gaugePoint(rpm, radius) {
    const angle = gaugeAngle(rpm) * (Math.PI / 180);
    return {
      x: 100 + Math.cos(angle) * radius,
      y: 100 + Math.sin(angle) * radius,
    };
  }

  function gaugeArc(startRPM, endRPM, radius) {
    const start = gaugePoint(startRPM, radius);
    const end = gaugePoint(endRPM, radius);
    const largeArc = endRPM - startRPM > RPM_LIMITS.max * (180 / 270) ? 1 : 0;
    return `M${start.x.toFixed(2)} ${start.y.toFixed(2)}A${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  }

  function initializeGauge(gauge) {
    gauge.track.setAttribute("d", gaugeArc(RPM_LIMITS.min, RPM_LIMITS.max, 77));
    gauge.idleZone.setAttribute("d", gaugeArc(RPM_LIMITS.min, RPM_LIMITS.safeMin, 77));
    gauge.safeZone.setAttribute("d", gaugeArc(RPM_LIMITS.safeMin, RPM_LIMITS.safeMax, 77));
    gauge.warningZone.setAttribute("d", gaugeArc(RPM_LIMITS.safeMax, RPM_LIMITS.redline, 77));
    gauge.criticalZone.setAttribute("d", gaugeArc(RPM_LIMITS.redline, RPM_LIMITS.max, 77));

    const tickPath = (major) => {
      const segments = [];
      for (let rpm = RPM_LIMITS.min; rpm <= RPM_LIMITS.max; rpm += 10) {
        const isMajor = rpm % 60 === 0;
        if (isMajor !== major) continue;
        const inner = gaugePoint(rpm, isMajor ? 65 : 69);
        const outer = gaugePoint(rpm, 74);
        segments.push(`M${inner.x.toFixed(2)} ${inner.y.toFixed(2)}L${outer.x.toFixed(2)} ${outer.y.toFixed(2)}`);
      }
      return segments.join("");
    };
    for (const [group, isMajor] of [[gauge.minorTicks, false], [gauge.majorTicks, true]]) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", tickPath(isMajor));
      group.replaceChildren(path);
    }

    for (const rpm of [0, 120, 240, 360, 480]) {
      const point = gaugePoint(rpm, 56);
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", point.x.toFixed(2));
      label.setAttribute("y", (point.y + 3).toFixed(2));
      label.textContent = String(rpm);
      gauge.labels.append(label);
    }
  }

  initializeGauge(gauges.left);
  initializeGauge(gauges.right);

  function renderGauge(gauge, rpm) {
    const boundedRPM = Math.max(RPM_LIMITS.min, Math.min(RPM_LIMITS.max, rpm));
    gauge.needle.setAttribute("transform", `rotate(${gaugeAngle(boundedRPM).toFixed(2)} 100 100)`);
    updateText(gauge.rpmReadout, formatRpm(boundedRPM));

    const zone = boundedRPM >= RPM_LIMITS.redline
      ? "critical"
      : boundedRPM >= RPM_LIMITS.safeMax
        ? "warning"
        : boundedRPM >= RPM_LIMITS.safeMin
          ? "safe"
          : "idle";
    if (gauge.root.dataset.zone !== zone) gauge.root.dataset.zone = zone;

    const state = boundedRPM >= RPM_LIMITS.redline
      ? ["critical", "OVERLOAD"]
      : boundedRPM >= RPM_LIMITS.warning
        ? ["warning", "REDLINE APPROACH"]
        : boundedRPM > RPM_LIMITS.safeMax
          ? ["warning", "WARNING"]
          : boundedRPM >= RPM_LIMITS.safeMin
            ? ["safe", "SAFE"]
            : boundedRPM > RPM_LIMITS.min
              ? ["idle", "LOW SPEED"]
              : ["idle", "IDLE"];
    if (gauge.status.dataset.state !== state[0]) gauge.status.dataset.state = state[0];
    updateText(gauge.statusLabel, state[1]);
    gauge.dial.setAttribute("aria-valuenow", String(Math.round(boundedRPM)));
    gauge.dial.setAttribute("aria-valuetext", `${formatRpm(boundedRPM)} RPM, ${state[1].toLowerCase()}`);
  }

  function renderMachineState() {
    const averageRpm = (flywheelSpeed.leftRPM + flywheelSpeed.rightRPM) / 2;
    const currentText = formatRpm(averageRpm);
    const targetText = formatRpm(flywheelSpeed.targetRPM);
    updateText(rpmReadout, currentText);
    updateText(targetRpmReadout, targetText);
    renderGauge(gauges.left, flywheelSpeed.leftRPM);
    renderGauge(gauges.right, flywheelSpeed.rightRPM);

    const progress = averageRpm / RPM_LIMITS.max;
    rpmFill.style.transform = `scaleX(${progress})`;
    rpmMeter.setAttribute("aria-valuenow", String(Math.round(averageRpm)));
    rpmMeter.setAttribute("aria-valuetext", `${currentText} RPM`);

    const targetDifference = flywheelSpeed.targetRPM - averageRpm;
    const peakRpm = Math.max(flywheelSpeed.leftRPM, flywheelSpeed.rightRPM);
    const overloadedWheels = [
      flywheelSpeed.leftRPM >= RPM_LIMITS.redline ? "FLYWHEEL A" : "",
      flywheelSpeed.rightRPM >= RPM_LIMITS.redline ? "FLYWHEEL B" : "",
    ].filter(Boolean);
    const stateLabel = peakRpm >= RPM_LIMITS.redline
      ? "OVERLOAD"
      : peakRpm >= RPM_LIMITS.warning
        ? "REDLINE APPROACH"
        : stabilizing && Math.abs(targetDifference) > 3
          ? "STABILIZING"
          : averageRpm > RPM_LIMITS.safeMax
            ? "HIGH PRESSURE"
            : targetDifference < -3
              ? "VENTING"
              : targetDifference > 3
                ? "ACCELERATING"
                : averageRpm >= RPM_LIMITS.safeMin
                  ? "STABLE"
                  : averageRpm > RPM_LIMITS.min
                    ? "LOW POWER"
                    : "STANDBY";
    const stateTone = stateLabel === "OVERLOAD" ? "overload"
      : stateLabel === "REDLINE APPROACH" || stateLabel === "HIGH PRESSURE" ? "warning"
        : stateLabel === "STABLE" ? "stable"
          : stateLabel === "STANDBY" || stateLabel === "LOW POWER" ? "standby"
            : "active";
    if (overallStateReadout.dataset.state !== stateTone) overallStateReadout.dataset.state = stateTone;
    updateText(overallStateLabel, stateLabel);
    machineAlert.hidden = overloadedWheels.length === 0;
    if (overloadedWheels.length > 0) {
      updateText(machineAlertDetail, `${overloadedWheels.join(" + ")} // REDLINE ${RPM_LIMITS.redline} RPM`);
    }

    if (stabilizing &&
        Math.abs(flywheelSpeed.leftRPM - flywheelSpeed.targetRPM) < 1 &&
        Math.abs(flywheelSpeed.rightRPM - flywheelSpeed.targetRPM) < 1) {
      updateText(feedbackText, "SAFE RANGE REACHED");
      feedbackReadout.dataset.tone = "blue";
      stabilizing = false;
    }

  }

  function updateRotors(deltaSeconds) {
    const leftSpeed = flywheelSpeed.leftRPM * VISUAL_DEGREES_PER_RPM_SECOND;
    const rightSpeed = flywheelSpeed.rightRPM * VISUAL_DEGREES_PER_RPM_SECOND;
    const sharedSpeed = (flywheelSpeed.leftRPM + flywheelSpeed.rightRPM) / 2;
    rotorAngle.left = (rotorAngle.left + leftSpeed * deltaSeconds) % 360;
    rotorAngle.right = (rotorAngle.right + rightSpeed * deltaSeconds) % 360;
    rotorAngle.idler = (rotorAngle.idler - sharedSpeed * VISUAL_DEGREES_PER_RPM_SECOND * 2 * deltaSeconds) % 360;
    leftRotor.setAttribute("transform", `rotate(${rotorAngle.left.toFixed(2)})`);
    rightRotor.setAttribute("transform", `rotate(${rotorAngle.right.toFixed(2)})`);
    idlerRotor.setAttribute("transform", `rotate(${rotorAngle.idler.toFixed(2)})`);
  }

  function runMachineFrame(timestamp) {
    machineFrameId = 0;
    if (!machineScreen.classList.contains("is-active")) return;

    const deltaSeconds = previousFrameTime === 0 ? 0 : Math.min((timestamp - previousFrameTime) / 1000, 0.05);
    previousFrameTime = timestamp;
    const blend = 1 - Math.exp(-deltaSeconds / 0.9);
    flywheelSpeed.leftRPM += (flywheelSpeed.targetRPM - flywheelSpeed.leftRPM) * blend;
    flywheelSpeed.rightRPM += (flywheelSpeed.targetRPM - flywheelSpeed.rightRPM) * blend;
    flywheelSpeed.leftRPM = Math.max(RPM_LIMITS.min, Math.min(RPM_LIMITS.max, flywheelSpeed.leftRPM));
    flywheelSpeed.rightRPM = Math.max(RPM_LIMITS.min, Math.min(RPM_LIMITS.max, flywheelSpeed.rightRPM));

    if (settings.motion && deltaSeconds > 0) updateRotors(deltaSeconds);
    renderMachineState();
    machineFrameId = window.requestAnimationFrame(runMachineFrame);
  }

  function startMachineLoop() {
    if (machineFrameId) window.cancelAnimationFrame(machineFrameId);
    previousFrameTime = 0;
    machineFrameId = window.requestAnimationFrame(runMachineFrame);
  }

  function stopMachineLoop() {
    if (machineFrameId) window.cancelAnimationFrame(machineFrameId);
    machineFrameId = 0;
    previousFrameTime = 0;
  }

  function activateControl(action) {
    if (!machineScreen.classList.contains("is-active") || actionLocked) return;
    const button = controlButtons.find((control) => control.dataset.control === action);
    if (!(button instanceof HTMLButtonElement) || button.disabled) return;

    let message = "";
    let tone = "gold";
    stabilizing = false;

    if (action === "accelerate") {
      flywheelSpeed.targetRPM = Math.min(RPM_LIMITS.max, flywheelSpeed.targetRPM + ACCELERATION_STEP_RPM);
      message = `SPEED INCREASED · TARGET ${formatRpm(flywheelSpeed.targetRPM)} RPM`;
      tone = "blue";
    } else if (action === "stabilize") {
      const currentRpm = (flywheelSpeed.leftRPM + flywheelSpeed.rightRPM) / 2;
      flywheelSpeed.targetRPM = currentRpm < RPM_LIMITS.safeMin
        ? RPM_LIMITS.safeMin
        : currentRpm > RPM_LIMITS.safeMax
          ? RPM_LIMITS.safeMax
          : Math.round(currentRpm);
      message = `STABILIZING · SAFE BAND ${RPM_LIMITS.safeMin}—${RPM_LIMITS.safeMax} RPM`;
      tone = "blue";
      stabilizing = true;
    } else if (action === "release") {
      flywheelSpeed.targetRPM = Math.max(RPM_LIMITS.min, flywheelSpeed.targetRPM - PRESSURE_RELEASE_STEP_RPM);
      message = `PRESSURE RELEASED · TARGET ${formatRpm(flywheelSpeed.targetRPM)} RPM`;
      tone = "violet";
    } else {
      return;
    }

    const label = button.querySelector("strong");
    updateText(selectedActionReadout, label ? label.textContent.trim() : action.toUpperCase());
    for (const control of controlButtons) {
      const selected = control === button;
      control.setAttribute("aria-pressed", String(selected));
      control.classList.remove("is-pressed");
    }
    button.classList.add("is-pressed");
    if (pressTimer) window.clearTimeout(pressTimer);
    pressTimer = window.setTimeout(() => {
      button.classList.remove("is-pressed");
      pressTimer = 0;
    }, 170);
    updateText(feedbackText, message);
    feedbackReadout.dataset.tone = tone;

    machineBoard.classList.remove("is-accelerating", "is-stabilizing", "is-releasing");
    machineBoard.classList.add(`is-${action === "release" ? "releasing" : action}`);
    if (effectTimer) window.clearTimeout(effectTimer);
    effectTimer = window.setTimeout(() => {
      machineBoard.classList.remove("is-accelerating", "is-stabilizing", "is-releasing");
      effectTimer = 0;
    }, 850);

    actionLocked = true;
    updateControlAvailability();
    if (cooldownTimer) window.clearTimeout(cooldownTimer);
    cooldownTimer = window.setTimeout(() => {
      actionLocked = false;
      cooldownTimer = 0;
      updateControlAvailability();
    }, ACTION_COOLDOWN_MS);
    renderMachineState();
  }

  function updateControlAvailability() {
    for (const button of controlButtons) {
      const atUpperLimit = button.dataset.control === "accelerate" && flywheelSpeed.targetRPM >= RPM_LIMITS.max;
      const atLowerLimit = button.dataset.control === "release" && flywheelSpeed.targetRPM <= RPM_LIMITS.min;
      button.disabled = actionLocked || atUpperLimit || atLowerLimit;
    }
  }

  function applySettings() {
    shell.classList.toggle("motion-off", !settings.motion);
    shell.classList.toggle("motion-user-enabled", settings.motion && reducedMotion);
    shell.classList.toggle("effects-off", !settings.particles);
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
    if (name === "machine") startMachineLoop();
    else stopMachineLoop();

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
    const control = event.target.closest("[data-screen], [data-action], [data-setting], [data-control]");
    if (!(control instanceof HTMLButtonElement)) return;

    if (control.dataset.control) {
      activateControl(control.dataset.control);
      return;
    }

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
      return;
    }

    if (event.repeat || !machineScreen.classList.contains("is-active")) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select"))) return;
    const action = { a: "accelerate", s: "stabilize", d: "release" }[event.key.toLowerCase()];
    if (action) {
      event.preventDefault();
      activateControl(action);
    }
  });

  applySettings();
  renderMachineState();
  updateControlAvailability();
  for (const screen of screens) {
    screen.inert = !screen.classList.contains("is-active");
  }
})();
