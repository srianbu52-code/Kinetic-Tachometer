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
  let lastMachineLayoutKey = "";
  let lastFlywheelDrawSize = 0;
  let lastFlywheelDrawDpr = 0;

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
    const triad = machineBoard.dataset.level === "3" ||
      machineBoard.dataset.level === "4" ||
      machineBoard.dataset.level === "5";
    const layoutKey = `${triad ? "triad" : "twin"}-${stacked ? "stacked" : "wide"}`;
    if (layoutKey === lastMachineLayoutKey) return;
    lastMachineLayoutKey = layoutKey;
    const layout = triad
      ? stacked
        ? {
            viewBox: "0 0 700 1100",
            left: "translate(350 185)",
            centerUse: "translate(-350 -185)",
            center: "translate(350 550)",
            right: "translate(350 915)",
            coupling: "translate(350 367)",
            secondaryCoupling: "translate(350 732)",
            shaft: "M350 185V915",
            shaftHighlight: "M354 185V915",
            shaftCoupler: "M350 244V491M350 609V856",
            shaftCouplerHighlight: "M354 244V491M354 609V856",
            collarLeft: "translate(350 245)",
            collarRight: "translate(350 855)",
            rail: "M350 25V1075",
            sparks: [[350, 460], [350, 640], [305, 505], [395, 595]],
            windStreams: [
              "M48 100C168 72 258 104 350 124S532 176 652 132",
              "M48 1000C168 1028 258 996 350 976S532 924 652 968",
              "M110 176C58 255 58 365 110 438",
              "M590 662C642 735 642 845 590 924",
            ],
            windParticles: [
              "M122 146h18", "M552 430h14", "M78 476h22",
              "M597 575h14", "M127 866h17", "M550 928h18",
            ],
            windTurbines: ["translate(90 550)", "translate(610 550)"],
            gravitySupports: ["translate(350 185)", "translate(350 550)", "translate(350 915)"],
          }
        : {
            viewBox: "0 0 1200 600",
            left: "translate(200 300)",
            centerUse: "translate(-200 -300)",
            center: "translate(600 300)",
            right: "translate(1000 300)",
            coupling: "translate(400 300)",
            secondaryCoupling: "translate(800 300)",
            shaft: "M200 300H1000",
            shaftHighlight: "M200 296H1000",
            shaftCoupler: "M259 300H541 M659 300H941",
            shaftCouplerHighlight: "M259 296H541 M659 296H941",
            collarLeft: "translate(260 300)",
            collarRight: "translate(940 300)",
            rail: "M26 300H1174",
            sparks: [[600, 205], [600, 395], [565, 255], [635, 345]],
            windStreams: [
              "M68 104C208 56 334 82 458 120S720 166 854 111S1038 60 1132 105",
              "M68 496C208 544 334 518 458 480S720 434 854 489S1038 540 1132 495",
              "M104 207C44 251 44 349 104 393",
              "M1096 207C1156 251 1156 349 1096 393",
            ],
            windParticles: [
              "M126 146h18", "M254 456h14", "M482 92h22",
              "M706 508h13", "M977 148h17", "M1050 455h18",
            ],
            windTurbines: ["translate(100 300)", "translate(1100 300)"],
            gravitySupports: ["translate(200 300)", "translate(600 300)", "translate(1000 300)"],
          }
      : stacked
      ? {
          viewBox: "0 0 700 1000",
          left: "translate(350 260)",
          centerUse: "translate(-350 -260)",
          center: "translate(350 500)",
          right: "translate(350 740)",
          coupling: "translate(350 500)",
          secondaryCoupling: "translate(350 500)",
          shaft: "M350 260V740",
          shaftHighlight: "M354 260V740",
          shaftCoupler: "M350 319V681",
          shaftCouplerHighlight: "M354 319V681",
          collarLeft: "translate(350 320)",
          collarRight: "translate(350 680)",
          rail: "M350 85V915",
          sparks: [[350, 405], [350, 595], [305, 455], [395, 545]],
          windStreams: [
            "M54 108C168 54 270 82 350 112S532 166 646 102",
            "M54 892C168 946 270 918 350 888S532 834 646 898",
            "M112 154C45 230 48 350 111 421",
            "M588 579C655 654 652 774 589 846",
          ],
          windParticles: [
            "M122 146h18", "M552 430h14", "M78 476h22",
            "M597 575h14", "M127 866h17", "M550 928h18",
          ],
          windTurbines: ["translate(90 500)", "translate(610 500)"],
          gravitySupports: ["translate(350 260)", "translate(350 740)"],
        }
      : {
          viewBox: "0 0 1200 600",
          left: "translate(350 300)",
          centerUse: "translate(-350 -300)",
          center: "translate(600 300)",
          right: "translate(850 300)",
          coupling: "translate(600 300)",
          secondaryCoupling: "translate(600 300)",
          shaft: "M350 300H850",
          shaftHighlight: "M350 296H850",
          shaftCoupler: "M409 300H791",
          shaftCouplerHighlight: "M409 296H791",
          collarLeft: "translate(410 300)",
          collarRight: "translate(790 300)",
          rail: "M176 300H1024",
          sparks: [[600, 205], [600, 395], [565, 255], [635, 345]],
          windStreams: [
            "M68 104C208 56 334 82 458 120S720 166 854 111S1038 60 1132 105",
            "M68 496C208 544 334 518 458 480S720 434 854 489S1038 540 1132 495",
            "M104 207C44 251 44 349 104 393",
            "M1096 207C1156 251 1156 349 1096 393",
          ],
          windParticles: [
            "M126 146h18", "M254 456h14", "M482 92h22",
            "M706 508h13", "M977 148h17", "M1050 455h18",
          ],
          windTurbines: ["translate(100 300)", "translate(1100 300)"],
          gravitySupports: ["translate(350 300)", "translate(850 300)"],
        };

    machineSvg.setAttribute("viewBox", layout.viewBox);
    machineSvg.dataset.level = machineBoard.dataset.level || "2";
    machineBoard.classList.toggle("is-stacked", stacked);
    setRequiredSvg("#wheel-left", "transform", layout.left);
    setRequiredSvg("#wheel-center", "transform", layout.center);
    setRequiredSvg("#wheel-center-use", "transform", layout.centerUse);
    setRequiredSvg("#wheel-right", "transform", layout.right);
    setRequiredSvg("#coupling-gear", "transform", layout.coupling);
    setRequiredSvg("#coupling-gear-secondary", "transform", layout.secondaryCoupling);
    setRequiredSvg("#machine-shaft", "d", layout.shaft);
    setRequiredSvg("#machine-shaft-highlight", "d", layout.shaftHighlight);
    setRequiredSvg("#machine-shaft-coupler", "d", layout.shaftCoupler);
    setRequiredSvg("#machine-shaft-coupler-light", "d", layout.shaftCouplerHighlight);
    setRequiredSvg("#shaft-collar-left", "transform", layout.collarLeft);
    setRequiredSvg("#shaft-collar-right", "transform", layout.collarRight);
    setRequiredSvg("#machine-rail", "d", layout.rail);
    setRequiredSvg("#machine-rail-light", "d", layout.rail);
    ["#wind-stream-top", "#wind-stream-bottom", "#wind-stream-left", "#wind-stream-right"].forEach((selector, index) => {
      setRequiredSvg(selector, "d", layout.windStreams[index]);
    });
    layout.windParticles.forEach((path, index) => {
      setRequiredSvg(`#wind-particle-${index + 1}`, "d", path);
    });
    setRequiredSvg("#wind-turbine-left", "transform", layout.windTurbines[0]);
    setRequiredSvg("#wind-turbine-right", "transform", layout.windTurbines[1]);
    setRequiredSvg("#gravity-support-a", "transform", layout.gravitySupports[0]);
    setRequiredSvg("#gravity-support-b", "transform", layout.gravitySupports[1]);
    setRequiredSvg("#gravity-support-c", "transform", layout.gravitySupports[2] || layout.gravitySupports[1]);
    ["#wheel-teeth-left", "#wheel-teeth-right"].forEach((selector) => {
      setRequiredSvg(selector, "d", gearPath(48, 164, 10));
    });
    setRequiredSvg("#coupling-teeth", "d", gearPath(24, 78, 9));
    setRequiredSvg("#coupling-teeth-secondary", "d", gearPath(24, 78, 9));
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
    if (
      size === lastFlywheelDrawSize &&
      dpr === lastFlywheelDrawDpr &&
      canvas.width === pixelSize &&
      canvas.height === pixelSize
    ) return;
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
    lastFlywheelDrawSize = size;
    lastFlywheelDrawDpr = dpr;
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
  const machineShell = machineScreen?.querySelector(".machine-shell");
  const machineLevelReadout = stage.querySelector("#machine-level-label");
  const machineModeReadout = stage.querySelector("#machine-mode-label");
  const machineTitleReadout = stage.querySelector("#machine-screen-title");
  const machineArtTitleReadout = stage.querySelector("#machine-art-title");
  const machineArtDescriptionReadout = stage.querySelector("#machine-art-description");
  const machineBoardCaption = stage.querySelector("#machine-board-caption-text");
  const machineSafeRangeReadout = stage.querySelector("#machine-safe-range");
  const briefingTitle = stage.querySelector("#briefing-title");
  const briefingVisualLabel = stage.querySelector("#briefing-visual-label");
  const briefingKicker = stage.querySelector("#briefing-kicker");
  const briefingEyebrow = stage.querySelector("#briefing-eyebrow");
  const briefingSubtitle = stage.querySelector("#briefing-subtitle");
  const briefingDescription = stage.querySelector("#briefing-description");
  const briefingConditions = stage.querySelector("#briefing-conditions");
  const briefingLevel = stage.querySelector("#briefing-level");
  const briefingObjective = stage.querySelector("#briefing-objective");
  const briefingCondition = stage.querySelector("#briefing-condition");
  const briefingLaunchButton = stage.querySelector("#briefing-launch");
  const briefingLaunchLabel = briefingLaunchButton?.querySelector("span");
  const instructionsHomeButton = stage.querySelector("#instructions-home");
  const instructionsReturnButton = stage.querySelector("#instructions-return");
  const levelThreeCard = stage.querySelector(".level-card[aria-label^='Sector 03']");
  const levelThreeStatus = stage.querySelector("#level-three-status");
  const levelThreeDescription = stage.querySelector("#level-three-description");
  const levelThreeLock = stage.querySelector("#level-three-lock");
  const levelThreeOpenButton = stage.querySelector("#level-three-open");
  const levelFourCard = stage.querySelector("#level-four-card");
  const levelFourStatus = stage.querySelector("#level-four-status");
  const levelFourDescription = stage.querySelector("#level-four-description");
  const levelFourLock = stage.querySelector("#level-four-lock");
  const levelFourOpenButton = stage.querySelector("#level-four-open");
  const levelFiveCard = stage.querySelector("#level-five-card");
  const levelFiveStatus = stage.querySelector("#level-five-status");
  const levelFiveDescription = stage.querySelector("#level-five-description");
  const levelFiveLock = stage.querySelector("#level-five-lock");
  const levelFiveOpenButton = stage.querySelector("#level-five-open");
  const levelsKicker = stage.querySelector("#levels-kicker");
  const levelsAvailableCount = stage.querySelector("#levels-available-count");
  const leftRotor = machineSvg.querySelector("#wheel-left .machine-rotor");
  const centerRotor = machineSvg.querySelector("#wheel-center-rotor");
  const rightRotor = machineSvg.querySelector("#wheel-right .machine-rotor");
  const idlerRotor = machineSvg.querySelector("#coupling-gear .idler-rotor");
  const secondaryIdlerRotor = machineSvg.querySelector("#idler-rotor-secondary");
  const windStreams = machineSvg.querySelector("#machine-wind-streams");
  const windTurbineLeft = machineSvg.querySelector("#wind-turbine-left-rotor");
  const windTurbineRight = machineSvg.querySelector("#wind-turbine-right-rotor");
  const gravityFrame = machineSvg.querySelector(".machine-frame");
  const gravitySupportAxes = Array.from(machineSvg.querySelectorAll(".gravity-support-axis"));
  const rpmReadout = stage.querySelector("#machine-rpm");
  const machineSyncReadout = stage.querySelector("#machine-sync-status");
  const machineCenterLabel = stage.querySelector("#machine-label-center");
  const machineRightLabel = stage.querySelector("#machine-label-right");
  const machineRightLabelDetail = stage.querySelector("#machine-label-right-detail");
  const couplingRatioReadout = stage.querySelector("#machine-coupling-ratio");
  const gravityWidget = stage.querySelector("#gravity-system");
  const gravityArrow = stage.querySelector("#gravity-arrow");
  const gravityDirectionReadout = stage.querySelector("#gravity-direction");
  const gravityCounterReadout = stage.querySelector("#gravity-counter");
  const gravityFeedbackReadout = stage.querySelector("#gravity-feedback");
  const windWidget = stage.querySelector("#wind-system");
  const windConditionReadout = stage.querySelector("#wind-condition-label");
  const windPhaseTimeReadout = stage.querySelector("#wind-phase-time");
  const windMeter = stage.querySelector("#wind-meter");
  const windMeterFill = stage.querySelector("#wind-meter-fill");
  const windIntensityReadout = stage.querySelector("#wind-intensity");
  const windWarningReadout = stage.querySelector("#wind-warning");
  const rpmMeter = stage.querySelector(".machine-rpm-track");
  const rpmFill = stage.querySelector("#machine-rpm-fill");
  const overallStateReadout = stage.querySelector("#machine-overall-state");
  const overallStateLabel = stage.querySelector("#machine-overall-label");
  const machineAlert = stage.querySelector("#machine-alert");
  const machineAlertLabel = machineAlert?.querySelector("b");
  const machineAlertDetail = machineAlert?.querySelector("small");
  const controlEyebrow = stage.querySelector(".control-eyebrow");
  const selectedActionReadout = stage.querySelector("#selected-action");
  const feedbackReadout = stage.querySelector("#control-feedback");
  const feedbackText = stage.querySelector("#control-feedback b");
  const controlButtons = Array.from(stage.querySelectorAll(".crank-control"));
  const stabilizerButton = controlButtons.find((button) => button.dataset.control === "stabilize");
  const stabilizerCycleLabel = stage.querySelector("#stabilizer-cycle-label");
  const stabilizerCycleProgress = stage.querySelector("#stabilizer-cycle-progress");
  const stabilizerCycleFill = stage.querySelector("#stabilizer-cycle-fill");
  const tutorialHud = stage.querySelector("#tutorial-hud");
  const tutorialStepIndex = stage.querySelector("#tutorial-step-index");
  const tutorialStepName = stage.querySelector("#tutorial-step-name");
  const tutorialNextButton = stage.querySelector("#tutorial-next");
  const tutorialSkipButton = stage.querySelector("#tutorial-skip");
  const survivalHud = stage.querySelector("#survival-hud");
  const survivalTrack = stage.querySelector("#survival-track");
  const survivalFill = stage.querySelector("#survival-fill");
  const survivalLabel = stage.querySelector(".survival-label");
  const survivalTimeReadout = stage.querySelector("#survival-time");
  const survivalStateReadout = stage.querySelector("#survival-state");
  const levelResult = stage.querySelector("#level-result");
  const levelResultCard = levelResult?.querySelector(".level-result-card");
  const pauseButton = stage.querySelector("#machine-pause");
  const pauseOverlay = stage.querySelector("#level-pause");
  const pauseResumeButton = stage.querySelector("#pause-resume");
  const levelResultKicker = stage.querySelector("#level-result-kicker");
  const levelResultTitle = stage.querySelector("#level-result-title");
  const levelResultMessage = stage.querySelector("#level-result-message");
  const resultStars = stage.querySelector("#result-stars");
  const levelResultScore = stage.querySelector("#level-result-score");
  const levelResultBonus = stage.querySelector("#level-result-bonus");
  const resultRetryButton = stage.querySelector("#result-retry");
  const resultNextButton = stage.querySelector("#result-next");
  const resultMenuButton = stage.querySelector("#result-main-menu");
  const levelsNotice = stage.querySelector("#levels-notice");
  const achievementGrid = stage.querySelector("#achievement-grid");
  const achievementProgressCount = stage.querySelector("#achievement-progress-count");
  const levelProgressCount = stage.querySelector("#level-progress-count");
  const levelProgressTrack = stage.querySelector("#level-progress-track");
  const levelProgressFill = stage.querySelector("#level-progress-fill");
  const levelProgressGrid = stage.querySelector("#level-progress-grid");
  const achievementToast = stage.querySelector("#achievement-toast");
  const achievementToastTitle = stage.querySelector("#achievement-toast-title");
  const achievementToastDetail = stage.querySelector("#achievement-toast-detail");
  const achievementToastReward = stage.querySelector("#achievement-toast-reward");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const settings = { motion: !reducedMotion, particles: true, music: true, soundEffects: true };
  const audio = createAudioSystem(settings);
  const RPM_LIMITS = { min: 0, max: 480, warning: 360, stall: 50 };
  const LEVEL_ONE_SURVIVAL_SECONDS = 30;
  const LEVEL_TWO_SURVIVAL_SECONDS = 45;
  const LEVEL_THREE_SURVIVAL_SECONDS = 60;
  const LEVEL_FOUR_SURVIVAL_SECONDS = 75;
  const LEVEL_FIVE_SURVIVAL_SECONDS = 90;
  const TUTORIAL_STEPS = [
    { name: "UNDERSTAND THE MACHINE" },
    { name: "LEARN ACCELERATION" },
    { name: "RPM DRIFT? S ONCE · SAFE-RPM CORRECTION · 8 SEC" },
    { name: "LEARN PRESSURE RELEASE" },
  ];
  const GRAVITY_ACTIONS_PER_SHIFT = 5;
  const GRAVITY_DIRECTIONS = [
    { key: "down", label: "DOWN", rotation: 0, bearingLoad: 0.8 },
    { key: "left", label: "LEFT", rotation: 90, bearingLoad: 2.4 },
    { key: "up", label: "UP", rotation: 180, bearingLoad: 3.6 },
    { key: "right", label: "RIGHT", rotation: 270, bearingLoad: 2.4 },
  ];
  const WHEEL_LIMITS = {
    left: { safeMin: 120, safeMax: 300, redline: 420 },
    right: { safeMin: 120, safeMax: 300, redline: 420 },
    center: { safeMin: 120, safeMax: 300, redline: 420 },
  };
  const PROGRESS_STORAGE_KEY = "kinetic-tachometer-progress-v1";
  const ACHIEVEMENT_BONUS_POINTS = 1000;
  const ACHIEVEMENTS = [
    { id: "perfect-sync", name: "PERFECT SYNC", description: "Complete a level without any flywheel leaving its safe RPM band.", glyph: "✧", qualifies: () => levelRun.perfectSync },
    { id: "wind-tamer", name: "WIND TAMER", description: "Complete a level after riding out a strong gust or wind trap.", glyph: "ϟ", qualifies: () => levelRun.survivedDifficultWind },
    { id: "gravity-master", name: "GRAVITY MASTER", description: "Complete a level after surviving at least two gravity rotations.", glyph: "◉", qualifies: () => levelRun.gravityRotations >= 2 },
    { id: "zero-stall", name: "ZERO STALL", description: "Complete a level without a flywheel stalling during the safe-hold run.", glyph: "⟲", qualifies: () => !levelRun.stallOccurred },
    { id: "mechanical-genius", name: "MECHANICAL GENIUS", description: "Complete a level with a base score of 10,000 points or higher.", glyph: "✦", qualifies: (score) => score >= 10000 },
  ];

  function createAudioSystem(preferences) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    const voices = new Set();
    const lastSoundTimes = new Map();
    let audioContext = null;
    let masterGain = null;
    let musicBus = null;
    let soundBus = null;
    let userInteracted = false;
    let resumePending = false;
    let musicSources = [];
    let musicNoteTimer = 0;
    let musicRun = 0;
    let musicStep = 0;
    let pageVisible = document.visibilityState === "visible";
    let machineActive = false;
    let machineLoop = null;
    let activeSoundVoices = 0;
    let lastMachinePitchUpdate = 0;
    let overloadWarningActive = false;
    let stallWarningActive = false;
    let gravityWarningActive = false;

    function initialize() {
      if (!AudioContextConstructor) return false;
      if (audioContext) return true;

      audioContext = new AudioContextConstructor();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.76;
      musicBus = audioContext.createGain();
      musicBus.gain.value = 0;
      soundBus = audioContext.createGain();
      soundBus.gain.value = 0.68;
      musicBus.connect(masterGain);
      soundBus.connect(masterGain);
      masterGain.connect(audioContext.destination);
      return true;
    }

    function removeVoice(voice) {
      voices.delete(voice);
      if (voice.isSoundEffect) activeSoundVoices = Math.max(0, activeSoundVoices - 1);
      voice.source.disconnect();
      voice.envelope.disconnect();
      for (const node of voice.extraNodes) node.disconnect();
    }

    function trackVoice(source, envelope, bus, extraNodes = []) {
      const voice = { source, envelope, extraNodes, bus, isSoundEffect: bus === soundBus };
      voices.add(voice);
      if (voice.isSoundEffect) activeSoundVoices += 1;
      source.addEventListener("ended", () => removeVoice(voice), { once: true });
      return voice;
    }

    function stopVoicesForBus(bus) {
      for (const voice of [...voices]) {
        if (voice.bus !== bus) continue;
        voice.source.stop();
      }
    }

    function canPlaySound(key, cooldownSeconds) {
      if (
        !audioContext ||
        audioContext.state !== "running" ||
        !userInteracted ||
        !pageVisible ||
        !preferences.soundEffects ||
        activeSoundVoices >= 4
      ) return false;

      const now = audioContext.currentTime;
      if (now - (lastSoundTimes.get(key) ?? -Infinity) < cooldownSeconds) return false;
      lastSoundTimes.set(key, now);
      return true;
    }

    function playTone(key, frequency, endFrequency, duration, volume, waveform, cooldownSeconds, bus = soundBus) {
      if (!pageVisible || !audioContext || audioContext.state !== "running") return false;
      if (bus === soundBus && !canPlaySound(key, cooldownSeconds)) return false;
      if (bus === musicBus && (!userInteracted || !preferences.music)) return false;

      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.035, duration * 0.2));
      envelope.gain.setValueAtTime(volume, now + duration * 0.55);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(bus);
      trackVoice(oscillator, envelope, bus);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.01);
      return true;
    }

    function playNoise(key, duration, startCutoff, endCutoff, volume, cooldownSeconds) {
      if (!audioContext || !canPlaySound(key, cooldownSeconds)) return false;
      const now = audioContext.currentTime;
      const frameCount = Math.ceil(audioContext.sampleRate * duration);
      const buffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < frameCount; index += 1) {
        samples[index] = Math.random() * 2 - 1;
      }

      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const envelope = audioContext.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(startCutoff, now);
      filter.frequency.exponentialRampToValueAtTime(endCutoff, now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.05, duration * 0.2));
      envelope.gain.setValueAtTime(volume, now + duration * 0.42);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(soundBus);
      trackVoice(source, envelope, soundBus, [filter]);
      source.start(now);
      source.stop(now + duration + 0.01);
      return true;
    }

    function stopMusic() {
      musicRun += 1;
      if (musicNoteTimer) window.clearTimeout(musicNoteTimer);
      musicNoteTimer = 0;
      if (musicBus && audioContext) {
        musicBus.gain.cancelScheduledValues(audioContext.currentTime);
        musicBus.gain.setValueAtTime(0, audioContext.currentTime);
        stopVoicesForBus(musicBus);
      }
      for (const { source, envelope } of musicSources) {
        source.stop();
        source.disconnect();
        envelope.disconnect();
      }
      musicSources = [];
    }

    function scheduleMusicNote(run) {
      if (run !== musicRun || !preferences.music || audioContext?.state !== "running") return;
      const melody = [110, 164.81, 220, 196, 146.83, 220, 246.94, 164.81];
      const frequency = melody[musicStep % melody.length];
      playTone(`music-${run}-${musicStep}`, frequency, frequency * 1.08, 0.82, 0.045, "sine", 0, musicBus);
      musicStep += 1;
      musicNoteTimer = window.setTimeout(() => scheduleMusicNote(run), 1750);
    }

    function startMusic() {
      if (!userInteracted || !preferences.music || musicSources.length || audioContext?.state !== "running") return;
      const now = audioContext.currentTime;
      musicBus.gain.cancelScheduledValues(now);
      musicBus.gain.setTargetAtTime(0.32, now, 0.8);
      for (const [frequency, waveform, volume] of [
        [55, "sine", 0.18],
        [82.41, "triangle", 0.055],
      ]) {
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        oscillator.type = waveform;
        oscillator.frequency.value = frequency;
        envelope.gain.value = volume;
        oscillator.connect(envelope);
        envelope.connect(musicBus);
        oscillator.start(now);
        musicSources.push({ source: oscillator, envelope });
      }
      musicStep = 0;
      musicRun += 1;
      scheduleMusicNote(musicRun);
    }

    function stopMachineLoop() {
      if (!machineLoop) return;
      for (const oscillator of machineLoop.oscillators) {
        oscillator.stop();
        oscillator.disconnect();
      }
      machineLoop.filter.disconnect();
      machineLoop.envelope.disconnect();
      machineLoop = null;
    }

    function startMachineLoop() {
      if (!pageVisible || !machineActive || !userInteracted || !preferences.soundEffects || machineLoop || audioContext?.state !== "running") return;
      const filter = audioContext.createBiquadFilter();
      const envelope = audioContext.createGain();
      const spindle = audioContext.createOscillator();
      const bearing = audioContext.createOscillator();
      filter.type = "lowpass";
      filter.frequency.value = 700;
      envelope.gain.value = 0.11;
      spindle.type = "sawtooth";
      bearing.type = "sine";
      spindle.frequency.value = 55;
      bearing.frequency.value = 34;
      spindle.connect(filter);
      bearing.connect(filter);
      filter.connect(envelope);
      envelope.connect(soundBus);
      spindle.start();
      bearing.start();
      machineLoop = {
        oscillators: [spindle, bearing],
        filter,
        envelope,
        nextGearTick: audioContext.currentTime + 0.7,
      };
    }

    function syncPlayback() {
      if (!pageVisible || !userInteracted || !initialize()) return;
      if (audioContext.state !== "running") {
        if (resumePending) return;
        resumePending = true;
        audioContext.resume().then(() => {
          resumePending = false;
          if (audioContext.state === "running") syncPlayback();
          else console.warn("Kinetic Tachometer audio remains suspended by the browser.");
        }).catch((error) => {
          resumePending = false;
          console.error("Kinetic Tachometer audio could not resume.", error);
        });
        return;
      }
      if (preferences.music) startMusic();
      else stopMusic();
      if (machineActive && preferences.soundEffects) startMachineLoop();
      else {
        stopMachineLoop();
        if (!preferences.soundEffects) stopVoicesForBus(soundBus);
      }
    }

    function unlock() {
      userInteracted = true;
      syncPlayback();
    }

    function setPageVisible(visible) {
      pageVisible = visible;
      if (!visible) {
        stopMusic();
        stopMachineLoop();
        if (audioContext?.state === "running") {
          audioContext.suspend().catch((error) => {
            console.error("Kinetic Tachometer audio could not suspend.", error);
          });
        }
        return;
      }
      syncPlayback();
    }

    function playEffect(name) {
      if (name === "accelerate") {
        playTone(name, 245, 465, 0.18, 0.065, "triangle", 0.16);
      } else if (name === "stabilize") {
        playTone(name, 430, 590, 0.26, 0.048, "sine", 0.18);
      } else if (name === "release") {
        playNoise(name, 0.3, 1000, 170, 0.04, 0.18);
      } else if (name === "overload") {
        playTone(name, 680, 390, 0.28, 0.085, "sawtooth", 1.8);
      } else if (name === "stall") {
        playTone(name, 170, 78, 0.36, 0.075, "triangle", 1.8);
      } else if (name === "gravity-warning") {
        playTone(name, 540, 780, 0.2, 0.045, "sine", 1);
      } else if (name === "gravity-shift") {
        playTone(name, 150, 360, 0.42, 0.07, "triangle", 0.7);
        playNoise(`${name}-field`, 0.38, 250, 850, 0.025, 0.7);
      } else if (name === "wind-gust") {
        playNoise(name, 0.58, 700, 180, 0.035, 1.5);
      } else if (name === "wind-lull") {
        playNoise(name, 0.48, 350, 75, 0.028, 1.5);
      } else if (name === "gear-tick") {
        playTone(name, 310, 185, 0.055, 0.022, "triangle", 0.8);
      } else if (name === "complete") {
        for (const [index, frequency] of [392, 523.25, 659.25].entries()) {
          playTone(`${name}-${index}`, frequency, frequency * 1.04, 0.58, 0.055, "sine", 2);
        }
      } else if (name === "game-over") {
        playTone(name, 245, 82, 0.72, 0.075, "triangle", 2);
      }
    }

    function updateMachine(rpms) {
      if (!pageVisible || !machineActive || !preferences.soundEffects || !audioContext || audioContext.state !== "running") return;
      startMachineLoop();
      if (!machineLoop) return;
      const now = audioContext.currentTime;
      const averageRPM = rpms.reduce((sum, rpm) => sum + rpm, 0) / Math.max(1, rpms.length);
      if (now - lastMachinePitchUpdate >= 0.12) {
        const rotationFrequency = 42 + averageRPM * 0.72;
        machineLoop.oscillators[0].frequency.setTargetAtTime(rotationFrequency, now, 0.1);
        machineLoop.oscillators[1].frequency.setTargetAtTime(rotationFrequency * 0.62, now, 0.1);
        lastMachinePitchUpdate = now;
      }
      if (now >= machineLoop.nextGearTick) {
        playEffect("gear-tick");
        machineLoop.nextGearTick = now + 0.95;
      }
    }

    function updateWarnings(mode, rpms, safeMaximums, gravityActionCount, hasBeenDriven, stallThreshold) {
      if (!machineActive || mode === "tutorial" || mode === "inactive") return;
      const inPlay = mode === "await-safe" || mode === "survival";
      if (!inPlay) return;

      const overloaded = rpms.some((rpm, index) => rpm >= safeMaximums[index]);
      if (overloaded && !overloadWarningActive) playEffect("overload");
      if (overloaded) overloadWarningActive = true;
      else if (rpms.every((rpm, index) => rpm < safeMaximums[index] - 18)) overloadWarningActive = false;

      const stalling = hasBeenDriven && rpms.some((rpm) => rpm <= stallThreshold + 18);
      if (stalling && !stallWarningActive) playEffect("stall");
      if (stalling) stallWarningActive = true;
      else if (rpms.every((rpm) => rpm > stallThreshold + 38)) stallWarningActive = false;

      if (gravityActionCount === 4 && !gravityWarningActive) playEffect("gravity-warning");
      gravityWarningActive = gravityActionCount === 4;
    }

    function resetGameplay() {
      overloadWarningActive = false;
      stallWarningActive = false;
      gravityWarningActive = false;
      lastMachinePitchUpdate = 0;
    }

    return {
      unlock,
      sync: syncPlayback,
      setPageVisible,
      setMachineActive(active) {
        machineActive = active;
        syncPlayback();
      },
      resetGameplay,
      updateMachine,
      updateWarnings,
      playControl: playEffect,
      playWind(phase) {
        if (phase === "gust") playEffect("wind-gust");
        if (phase === "lull") playEffect("wind-lull");
      },
      playGravityShift() {
        playEffect("gravity-shift");
      },
      playOutcome(completed) {
        playEffect(completed ? "complete" : "game-over");
      },
    };
  }
  const LEVEL_CONFIGS = {
    1: {
      id: 1,
      title: "THE FIRST ROTATION",
      modeLabel: "TRAINING MODE",
      survivalSeconds: LEVEL_ONE_SURVIVAL_SECONDS,
      wheelLimits: WHEEL_LIMITS,
      rangeGraceSeconds: 1.25,
      stallFailSeconds: 5,
      redlineFailSeconds: 0.75,
      scoreBase: 5000,
      actionPenalty: 75,
      breakPenalty: 650,
      threeStarActions: 24,
      twoStarActions: 36,
      twoStarBreaks: 2,
      wind: {
        fixed: true,
        resistanceMultiplier: 1,
        resistanceSensitivity: 0,
      },
    },
    2: {
      id: 2,
      title: "GEAR PRESSURE",
      modeLabel: "WIND TEST",
      survivalSeconds: LEVEL_TWO_SURVIVAL_SECONDS,
      wheelLimits: {
        left: { safeMin: 180, safeMax: 310, redline: 420 },
        right: { safeMin: 200, safeMax: 330, redline: 420 },
      },
      rangeGraceSeconds: 1.5,
      stallFailSeconds: 6,
      redlineFailSeconds: 1.5,
      scoreBase: 7500,
      actionPenalty: 100,
      breakPenalty: 800,
      threeStarActions: 32,
      twoStarActions: 48,
      twoStarBreaks: 2,
      wind: {
        fixed: false,
        durations: {
          normal: 10,
          "gust-warning": 2,
          gust: 6,
          "lull-warning": 2,
          lull: 6,
          recovering: 4,
        },
        minimumNormalDuration: 7,
        initialGustIntensity: 0.68,
        gustIncreasePerCycle: 0.07,
        initialLullIntensity: 0.16,
        lullDecreasePerCycle: 0.025,
        resistanceMultiplier: 1.3,
        resistanceSensitivity: 0.45,
      },
    },
    3: {
      id: 3,
      title: "THE WIND TRAP",
      modeLabel: "TRIPLE-DRIVE WIND TRAP",
      survivalSeconds: LEVEL_THREE_SURVIVAL_SECONDS,
      wheelLimits: {
        left: { safeMin: 205, safeMax: 325, redline: 420 },
        center: { safeMin: 180, safeMax: 300, redline: 420 },
        right: { safeMin: 225, safeMax: 345, redline: 420 },
      },
      rangeGraceSeconds: 1.65,
      stallFailSeconds: 7,
      redlineFailSeconds: 1.75,
      scoreBase: 11000,
      actionPenalty: 115,
      breakPenalty: 900,
      threeStarActions: 42,
      twoStarActions: 60,
      twoStarBreaks: 2,
      wind: {
        fixed: false,
        intensityRampPerSecond: 0.25,
        durations: {
          normal: 9,
          "gust-warning": 3,
          gust: 8,
          "lull-warning": 3,
          lull: 10,
          recovering: 5,
          "trap-warning": 4,
          "wind-trap": 8,
        },
        minimumNormalDuration: 7,
        initialGustIntensity: 0.78,
        gustIncreasePerCycle: 0.04,
        initialLullIntensity: 0.12,
        lullDecreasePerCycle: 0.01,
        resistanceMultiplier: 1.45,
        resistanceSensitivity: 0.55,
      },
    },
    4: {
      id: 4,
      title: "GRAVITY SHIFT",
      modeLabel: "ROTATING GRAVITY CHAMBER",
      survivalSeconds: LEVEL_FOUR_SURVIVAL_SECONDS,
      wheelLimits: {
        left: { safeMin: 210, safeMax: 330, redline: 420 },
        center: { safeMin: 190, safeMax: 310, redline: 420 },
        right: { safeMin: 220, safeMax: 340, redline: 420 },
      },
      rangeGraceSeconds: 1.65,
      stallFailSeconds: 7,
      redlineFailSeconds: 1.75,
      scoreBase: 14000,
      actionPenalty: 120,
      breakPenalty: 900,
      threeStarActions: 48,
      twoStarActions: 68,
      twoStarBreaks: 2,
      wind: {
        fixed: false,
        accelerationMultiplier: 0.52,
        intensityRampPerSecond: 0.24,
        durations: {
          normal: 8,
          "gust-warning": 3,
          gust: 7,
          "lull-warning": 3,
          lull: 9,
          recovering: 5,
        },
        minimumNormalDuration: 6,
        initialGustIntensity: 0.82,
        gustIncreasePerCycle: 0.025,
        initialLullIntensity: 0.1,
        lullDecreasePerCycle: 0.01,
        resistanceMultiplier: 1.45,
        resistanceSensitivity: 0.55,
      },
    },
    5: {
      id: 5,
      title: "THE KINETIC CORE",
      modeLabel: "FINAL CORE OVERDRIVE",
      survivalSeconds: LEVEL_FIVE_SURVIVAL_SECONDS,
      wheelLimits: {
        left: { safeMin: 230, safeMax: 340, redline: 420 },
        center: { safeMin: 215, safeMax: 325, redline: 420 },
        right: { safeMin: 245, safeMax: 355, redline: 420 },
      },
      rangeGraceSeconds: 1.5,
      stallFailSeconds: 6,
      redlineFailSeconds: 1.75,
      scoreBase: 18000,
      actionPenalty: 135,
      breakPenalty: 1100,
      threeStarActions: 60,
      twoStarActions: 86,
      twoStarBreaks: 2,
      wind: {
        fixed: false,
        accelerationMultiplier: 0.56,
        intensityRampPerSecond: 0.42,
        pressureIncreasePerCycle: 0.075,
        maximumPressureIncrease: 0.3,
        couplingLossPerCycle: 0.08,
        minimumCouplingGain: 0.7,
        durations: {
          normal: 7,
          "gust-warning": 2,
          gust: 6,
          "lull-warning": 1.5,
          lull: 5,
          recovering: 3,
        },
        minimumNormalDuration: 5,
        initialGustIntensity: 0.92,
        gustIncreasePerCycle: 0.015,
        initialLullIntensity: 0.08,
        lullDecreasePerCycle: 0.005,
        resistanceMultiplier: 1.55,
        resistanceSensitivity: 0.62,
      },
    },
  };
  const WIND_NORMAL_INTENSITY = 1 / 3;
  const WIND_MAX_INPUT_RPM_PER_SECOND = 108;
  const WIND_INTENSITY_RAMP_PER_SECOND = 0.45;
  const WIND_PHASE_DURATIONS = {
    normal: 10,
    "gust-warning": 2,
    gust: 8,
    "lull-warning": 2,
    lull: 8,
    recovering: 5,
  };
  const MACHINE_STATE_TONES = {
    OVERLOAD: "overload",
    "REDLINE APPROACH": "warning",
    "HIGH PRESSURE": "warning",
    "STALL RISK": "warning",
    STALLED: "stall",
    STABLE: "stable",
    STANDBY: "standby",
    COASTING: "coasting",
  };
  const COUPLING_RATIO = 1;
  const ACTION_COOLDOWN_MS = 480;
  const ACCELERATION_STEP_RPM = 80;
  const DRIVE_DELIVERY_RPM_PER_SECOND = 200;
  const MAX_DRIVE_IMPULSE_RPM = 480;
  const PRESSURE_RELEASE_SECONDS_PER_ACTION = 1;
  const MAX_PRESSURE_RELEASE_SECONDS = 2.5;
  const PRESSURE_BRAKE_RPM_PER_SECOND = 150;
  const COUPLING_GAIN = 1.1;
  const STABILIZATION_GAIN = 1.3;
  const MAX_STABILIZATION_RPM_PER_SECOND = 160;
  const STABILIZATION_DURATION_SECONDS = 8;
  const STABILIZER_ENGAGEMENT_MARGIN_RPM = 60;
  const BEARING_DRAG_BASE_RPM_PER_SECOND = 2;
  const BEARING_DRAG_FACTOR = 0.06;
  const PHYSICS_STEP_SECONDS = 1 / 120;
  const MAX_FRAME_DELTA_SECONDS = 0.1;
  const VISUAL_DEGREES_PER_RPM_SECOND = 0.75;
  const flywheelSpeed = { leftRPM: 0, centerRPM: 0, rightRPM: 0 };
  const physics = {
    accumulatorSeconds: 0,
    driveImpulseRPM: 0,
    pressureReleaseSeconds: 0,
    stabilizing: false,
    stabilizationTargetRPM: 0,
    stabilizationSecondsRemaining: 0,
    hasBeenDriven: false,
  };
  const wind = {
    phase: "normal",
    phaseElapsedSeconds: 0,
    intensity: WIND_NORMAL_INTENSITY,
    recoveryStartIntensity: 0,
    streamOffset: 0,
    turbineAngle: 0,
  };
  const gravity = {
    directionIndex: 0,
    actionCount: 0,
    isShifting: false,
    feedback: "FIELD STABLE",
  };
  const levelRun = {
    id: 0,
    mode: "inactive",
    tutorialStep: 1,
    windHintsShown: { gust: false, lull: false, trap: false },
    eventHint: "",
    eventHintTone: "blue",
    eventHintUntil: 0,
    safeSeconds: 0,
    outOfRangeSeconds: 0,
    rangeBreakRecorded: false,
    rangeBreaks: 0,
    stallSeconds: 0,
    redlineSeconds: 0,
    acceptedActions: 0,
    score: 0,
    stars: 0,
    failureReason: "",
    windCycles: 0,
    perfectSync: true,
    survivedDifficultWind: false,
    gravityRotations: 0,
    stallOccurred: false,
    bonusPoints: 0,
  };
  const progress = loadProgress();
  const rotorAngle = { left: 0, center: 0, right: 0, idler: 0, secondaryIdler: 0 };
  let actionLocked = false;
  let isPaused = false;
  let pageVisible = document.visibilityState === "visible";
  let machineFrameId = 0;
  let previousFrameTime = 0;
  let cooldownTimer = 0;
  let effectTimer = 0;
  let pressTimer = 0;
  let gravityEffectTimer = 0;
  let gravityFeedbackTimer = 0;
  let achievementToastTimer = 0;
  const achievementToastQueue = [];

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
    const limitReadout = root.querySelector(".gauge-limit b");
    if (!(limitReadout instanceof HTMLElement)) {
      throw new Error(`Kinetic Tachometer is missing the Flywheel ${letter.toUpperCase()} safe RPM limit.`);
    }
    return { root, dial, needle, track, idleZone, safeZone, warningZone, criticalZone, minorTicks, majorTicks, labels, rpmReadout, status, statusLabel, limitReadout };
  }

  const gauges = { left: getGauge("a"), right: getGauge("b"), third: getGauge("c") };

  if (!(machineScreen instanceof HTMLElement) ||
      !(machineShell instanceof HTMLElement) ||
      !(machineLevelReadout instanceof HTMLElement) ||
      !(machineModeReadout instanceof HTMLElement) ||
      !(machineTitleReadout instanceof HTMLElement) ||
      !(machineArtTitleReadout instanceof SVGElement) ||
      !(machineArtDescriptionReadout instanceof SVGElement) ||
      !(machineBoardCaption instanceof HTMLElement) ||
      !(machineSafeRangeReadout instanceof HTMLElement) ||
      !(briefingTitle instanceof HTMLElement) ||
      !(briefingVisualLabel instanceof HTMLElement) ||
      !(briefingKicker instanceof HTMLElement) ||
      !(briefingEyebrow instanceof HTMLElement) ||
      !(briefingSubtitle instanceof HTMLElement) ||
      !(briefingDescription instanceof HTMLElement) ||
      !(briefingConditions instanceof HTMLElement) ||
      !(briefingLevel instanceof HTMLElement) ||
      !(briefingObjective instanceof HTMLElement) ||
      !(briefingCondition instanceof HTMLElement) ||
      !(briefingLaunchButton instanceof HTMLButtonElement) ||
      !(briefingLaunchLabel instanceof HTMLElement) ||
      !(instructionsHomeButton instanceof HTMLButtonElement) ||
      !(instructionsReturnButton instanceof HTMLButtonElement) ||
      !(levelThreeCard instanceof HTMLElement) ||
      !(levelThreeStatus instanceof HTMLElement) ||
      !(levelThreeDescription instanceof HTMLElement) ||
      !(levelThreeLock instanceof HTMLElement) ||
      !(levelThreeOpenButton instanceof HTMLButtonElement) ||
      !(levelFourCard instanceof HTMLElement) ||
      !(levelFourStatus instanceof HTMLElement) ||
      !(levelFourDescription instanceof HTMLElement) ||
      !(levelFourLock instanceof HTMLElement) ||
      !(levelFourOpenButton instanceof HTMLButtonElement) ||
      !(levelFiveCard instanceof HTMLElement) ||
      !(levelFiveStatus instanceof HTMLElement) ||
      !(levelFiveDescription instanceof HTMLElement) ||
      !(levelFiveLock instanceof HTMLElement) ||
      !(levelFiveOpenButton instanceof HTMLButtonElement) ||
      !(levelsKicker instanceof HTMLElement) ||
      !(levelsAvailableCount instanceof HTMLElement) ||
      !(leftRotor instanceof SVGGElement) ||
      !(centerRotor instanceof SVGGElement) ||
      !(rightRotor instanceof SVGGElement) ||
      !(idlerRotor instanceof SVGGElement) ||
      !(secondaryIdlerRotor instanceof SVGGElement) ||
      !(windStreams instanceof SVGGElement) ||
      !(windTurbineLeft instanceof SVGGElement) ||
      !(windTurbineRight instanceof SVGGElement) ||
      !(gravityFrame instanceof SVGGElement) ||
      gravitySupportAxes.length !== 3 ||
      gravitySupportAxes.some((support) => !(support instanceof SVGGElement)) ||
      !(rpmReadout instanceof HTMLElement) ||
      !(machineSyncReadout instanceof HTMLElement) ||
      !(machineCenterLabel instanceof HTMLElement) ||
      !(machineRightLabel instanceof HTMLElement) ||
      !(machineRightLabelDetail instanceof HTMLElement) ||
      !(couplingRatioReadout instanceof HTMLElement) ||
      !(gravityWidget instanceof HTMLElement) ||
      !(gravityArrow instanceof SVGPathElement) ||
      !(gravityDirectionReadout instanceof HTMLElement) ||
      !(gravityCounterReadout instanceof HTMLElement) ||
      !(gravityFeedbackReadout instanceof HTMLElement) ||
      !(windWidget instanceof HTMLElement) ||
      !(windConditionReadout instanceof HTMLElement) ||
      !(windPhaseTimeReadout instanceof HTMLElement) ||
      !(windMeter instanceof HTMLElement) ||
      !(windMeterFill instanceof HTMLElement) ||
      !(windIntensityReadout instanceof HTMLElement) ||
      !(windWarningReadout instanceof HTMLElement) ||
      !(rpmMeter instanceof HTMLElement) ||
      !(rpmFill instanceof HTMLElement) ||
      !(overallStateReadout instanceof HTMLElement) ||
      !(overallStateLabel instanceof HTMLElement) ||
      !(machineAlert instanceof HTMLElement) ||
      !(machineAlertLabel instanceof HTMLElement) ||
      !(machineAlertDetail instanceof HTMLElement) ||
      !(controlEyebrow instanceof HTMLElement) ||
      !(selectedActionReadout instanceof HTMLElement) ||
      !(feedbackReadout instanceof HTMLElement) ||
      !(feedbackText instanceof HTMLElement) ||
      !(tutorialHud instanceof HTMLElement) ||
      !(tutorialStepIndex instanceof HTMLElement) ||
      !(tutorialStepName instanceof HTMLElement) ||
      !(tutorialNextButton instanceof HTMLButtonElement) ||
      !(tutorialSkipButton instanceof HTMLButtonElement) ||
      !(survivalHud instanceof HTMLElement) ||
      !(survivalTrack instanceof HTMLElement) ||
      !(survivalFill instanceof HTMLElement) ||
      !(survivalLabel instanceof HTMLElement) ||
      !(survivalTimeReadout instanceof HTMLElement) ||
      !(survivalStateReadout instanceof HTMLElement) ||
      !(levelResult instanceof HTMLElement) ||
      !(levelResultCard instanceof HTMLElement) ||
      !(pauseButton instanceof HTMLButtonElement) ||
      !(pauseOverlay instanceof HTMLElement) ||
      !(pauseResumeButton instanceof HTMLButtonElement) ||
      !(levelResultKicker instanceof HTMLElement) ||
      !(levelResultTitle instanceof HTMLElement) ||
      !(levelResultMessage instanceof HTMLElement) ||
      !(resultStars instanceof HTMLElement) ||
      !(levelResultScore instanceof HTMLElement) ||
      !(levelResultBonus instanceof HTMLElement) ||
      !(resultRetryButton instanceof HTMLButtonElement) ||
      !(resultNextButton instanceof HTMLButtonElement) ||
      !(resultMenuButton instanceof HTMLButtonElement) ||
      !(levelsNotice instanceof HTMLElement) ||
      !(achievementGrid instanceof HTMLElement) ||
      !(achievementProgressCount instanceof HTMLElement) ||
      !(levelProgressCount instanceof HTMLElement) ||
      !(levelProgressTrack instanceof HTMLElement) ||
      !(levelProgressFill instanceof HTMLElement) ||
      !(levelProgressGrid instanceof HTMLElement) ||
      !(achievementToast instanceof HTMLElement) ||
      !(achievementToastTitle instanceof HTMLElement) ||
      !(achievementToastDetail instanceof HTMLElement) ||
      !(achievementToastReward instanceof HTMLElement) ||
      controlButtons.length !== 3) {
    throw new Error("Kinetic Tachometer is missing one or more crank controls or speed readouts.");
  }

  function getActiveLevelConfig() {
    return LEVEL_CONFIGS[levelRun.id] || LEVEL_CONFIGS[1];
  }

  function usesThreeFlywheels() {
    return levelRun.id === 3 || levelRun.id === 4 || levelRun.id === 5;
  }

  function usesRotatingGravity() {
    return levelRun.id === 4 || levelRun.id === 5;
  }

  function getWheelLimits() {
    return getActiveLevelConfig().wheelLimits;
  }

  const twinWheels = [
    { rpmKey: "leftRPM", limitKey: "left", gauge: gauges.left, label: "A" },
    { rpmKey: "rightRPM", limitKey: "right", gauge: gauges.right, label: "B" },
  ];
  const tripleWheels = [
    { rpmKey: "leftRPM", limitKey: "left", gauge: gauges.left, label: "A" },
    { rpmKey: "centerRPM", limitKey: "center", gauge: gauges.right, label: "B" },
    { rpmKey: "rightRPM", limitKey: "right", gauge: gauges.third, label: "C" },
  ];
  const frameRPMs = [];
  const frameSafeMaximums = [];

  function getActiveWheels() {
    return usesThreeFlywheels() ? tripleWheels : twinWheels;
  }

  function getFlywheelRPMs() {
    return getActiveWheels().map((wheel) => flywheelSpeed[wheel.rpmKey]);
  }

  function getMaximumCouplingError() {
    return usesThreeFlywheels()
      ? Math.max(
          Math.abs(flywheelSpeed.centerRPM - flywheelSpeed.leftRPM * COUPLING_RATIO),
          Math.abs(flywheelSpeed.rightRPM - flywheelSpeed.centerRPM * COUPLING_RATIO),
        )
      : Math.abs(flywheelSpeed.rightRPM - flywheelSpeed.leftRPM * COUPLING_RATIO);
  }

  function formatSafeBand(wheelLimits) {
    return `${wheelLimits.safeMin}—${wheelLimits.safeMax} RPM`;
  }

  function formatRpm(value) {
    return String(Math.round(value)).padStart(3, "0");
  }

  function updateText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function updateAttribute(element, attribute, value) {
    if (element.getAttribute(attribute) !== value) element.setAttribute(attribute, value);
  }

  function loadProgress() {
    const emptyProgress = {
      unlockedAchievements: [],
      completedLevels: [],
      bestScores: {},
      levelStars: {},
    };
    let stored;
    try {
      stored = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    } catch (error) {
      console.error("Could not read Kinetic Tachometer progress from localStorage.", error);
      return emptyProgress;
    }
    if (stored === null) return emptyProgress;

    try {
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
          parsed.version !== 1 ||
          !Array.isArray(parsed.unlockedAchievements) ||
          !Array.isArray(parsed.completedLevels) ||
          !parsed.bestScores || typeof parsed.bestScores !== "object" || Array.isArray(parsed.bestScores) ||
          !parsed.levelStars || typeof parsed.levelStars !== "object" || Array.isArray(parsed.levelStars)) {
        throw new Error("Stored progress has an unsupported or invalid format.");
      }

      const knownAchievements = new Set(ACHIEVEMENTS.map((achievement) => achievement.id));
      const knownLevelIds = new Set(Object.keys(LEVEL_CONFIGS));
      const validLevelMap = (value, maxValue) => Object.fromEntries(
        Object.entries(value).filter(([levelId, score]) =>
          knownLevelIds.has(levelId) && Number.isFinite(score) && score >= 0 && score <= maxValue,
        ),
      );
      return {
        unlockedAchievements: [...new Set(parsed.unlockedAchievements.filter((id) => knownAchievements.has(id)))],
        completedLevels: [...new Set(parsed.completedLevels.filter((id) => Number.isInteger(id) && LEVEL_CONFIGS[id]))],
        bestScores: validLevelMap(parsed.bestScores, Number.MAX_SAFE_INTEGER),
        levelStars: validLevelMap(parsed.levelStars, 3),
      };
    } catch (error) {
      console.error("Could not parse Kinetic Tachometer progress from localStorage.", error);
      return emptyProgress;
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
        version: 1,
        unlockedAchievements: progress.unlockedAchievements,
        completedLevels: progress.completedLevels,
        bestScores: progress.bestScores,
        levelStars: progress.levelStars,
      }));
    } catch (error) {
      console.error("Could not save Kinetic Tachometer progress to localStorage.", error);
    }
  }

  function formatClock(seconds) {
    const wholeSeconds = Math.max(0, Math.floor(seconds));
    const minutes = String(Math.floor(wholeSeconds / 60)).padStart(2, "0");
    const remainder = String(wholeSeconds % 60).padStart(2, "0");
    return `${minutes}:${remainder}`;
  }

  function renderAchievementProgress() {
    const earnedAchievements = new Set(progress.unlockedAchievements);
    const completedLevels = new Set(progress.completedLevels);
    const completedCount = completedLevels.size;
    const earnedCount = earnedAchievements.size;
    const levelCount = Object.keys(LEVEL_CONFIGS).length;
    updateText(achievementProgressCount, `${earnedCount} / ${ACHIEVEMENTS.length} EARNED`);
    updateText(levelProgressCount, `${completedCount} / ${levelCount}`);
    levelProgressTrack.setAttribute("aria-valuenow", String(completedCount));
    levelProgressFill.style.width = `${(completedCount / levelCount) * 100}%`;

    const levelCards = document.createDocumentFragment();
    for (const levelId of Object.keys(LEVEL_CONFIGS)) {
      const card = document.createElement("article");
      card.className = "level-progress-item";
      if (completedLevels.has(Number(levelId))) card.classList.add("is-complete");

      const label = document.createElement("span");
      label.className = "level-progress-label";
      label.textContent = `SECTOR 0${levelId} · ${completedLevels.has(Number(levelId)) ? "COMPLETE" : "INCOMPLETE"}`;
      card.append(label);

      const stars = document.createElement("span");
      stars.className = "level-progress-stars";
      stars.setAttribute("aria-label", `${progress.levelStars[levelId] || 0} out of 3 stars`);
      for (let star = 1; star <= 3; star += 1) {
        const starElement = document.createElement("span");
        starElement.textContent = "★";
        if (star <= (progress.levelStars[levelId] || 0)) starElement.classList.add("is-earned");
        stars.append(starElement);
      }
      card.append(stars);

      const score = document.createElement("span");
      score.className = "level-progress-score";
      score.textContent = progress.bestScores[levelId] === undefined
        ? "NO SCORE"
        : `${progress.bestScores[levelId].toLocaleString("en-US")} PTS`;
      score.setAttribute("aria-label", progress.bestScores[levelId] === undefined
        ? "No score yet"
        : `Best score ${progress.bestScores[levelId].toLocaleString("en-US")} points`);
      card.append(score);
      levelCards.append(card);
    }
    levelProgressGrid.replaceChildren(levelCards);

    const achievementCards = document.createDocumentFragment();
    for (const achievement of ACHIEVEMENTS) {
      const isEarned = earnedAchievements.has(achievement.id);
      const card = document.createElement("article");
      card.className = `achievement-card${isEarned ? " is-earned" : ""}`;

      const badge = document.createElement("span");
      badge.className = "achievement-badge";
      badge.setAttribute("aria-hidden", "true");
      const glyph = document.createElement("span");
      glyph.textContent = achievement.glyph;
      badge.append(glyph);
      card.append(badge);

      const title = document.createElement("h4");
      title.textContent = achievement.name;
      card.append(title);
      const description = document.createElement("p");
      description.textContent = achievement.description;
      card.append(description);
      const status = document.createElement("span");
      status.className = "achievement-card-status";
      status.textContent = isEarned
        ? `EARNED · +${ACHIEVEMENT_BONUS_POINTS.toLocaleString("en-US")} PTS`
        : "LOCKED";
      card.append(status);
      achievementCards.append(card);
    }
    achievementGrid.replaceChildren(achievementCards);
  }

  function showNextAchievementNotification() {
    const achievement = achievementToastQueue.shift();
    if (!achievement) {
      achievementToast.hidden = true;
      achievementToastTimer = 0;
      return;
    }

    updateText(achievementToastTitle, achievement.name);
    updateText(achievementToastDetail, achievement.description);
    updateText(achievementToastReward, `+${ACHIEVEMENT_BONUS_POINTS.toLocaleString("en-US")} PTS`);
    achievementToast.hidden = false;
    achievementToastTimer = window.setTimeout(() => {
      showNextAchievementNotification();
    }, 3200);
  }

  function notifyUnlockedAchievements(unlockedAchievements) {
    if (unlockedAchievements.length === 0) return;
    achievementToastQueue.push(...unlockedAchievements);
    if (!achievementToastTimer) showNextAchievementNotification();
  }

  function areFlywheelsSafe() {
    const wheelLimits = getWheelLimits();
    return getActiveWheels().every((wheel) => {
      const rpm = flywheelSpeed[wheel.rpmKey];
      const limits = wheelLimits[wheel.limitKey];
      return rpm >= limits.safeMin && rpm <= limits.safeMax;
    });
  }

  function showGameplayHint(message, tone = "blue") {
    levelRun.eventHint = message;
    levelRun.eventHintTone = tone;
    levelRun.eventHintUntil = performance.now() + 8000;
  }

  function getRPMDangerHint(wheelLimits) {
    const activeWheels = getActiveWheels();
    const redlineWheel = activeWheels.find((wheel) =>
      flywheelSpeed[wheel.rpmKey] >= wheelLimits[wheel.limitKey].redline,
    );
    if (redlineWheel) {
      return `REDLINE · ${redlineWheel.label} · PRESS D NOW.`;
    }

    const nearRedlineWheel = activeWheels.find((wheel) =>
      flywheelSpeed[wheel.rpmKey] >= RPM_LIMITS.warning,
    );
    if (nearRedlineWheel) {
      return `REDLINE NEAR · ${nearRedlineWheel.label} · PRESS D.`;
    }

    const highWheel = activeWheels.find((wheel) =>
      flywheelSpeed[wheel.rpmKey] > wheelLimits[wheel.limitKey].safeMax,
    );
    if (highWheel) {
      return `ABOVE SAFE · ${highWheel.label} · PRESS D.`;
    }

    const lowWheel = activeWheels.find((wheel) =>
      physics.hasBeenDriven &&
      flywheelSpeed[wheel.rpmKey] < wheelLimits[wheel.limitKey].safeMin,
    );
    if (lowWheel) {
      return flywheelSpeed[lowWheel.rpmKey] <= RPM_LIMITS.stall + 18
        ? `STALL RISK · ${lowWheel.label} · PRESS A.`
        : `LOW RPM · ${lowWheel.label} · PRESS A.`;
    }
    return "";
  }

  function renderLevelHUD() {
    const config = getActiveLevelConfig();
    const wheelLimits = config.wheelLimits;
    const inTutorial = levelRun.id === 1 && levelRun.mode === "tutorial";
    const awaitingSafeRange = levelRun.mode === "await-safe";
    const surviving = levelRun.mode === "survival";
    const levelEnded = levelRun.mode === "complete" || levelRun.mode === "failed";
    const showSurvival = awaitingSafeRange || surviving || levelEnded;
    tutorialHud.hidden = !inTutorial;
    survivalHud.hidden = !showSurvival;
    updateAttribute(survivalTrack, "aria-valuemax", String(config.survivalSeconds));

    if (inTutorial) {
      const step = TUTORIAL_STEPS[levelRun.tutorialStep - 1];
      const pressureRequired = getActiveWheels().some((wheel) =>
        flywheelSpeed[wheel.rpmKey] > wheelLimits[wheel.limitKey].safeMax,
      );
      const hints = [
        "A + B LINK 1:1 · SAFE 120–300 RPM.",
        "PRESS A · DRIVE BOTH INTO GREEN.",
        "CLICK S ONCE · STEER BOTH TOWARD SAFE RPM FOR 8 SEC.",
        pressureRequired
          ? "PRESS D · BRAKE HIGH RPM, AVOID STALL."
          : "PRESS A PAST 300, THEN PRESS D.",
      ];
      let expectedControl = "";
      if (levelRun.tutorialStep === 2) expectedControl = "accelerate";
      else if (levelRun.tutorialStep === 3) expectedControl = "stabilize";
      else if (levelRun.tutorialStep === 4) {
        expectedControl = pressureRequired ? "release" : "accelerate";
      }
      machineScreen.dataset.tutorialStep = String(levelRun.tutorialStep);
      if (expectedControl) machineScreen.dataset.guideControl = expectedControl;
      else delete machineScreen.dataset.guideControl;
      tutorialNextButton.hidden = levelRun.tutorialStep !== 1;
      tutorialSkipButton.hidden = false;
      updateText(tutorialStepIndex, `STEP ${levelRun.tutorialStep} / ${TUTORIAL_STEPS.length}`);
      updateText(tutorialStepName, step.name);
      updateText(controlEyebrow, "LEVEL 01 · TUTORIAL");
      updateText(selectedActionReadout, `STEP ${levelRun.tutorialStep} / ${TUTORIAL_STEPS.length}`);
      updateText(feedbackText, hints[levelRun.tutorialStep - 1]);
      feedbackReadout.dataset.tone = "blue";
    } else {
      delete machineScreen.dataset.tutorialStep;
      delete machineScreen.dataset.guideControl;
      tutorialNextButton.hidden = true;
      tutorialSkipButton.hidden = true;
      if (showSurvival) {
        const progress = Math.min(1, levelRun.safeSeconds / config.survivalSeconds);
        const waiting = awaitingSafeRange;
        const failed = levelRun.mode === "failed";
        const outOfRange = (surviving || failed) && !areFlywheelsSafe();
        const wheelCount = usesThreeFlywheels() ? "ALL THREE FLYWHEELS" : "BOTH FLYWHEELS";
        let message = `HOLD ${wheelCount} IN THEIR SAFE BANDS FOR ${config.survivalSeconds} SECONDS.`;
        let state = "IN SAFE BANDS";
        if (waiting) {
          message = usesThreeFlywheels()
            ? "A ADDS TORQUE · S SYNCHRONIZES NEAR THE SAFE BAND · D BRAKES ABOVE SAFE RPM. ENTER ALL THREE GREEN BANDS."
            : `USE THE CRANK TO ENTER BOTH SAFE BANDS; THE ${config.survivalSeconds}-SECOND HOLD STARTS AUTOMATICALLY.`;
          state = "WAITING FOR SAFE RPM";
        } else if (failed) {
          message = `RUN ENDED · ${levelRun.failureReason}`;
          state = "RUN ENDED";
        } else if (outOfRange) {
          message = `SAFE BAND LOST · RECOVER ${usesThreeFlywheels() ? "ALL THREE" : "BOTH"} RPMs; THE HOLD RESETS AFTER A BRIEF GRACE.`;
          state = "RECOVER SAFE BANDS";
        }
        const elapsed = Math.min(levelRun.safeSeconds, config.survivalSeconds);
        survivalLabel.dataset.state = waiting ? "waiting" : failed || outOfRange ? "warning" : "safe";
        updateAttribute(survivalTrack, "aria-valuenow", String(Math.floor(elapsed)));
        updateAttribute(
          survivalTrack,
          "aria-valuetext",
          `${Math.floor(elapsed)} of ${config.survivalSeconds} seconds with every flywheel in its safe RPM band`,
        );
        survivalFill.style.transform = `scaleX(${progress})`;
        updateText(survivalTimeReadout, `${formatClock(elapsed)} / ${formatClock(config.survivalSeconds)}`);
        updateText(survivalStateReadout, state);
        updateText(
          survivalLabel,
          levelRun.id === 5
            ? "CORE SURVIVAL"
            : levelRun.id === 4
              ? "GRAVITY SHIFT HOLD"
              : levelRun.id === 3
                ? "WIND TRAP HOLD"
                : levelRun.id === 2
                  ? "GEAR HOLD"
                  : "SAFE HOLD",
        );
        updateText(controlEyebrow, waiting && levelRun.id === 1 ? "TUTORIAL COMPLETE" : `LEVEL 0${config.id} · OBJECTIVE`);
        updateText(selectedActionReadout, waiting ? "SAFE ENTRY" : "SURVIVAL RUN");
        updateText(feedbackText, message);
        feedbackReadout.dataset.tone = outOfRange ? "orange" : "blue";
      }
    }

    if (!showSurvival) {
      updateAttribute(survivalTrack, "aria-valuenow", "0");
      updateAttribute(
        survivalTrack,
        "aria-valuetext",
        `Waiting for every flywheel to reach its safe band; survival lasts ${config.survivalSeconds} seconds`,
      );
      survivalFill.style.transform = "scaleX(0)";
      updateText(survivalTimeReadout, `00:00 / ${formatClock(config.survivalSeconds)}`);
    }

    if (!levelEnded) {
      const dangerHint = inTutorial && levelRun.tutorialStep === 1
        ? ""
        : getRPMDangerHint(wheelLimits);
      if (dangerHint) {
        updateText(feedbackText, dangerHint);
        feedbackReadout.dataset.tone = "orange";
      } else if (physics.stabilizing) {
        updateText(
          feedbackText,
          `STABILIZING · ${formatRpm(physics.stabilizationTargetRPM)} RPM TARGET · 8-SEC CYCLE`,
        );
        feedbackReadout.dataset.tone = "blue";
      } else if (
        showSurvival &&
        levelRun.eventHint &&
        performance.now() < levelRun.eventHintUntil
      ) {
        updateText(feedbackText, levelRun.eventHint);
        feedbackReadout.dataset.tone = levelRun.eventHintTone;
      }
    }
  }

  function advanceTutorialAfterAction(action) {
    if (levelRun.id !== 1 || levelRun.mode !== "tutorial") return;
    if (levelRun.tutorialStep === 2 && action === "accelerate") {
      levelRun.tutorialStep = 3;
    } else if (levelRun.tutorialStep === 3 && action === "stabilize") {
      levelRun.tutorialStep = 4;
    } else if (levelRun.tutorialStep === 4 && action === "release") {
      levelRun.mode = "await-safe";
      levelRun.outOfRangeSeconds = 0;
      levelRun.rangeBreakRecorded = false;
    }
    renderLevelHUD();
  }

  function continueTutorial() {
    if (levelRun.id !== 1 || levelRun.mode !== "tutorial" || levelRun.tutorialStep !== 1) return;
    levelRun.tutorialStep = 2;
    renderLevelHUD();
    controlButtons[0].focus({ preventScroll: true });
  }

  function skipTutorial() {
    if (levelRun.id !== 1 || levelRun.mode !== "tutorial") return;
    levelRun.mode = "await-safe";
    levelRun.outOfRangeSeconds = 0;
    levelRun.rangeBreakRecorded = false;
    renderLevelHUD();
    controlButtons[0].focus({ preventScroll: true });
  }

  function displayLevelResult(completed) {
    const config = getActiveLevelConfig();
    audio.setMachineActive(false);
    audio.playOutcome(completed);
    isPaused = false;
    pauseOverlay.hidden = true;
    pauseButton.setAttribute("aria-pressed", "false");
    delete machineScreen.dataset.paused;
    levelResult.hidden = false;
    machineShell.inert = true;
    levelResultCard.dataset.result = completed ? "completed" : "failed";
    levelResultCard.dataset.level = String(config.id);
    updateText(levelResultKicker, `LEVEL 0${config.id} · ${config.title}`);
    updateText(
      levelResultTitle,
      completed
        ? config.id === 5 ? "CONGRATULATIONS" : "LEVEL COMPLETED"
        : config.id === 1 ? "TRAINING FAILED" : "LEVEL FAILED",
    );
    updateText(
      levelResultMessage,
      completed
        ? config.id === 5
          ? `THE KINETIC CORE IS STABLE. ALL THREE FLYWHEELS HELD THEIR SAFE RANGES FOR ${config.survivalSeconds} SECONDS. YOU MASTERED THE FINAL SECTOR.`
          : `${usesThreeFlywheels() ? "All three flywheels" : "Both flywheels"} held their individual safe bands for ${config.survivalSeconds} seconds.`
        : levelRun.failureReason,
    );
    resultStars.hidden = !completed;
    levelResultBonus.hidden = true;
    if (completed) {
      const stars = levelRun.rangeBreaks === 0 && levelRun.acceptedActions <= config.threeStarActions
        ? 3
        : levelRun.rangeBreaks <= config.twoStarBreaks && levelRun.acceptedActions <= config.twoStarActions
          ? 2
          : 1;
      levelRun.stars = stars;
      const baseScore = Math.max(
        500,
        Math.round(
          config.scoreBase -
          levelRun.acceptedActions * config.actionPenalty -
          levelRun.rangeBreaks * config.breakPenalty +
          (usesThreeFlywheels() ? levelRun.safeSeconds * 30 : 0),
        ),
      );
      const newlyUnlocked = ACHIEVEMENTS.filter((achievement) =>
        !progress.unlockedAchievements.includes(achievement.id) && achievement.qualifies(baseScore),
      );
      for (const achievement of newlyUnlocked) {
        progress.unlockedAchievements.push(achievement.id);
      }
      levelRun.bonusPoints = newlyUnlocked.length * ACHIEVEMENT_BONUS_POINTS;
      levelRun.score = baseScore + levelRun.bonusPoints;
      if (levelRun.bonusPoints > 0) {
        levelResultBonus.hidden = false;
        updateText(levelResultBonus, `+${levelRun.bonusPoints.toLocaleString("en-US")} ACHIEVEMENT BONUS`);
      }

      if (!progress.completedLevels.includes(config.id)) progress.completedLevels.push(config.id);
      progress.bestScores[config.id] = Math.max(progress.bestScores[config.id] || 0, levelRun.score);
      progress.levelStars[config.id] = Math.max(progress.levelStars[config.id] || 0, stars);
      saveProgress();
      notifyUnlockedAchievements(newlyUnlocked);

      resultStars.dataset.stars = String(stars);
      resultStars.setAttribute("aria-label", `${stars} out of 3 stars`);
      updateText(levelResultScore, levelRun.score.toLocaleString("en-US"));
    } else {
      updateText(levelResultScore, "—");
      levelRun.bonusPoints = 0;
    }
    const retryLabel = config.id === 1
      ? completed ? "REPLAY LEVEL" : "TRY AGAIN"
      : "RETRY LEVEL";
    updateText(resultRetryButton, retryLabel);
    resultNextButton.hidden = !completed || config.id === 5;
    resultMenuButton.hidden = config.id !== 5;
    levelResultTitle.focus({ preventScroll: true });
  }

  function unlockLevelThree() {
    levelThreeCard.classList.remove("level-card--locked");
    levelThreeCard.classList.add("level-card--available");
    levelThreeCard.setAttribute("aria-label", "Sector 03, unlocked");
    updateText(levelThreeStatus, "UNLOCKED");
    updateText(levelThreeDescription, "Descend into the Deep Engine and balance three flywheels through stronger gusts and longer wind lulls.");
    levelThreeLock.hidden = true;
    levelThreeOpenButton.hidden = false;
    updateText(levelsAvailableCount, "03 AVAILABLE");
  }

  function unlockLevelFour() {
    levelFourCard.classList.remove("level-card--locked");
    levelFourCard.classList.add("level-card--available");
    levelFourCard.setAttribute("aria-label", "Sector 04, unlocked");
    updateText(levelFourStatus, "UNLOCKED");
    updateText(levelFourDescription, "Cross the Asteroid Core as gravity rotates and three flywheels face changing gusts and lulls.");
    levelFourLock.hidden = true;
    levelFourOpenButton.hidden = false;
    updateText(levelsAvailableCount, "04 AVAILABLE");
  }

  function unlockLevelFive() {
    levelFiveCard.classList.remove("level-card--locked");
    levelFiveCard.classList.add("level-card--available");
    levelFiveCard.setAttribute("aria-label", "Sector 05, unlocked");
    updateText(levelFiveStatus, "UNLOCKED");
    updateText(levelFiveDescription, "Reach the final energy chamber and hold the core steady against rising wind and mechanical pressure.");
    levelFiveLock.hidden = true;
    levelFiveOpenButton.hidden = false;
    updateText(levelsAvailableCount, "05 AVAILABLE");
  }

  function completeActiveLevel() {
    if (levelRun.mode !== "survival") return;
    const config = getActiveLevelConfig();
    levelRun.mode = "complete";
    levelRun.safeSeconds = config.survivalSeconds;
    if (levelRun.id === 2) unlockLevelThree();
    if (levelRun.id === 3) unlockLevelFour();
    if (levelRun.id === 4) unlockLevelFive();
    displayLevelResult(true);
  }

  function failActiveLevel(reason) {
    if (levelRun.mode === "complete" || levelRun.mode === "failed") return;
    levelRun.mode = "failed";
    levelRun.failureReason = reason;
    displayLevelResult(false);
  }

  function advanceLevelObjective(deltaSeconds) {
    const config = getActiveLevelConfig();
    const awaitingSafeRange = levelRun.mode === "await-safe";
    if (levelRun.mode !== "survival" && !awaitingSafeRange) return;

    const activeWheels = getActiveWheels();
    const overloadedWheel = activeWheels.find((wheel) =>
      flywheelSpeed[wheel.rpmKey] >= config.wheelLimits[wheel.limitKey].redline,
    );
    if (overloadedWheel) {
      levelRun.redlineSeconds += deltaSeconds;
      if (levelRun.redlineSeconds >= config.redlineFailSeconds) {
        failActiveLevel(`REDLINE OVERLOAD · FLYWHEEL ${overloadedWheel.label} exceeded its 420 RPM redline.`);
        return;
      }
    } else {
      levelRun.redlineSeconds = 0;
    }

    const stalledWheel = activeWheels.find((wheel) => flywheelSpeed[wheel.rpmKey] <= RPM_LIMITS.stall);
    if (
      levelRun.mode !== "inactive" &&
      levelRun.mode !== "tutorial" &&
      levelRun.mode !== "complete" &&
      levelRun.mode !== "failed" &&
      physics.hasBeenDriven &&
      stalledWheel
    ) {
      levelRun.stallOccurred = true;
    }
    if (stalledWheel) {
      levelRun.stallSeconds += deltaSeconds;
      if (levelRun.stallSeconds >= config.stallFailSeconds) {
        failActiveLevel(`MACHINE STALLED · FLYWHEEL ${stalledWheel.label} stopped; keep all rotors moving.`);
        return;
      }
    } else {
      levelRun.stallSeconds = 0;
    }

    if (awaitingSafeRange) {
      if (areFlywheelsSafe()) {
        levelRun.mode = "survival";
        levelRun.safeSeconds = 0;
        levelRun.outOfRangeSeconds = 0;
        levelRun.rangeBreakRecorded = false;
      }
      return;
    }

    if (areFlywheelsSafe()) {
      levelRun.outOfRangeSeconds = 0;
      levelRun.rangeBreakRecorded = false;
      levelRun.safeSeconds = Math.min(
        config.survivalSeconds,
        levelRun.safeSeconds + deltaSeconds,
      );
    } else {
      levelRun.perfectSync = false;
      levelRun.outOfRangeSeconds += deltaSeconds;
      if (
        levelRun.outOfRangeSeconds >= config.rangeGraceSeconds &&
        !levelRun.rangeBreakRecorded
      ) {
        levelRun.safeSeconds = 0;
        levelRun.rangeBreaks += 1;
        levelRun.rangeBreakRecorded = true;
      }
    }

    if (levelRun.safeSeconds >= config.survivalSeconds) completeActiveLevel();
  }

  function beginLevel(levelId) {
    const config = LEVEL_CONFIGS[levelId];
    if (!config) throw new Error(`Unknown Kinetic Tachometer level: ${levelId}`);
    audio.resetGameplay();
    for (const timer of [cooldownTimer, effectTimer, pressTimer, gravityEffectTimer, gravityFeedbackTimer]) {
      if (timer) window.clearTimeout(timer);
    }
    cooldownTimer = 0;
    effectTimer = 0;
    pressTimer = 0;
    gravityEffectTimer = 0;
    gravityFeedbackTimer = 0;
    actionLocked = false;
    isPaused = false;
    machineShell.inert = false;
    pauseOverlay.hidden = true;
    pauseButton.setAttribute("aria-pressed", "false");
    delete machineScreen.dataset.paused;
    levelResult.hidden = true;
    levelsNotice.hidden = true;

    Object.assign(levelRun, {
      id: levelId,
      mode: levelId === 1 ? "tutorial" : "await-safe",
      tutorialStep: 1,
      windHintsShown: { gust: false, lull: false, trap: false },
      eventHint: "",
      eventHintTone: "blue",
      eventHintUntil: 0,
      safeSeconds: 0,
      outOfRangeSeconds: 0,
      rangeBreakRecorded: false,
      rangeBreaks: 0,
      stallSeconds: 0,
      redlineSeconds: 0,
      acceptedActions: 0,
      score: 0,
      stars: 0,
      failureReason: "",
      windCycles: 0,
      perfectSync: true,
      survivedDifficultWind: false,
      gravityRotations: 0,
      stallOccurred: false,
      bonusPoints: 0,
    });
    flywheelSpeed.leftRPM = 0;
    flywheelSpeed.centerRPM = 0;
    flywheelSpeed.rightRPM = 0;
    Object.assign(physics, {
      accumulatorSeconds: 0,
      driveImpulseRPM: 0,
      pressureReleaseSeconds: 0,
      stabilizing: false,
      stabilizationTargetRPM: 0,
      stabilizationSecondsRemaining: 0,
      hasBeenDriven: false,
    });
    Object.assign(wind, {
      phase: "normal",
      phaseElapsedSeconds: 0,
      intensity: WIND_NORMAL_INTENSITY,
      recoveryStartIntensity: 0,
      streamOffset: 0,
      turbineAngle: 0,
    });
    Object.assign(gravity, {
      directionIndex: 0,
      actionCount: 0,
      isShifting: false,
      feedback: "FIELD STABLE",
    });
    Object.assign(rotorAngle, { left: 0, center: 0, right: 0, idler: 0, secondaryIdler: 0 });
    machineBoard.classList.remove(
      "is-gravity-shifting",
      "is-accelerating",
      "is-stabilizing",
      "is-releasing",
      "is-critical",
      "is-coasting",
    );
    for (const button of controlButtons) {
      button.classList.remove("is-pressed");
      button.setAttribute("aria-pressed", "false");
    }
    renderGravityState();
    renderMachineState();
    renderLevelHUD();
  }

  function enterWindPhase(phase) {
    wind.phase = phase;
    wind.phaseElapsedSeconds = 0;
    if (phase === "gust-warning" && !levelRun.windHintsShown.gust) {
      levelRun.windHintsShown.gust = true;
      showGameplayHint("GUST: wind drives RPM up; use D above green.", "orange");
    } else if (phase === "lull-warning" && !levelRun.windHintsShown.lull) {
      levelRun.windHintsShown.lull = true;
      showGameplayHint("LULL: less wind drive; use A if RPM falls.", "blue");
    } else if (phase === "trap-warning" && !levelRun.windHintsShown.trap) {
      levelRun.windHintsShown.trap = true;
      showGameplayHint("WIND TRAP: load swings fast; adjust with A/S/D.", "orange");
    }
    if (phase === "recovering") wind.recoveryStartIntensity = wind.intensity;
    audio.playWind(phase);
  }

  function getWindPhaseDuration(phase) {
    const windConfig = getActiveLevelConfig().wind;
    const duration = windConfig.durations?.[phase] ?? WIND_PHASE_DURATIONS[phase];
    if (phase !== "normal" || !windConfig.durations) return duration;
    return Math.max(windConfig.minimumNormalDuration, duration - Math.min(levelRun.windCycles, 5));
  }

  function getGustTargetIntensity() {
    const windConfig = getActiveLevelConfig().wind;
    return windConfig.initialGustIntensity === undefined
      ? 1
      : Math.min(0.96, windConfig.initialGustIntensity + levelRun.windCycles * windConfig.gustIncreasePerCycle);
  }

  function getLullTargetIntensity() {
    const windConfig = getActiveLevelConfig().wind;
    return windConfig.initialLullIntensity === undefined
      ? 0
      : Math.max(0.06, windConfig.initialLullIntensity - levelRun.windCycles * windConfig.lullDecreasePerCycle);
  }

  function advanceWindState(deltaSeconds) {
    const windConfig = getActiveLevelConfig().wind;
    const intensityRamp = windConfig.intensityRampPerSecond ?? WIND_INTENSITY_RAMP_PER_SECOND;
    if (levelRun.mode !== "inactive" && windConfig.fixed) {
      wind.phase = "normal";
      wind.phaseElapsedSeconds += deltaSeconds;
      wind.intensity = WIND_NORMAL_INTENSITY;
      wind.streamOffset = (wind.streamOffset + wind.intensity * 180 * deltaSeconds) % 600;
      wind.turbineAngle = (wind.turbineAngle + wind.intensity * 200 * deltaSeconds) % 360;
      return;
    }

    wind.phaseElapsedSeconds += deltaSeconds;
    const phaseDuration = getWindPhaseDuration(wind.phase);
    if (
      levelRun.mode === "survival" &&
      (wind.phase === "gust" || wind.phase === "wind-trap") &&
      wind.phaseElapsedSeconds >= phaseDuration
    ) {
      levelRun.survivedDifficultWind = true;
    }

    if (wind.phase === "normal") {
      wind.intensity = Math.min(
        WIND_NORMAL_INTENSITY,
        wind.intensity + WIND_INTENSITY_RAMP_PER_SECOND * deltaSeconds,
      );
      if (wind.phaseElapsedSeconds >= phaseDuration) enterWindPhase("gust-warning");
    } else if (wind.phase === "gust-warning") {
      if (wind.phaseElapsedSeconds >= phaseDuration) enterWindPhase("gust");
    } else if (wind.phase === "gust") {
      wind.intensity = Math.min(
        getGustTargetIntensity(),
        wind.intensity + intensityRamp * deltaSeconds,
      );
      if (wind.phaseElapsedSeconds >= phaseDuration) enterWindPhase("lull-warning");
    } else if (wind.phase === "lull-warning") {
      if (wind.phaseElapsedSeconds >= phaseDuration) enterWindPhase("lull");
    } else if (wind.phase === "lull") {
      wind.intensity = Math.max(
        getLullTargetIntensity(),
        wind.intensity - intensityRamp * deltaSeconds,
      );
      if (wind.phaseElapsedSeconds >= phaseDuration) enterWindPhase("recovering");
    } else if (wind.phase === "trap-warning") {
      if (wind.phaseElapsedSeconds >= phaseDuration) enterWindPhase("wind-trap");
    } else if (wind.phase === "wind-trap") {
      wind.intensity = 0.49 + 0.39 * Math.sin(wind.phaseElapsedSeconds * 2.7);
      if (wind.phaseElapsedSeconds >= phaseDuration) enterWindPhase("recovering");
    } else {
      const progress = clamp(
        wind.phaseElapsedSeconds / phaseDuration,
        0,
        1,
      );
      wind.intensity = wind.recoveryStartIntensity +
        (WIND_NORMAL_INTENSITY - wind.recoveryStartIntensity) * progress;
      if (progress >= 1) {
        wind.intensity = WIND_NORMAL_INTENSITY;
        if (levelRun.id >= 2) levelRun.windCycles += 1;
        if (levelRun.id === 3 && levelRun.windCycles > 0 && levelRun.windCycles % 2 === 1) {
          enterWindPhase("trap-warning");
        } else {
          enterWindPhase("normal");
        }
      }
    }

    wind.streamOffset = (wind.streamOffset + wind.intensity * 180 * deltaSeconds) % 600;
    wind.turbineAngle = (wind.turbineAngle + wind.intensity * 200 * deltaSeconds) % 360;
  }

  function getWindDisplayState() {
    if (wind.phase === "gust-warning") return { state: "normal", label: "NORMAL WIND" };
    if (wind.phase === "trap-warning") return { state: "trap", label: "TRAP WARNING" };
    if (wind.phase === "wind-trap") return { state: "trap", label: "UNSTABLE WINDS" };
    if (wind.phase === "gust" || wind.phase === "lull-warning") return { state: "gust", label: "STRONG GUST" };
    if (wind.phase === "lull") return { state: "lull", label: "WIND LULL" };
    if (wind.phase === "recovering") return { state: "recovering", label: "RECOVERING" };
    return { state: "normal", label: "NORMAL WIND" };
  }

  function renderWindState(config) {
    const display = getWindDisplayState();
    const intensityPercent = Math.round(wind.intensity * 100);
    const phaseDuration = getWindPhaseDuration(wind.phase);
    const phaseRemaining = Math.max(
      0,
      Math.ceil(phaseDuration - wind.phaseElapsedSeconds),
    );
    let warning = "";
    if (wind.phase === "gust-warning") warning = `STRONG GUST IN ${phaseRemaining}s`;
    else if (wind.phase === "lull-warning") warning = `WIND LULL IN ${phaseRemaining}s`;
    else if (wind.phase === "trap-warning") warning = `WIND TRAP IN ${phaseRemaining}s`;

    if (windWidget.dataset.state !== display.state) windWidget.dataset.state = display.state;
    const warningState = wind.phase === "gust-warning"
      ? "gust"
      : wind.phase === "lull-warning"
        ? "lull"
        : wind.phase === "trap-warning"
          ? "trap"
          : "";
    if (warningState) {
      if (windWidget.dataset.warning !== warningState) windWidget.dataset.warning = warningState;
    } else if (windWidget.dataset.warning) {
      delete windWidget.dataset.warning;
    }
    if (machineBoard.dataset.wind !== display.state) machineBoard.dataset.wind = display.state;
    if (machineSvg.dataset.wind !== display.state) machineSvg.dataset.wind = display.state;
    updateText(windConditionReadout, display.label);
    updateText(windPhaseTimeReadout, config.wind.fixed ? "FIXED" : `${phaseRemaining}s`);
    updateText(windIntensityReadout, `${intensityPercent}%`);
    updateAttribute(windMeter, "aria-valuenow", String(intensityPercent));
    updateAttribute(windMeter, "aria-valuetext", `${intensityPercent}% wind input, ${display.label.toLowerCase()}`);
    const meterTransform = `scaleX(${wind.intensity})`;
    if (windMeterFill.style.transform !== meterTransform) windMeterFill.style.transform = meterTransform;
    windWarningReadout.hidden = warning.length === 0;
    updateText(windWarningReadout, warning);

    const windOpacity = (0.12 + wind.intensity * 0.76).toFixed(2);
    if (machineSvg.style.getPropertyValue("--wind-opacity") !== windOpacity) {
      machineSvg.style.setProperty("--wind-opacity", windOpacity);
    }
    if (settings.motion) {
      windStreams.setAttribute("stroke-dashoffset", (-wind.streamOffset).toFixed(2));
      windTurbineLeft.setAttribute("transform", `rotate(${wind.turbineAngle.toFixed(2)})`);
      windTurbineRight.setAttribute("transform", `rotate(${wind.turbineAngle.toFixed(2)})`);
    }
  }

  function renderGravityState() {
    const direction = GRAVITY_DIRECTIONS[gravity.directionIndex];
    const rotatingGravity = usesRotatingGravity();
    const fixedDown = !rotatingGravity;
    const phase = gravity.isShifting
      ? "shift"
      : gravity.actionCount === GRAVITY_ACTIONS_PER_SHIFT - 1
        ? "incoming"
        : "steady";
    const countLabel = fixedDown
      ? "FIXED"
      : rotatingGravity && gravity.isShifting && gravity.actionCount === 0
        ? `${GRAVITY_ACTIONS_PER_SHIFT}/${GRAVITY_ACTIONS_PER_SHIFT}`
        : `${gravity.actionCount}/${GRAVITY_ACTIONS_PER_SHIFT}`;
    const completedActions = rotatingGravity && gravity.isShifting && gravity.actionCount === 0
      ? GRAVITY_ACTIONS_PER_SHIFT
      : gravity.actionCount;
    gravityWidget.dataset.direction = direction.key;
    gravityWidget.dataset.phase = fixedDown ? "steady" : phase;
    gravityCounterReadout.hidden = !rotatingGravity;
    machineBoard.dataset.gravity = direction.key;
    machineSvg.dataset.gravity = direction.key;
    gravityFrame.style.transform = `rotate(${direction.rotation}deg)`;
    for (const support of gravitySupportAxes) {
      support.style.transform = `rotate(${direction.rotation}deg)`;
    }
    gravityArrow.style.transform = `rotate(${direction.rotation}deg)`;
    updateAttribute(
      gravityWidget,
      "aria-label",
      fixedDown
        ? "Gravity direction, fixed downward"
        : "Gravity direction and valid crank actions until the next rotation",
    );
    updateAttribute(
      gravityCounterReadout,
      "aria-label",
      fixedDown
        ? "Gravity rotation counter unavailable because gravity is fixed downward"
        : `${completedActions} of ${GRAVITY_ACTIONS_PER_SHIFT} valid crank actions${gravity.isShifting ? "; gravity is rotating" : " until gravity rotates"}${phase === "incoming" ? "; shift incoming" : ""}`,
    );
    updateText(gravityDirectionReadout, fixedDown ? "DOWN" : direction.label);
    updateText(gravityCounterReadout, countLabel);
    updateText(gravityFeedbackReadout, fixedDown ? "FIXED DOWN" : gravity.feedback);
  }

  function recordGravityAction() {
    if (levelRun.mode === "inactive" || !usesRotatingGravity()) return;

    gravity.actionCount += 1;
    if (gravity.actionCount < GRAVITY_ACTIONS_PER_SHIFT) {
      gravity.feedback = gravity.actionCount === GRAVITY_ACTIONS_PER_SHIFT - 1
        ? usesRotatingGravity()
          ? `SHIFT TO ${GRAVITY_DIRECTIONS[(gravity.directionIndex + 1) % GRAVITY_DIRECTIONS.length].label} IN 1 ACTION`
          : "SHIFT INCOMING"
        : "FIELD STABLE";
      renderGravityState();
      return;
    }

    gravity.actionCount = 0;
    gravity.directionIndex = (gravity.directionIndex + 1) % GRAVITY_DIRECTIONS.length;
    gravity.isShifting = true;
    audio.playGravityShift();
    gravity.feedback = `SHIFT · ${GRAVITY_DIRECTIONS[gravity.directionIndex].label} · S CORRECTS RPM DRIFT`;
    showGameplayHint(
      "GRAVITY SHIFT · FOLLOW ARROW; S STEERS RPM TOWARD SAFE TARGET FOR 8 SEC.",
      "violet",
    );
    machineBoard.classList.add("is-gravity-shifting");
    if (gravityEffectTimer) window.clearTimeout(gravityEffectTimer);
    gravityEffectTimer = window.setTimeout(() => {
      gravity.isShifting = false;
      if (levelRun.mode !== "complete" && levelRun.mode !== "failed") {
        levelRun.gravityRotations += 1;
      }
      machineBoard.classList.remove("is-gravity-shifting");
      gravityEffectTimer = 0;
      renderGravityState();
    }, 850);
    if (gravityFeedbackTimer) window.clearTimeout(gravityFeedbackTimer);
    gravityFeedbackTimer = window.setTimeout(() => {
      gravity.feedback = "FIELD STABLE";
      gravityFeedbackTimer = 0;
      renderGravityState();
    }, 1800);
    renderGravityState();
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

  function initializeGauge(gauge, wheelLimits) {
    gauge.track.setAttribute("d", gaugeArc(RPM_LIMITS.min, RPM_LIMITS.max, 77));
    gauge.idleZone.setAttribute("d", gaugeArc(RPM_LIMITS.min, wheelLimits.safeMin, 77));
    gauge.safeZone.setAttribute("d", gaugeArc(wheelLimits.safeMin, wheelLimits.safeMax, 77));
    gauge.warningZone.setAttribute("d", gaugeArc(wheelLimits.safeMax, wheelLimits.redline, 77));
    gauge.criticalZone.setAttribute("d", gaugeArc(wheelLimits.redline, RPM_LIMITS.max, 77));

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

  initializeGauge(gauges.left, WHEEL_LIMITS.left);
  initializeGauge(gauges.right, WHEEL_LIMITS.right);
  initializeGauge(gauges.third, WHEEL_LIMITS.center);

  function renderGauge(gauge, rpm, wheelLimits, hasBeenDriven) {
    const limitKey = `${wheelLimits.safeMin}-${wheelLimits.safeMax}-${wheelLimits.redline}`;
    if (gauge.root.dataset.limits !== limitKey) {
      gauge.idleZone.setAttribute("d", gaugeArc(RPM_LIMITS.min, wheelLimits.safeMin, 77));
      gauge.safeZone.setAttribute("d", gaugeArc(wheelLimits.safeMin, wheelLimits.safeMax, 77));
      gauge.warningZone.setAttribute("d", gaugeArc(wheelLimits.safeMax, wheelLimits.redline, 77));
      gauge.criticalZone.setAttribute("d", gaugeArc(wheelLimits.redline, RPM_LIMITS.max, 77));
      updateText(gauge.limitReadout, formatSafeBand(wheelLimits));
      gauge.dial.setAttribute(
        "aria-label",
        `Flywheel ${gauge === gauges.left ? "A" : gauge === gauges.third ? "C" : "B"} RPM gauge, safe band ${wheelLimits.safeMin} to ${wheelLimits.safeMax} RPM, redline ${wheelLimits.redline} RPM`,
      );
      gauge.root.dataset.limits = limitKey;
    }

    const boundedRPM = Math.max(RPM_LIMITS.min, Math.min(RPM_LIMITS.max, rpm));
    gauge.needle.setAttribute("transform", `rotate(${gaugeAngle(boundedRPM).toFixed(2)} 100 100)`);
    updateText(gauge.rpmReadout, formatRpm(boundedRPM));

    const zone = boundedRPM >= wheelLimits.redline
      ? "critical"
      : boundedRPM > wheelLimits.safeMax
        ? "warning"
        : boundedRPM >= wheelLimits.safeMin
          ? "safe"
          : "idle";
    if (gauge.root.dataset.zone !== zone) gauge.root.dataset.zone = zone;

    const state = boundedRPM >= wheelLimits.redline
      ? ["critical", "OVERLOAD"]
      : boundedRPM >= RPM_LIMITS.warning
        ? ["warning", "REDLINE APPROACH"]
        : boundedRPM > wheelLimits.safeMax
          ? ["warning", "WARNING"]
          : boundedRPM >= wheelLimits.safeMin
            ? ["safe", "SAFE"]
            : boundedRPM > RPM_LIMITS.stall
              ? ["idle", "LOW SPEED"]
              : hasBeenDriven
                ? ["stall", boundedRPM <= 1 ? "STALLED" : "STALL RISK"]
                : ["idle", "IDLE"];
    if (gauge.status.dataset.state !== state[0]) gauge.status.dataset.state = state[0];
    updateText(gauge.statusLabel, state[1]);
    updateAttribute(gauge.dial, "aria-valuenow", String(Math.round(boundedRPM)));
    updateAttribute(gauge.dial, "aria-valuetext", `${formatRpm(boundedRPM)} RPM, ${state[1].toLowerCase()}`);
  }

  function renderMachineState() {
    const config = getActiveLevelConfig();
    const wheelLimits = config.wheelLimits;
    const activeWheels = getActiveWheels();
    const triadActive = activeWheels.length === 3;
    let totalRpm = 0;
    let peakRpm = RPM_LIMITS.min;
    let lowestRpm = RPM_LIMITS.max;
    let overloaded = false;
    let overloadedDetail = "";
    let hasHighPressure = false;
    let approachingRedlineWheel;
    let stallWarningWheel;
    for (const wheel of activeWheels) {
      const rpm = flywheelSpeed[wheel.rpmKey];
      const limits = wheelLimits[wheel.limitKey];
      totalRpm += rpm;
      peakRpm = Math.max(peakRpm, rpm);
      lowestRpm = Math.min(lowestRpm, rpm);
      if (rpm >= limits.redline) {
        overloaded = true;
        overloadedDetail += `${overloadedDetail ? " + " : ""}FLYWHEEL ${wheel.label} ${limits.redline}`;
      }
      if (!approachingRedlineWheel && rpm >= RPM_LIMITS.warning) approachingRedlineWheel = wheel;
      if (config.id === 5 && !stallWarningWheel && rpm <= RPM_LIMITS.stall + 30) {
        stallWarningWheel = wheel;
      }
      if (rpm > limits.safeMax) hasHighPressure = true;
    }
    const averageRpm = totalRpm / activeWheels.length;
    const currentText = formatRpm(averageRpm);
    const levelChanged = machineBoard.dataset.level !== String(config.id);
    if (levelChanged) {
      machineBoard.dataset.level = String(config.id);
      machineScreen.dataset.level = String(config.id);
      layoutMachine();
      updateText(machineLevelReadout, `LEVEL 0${config.id}`);
      updateText(machineModeReadout, config.modeLabel);
      updateText(machineTitleReadout, config.title);
      updateText(
        machineArtTitleReadout,
        config.id === 5
          ? "The Kinetic Core final energy chamber and triple-flywheel assembly"
          : config.id === 4
          ? "Asteroid Core outer-space station and three-flywheel assembly"
          : config.id === 3
            ? "Deep Engine underwater ruins and three-flywheel assembly"
            : config.id === 2
              ? "Sky Tower floating platforms and twin-flywheel assembly"
              : "Steam Factory sunset foundry and twin-flywheel assembly",
      );
      updateText(
        machineArtDescriptionReadout,
        config.id === 5
          ? "A spectacular final energy chamber surrounds three brass flywheels with enormous rotating turbines, golden machinery, electric blue and purple energy, and a blazing central core."
          : config.id === 4
          ? "Three coupled brass flywheels and golden gears turn inside a purple nebula with distant planets, drifting asteroids, and glowing mechanical stations as gravity rotates."
          : config.id === 3
            ? "Three coupled brass flywheels with glowing energy cores connect through two golden gears and a shared shaft beneath deep blue water, bubbles, aquatic lights, and mysterious engine ruins."
            : config.id === 2
              ? "Two rotating brass flywheels turn around blue and violet energy cores above floating mechanical islands, sky platforms, glowing blue towers, drifting clouds, and energy particles."
              : "Two rotating brass flywheels turn around blue and violet energy cores in a sunset-lit steam factory, with towering foundries, moving gears, rising steam, and distant airships.",
      );
      updateText(
        machineBoardCaption,
        config.id === 1
          ? "THE STEAM FACTORY // INDUCTION RIG"
          : config.id === 2
            ? "THE SKY TOWER // GEAR PRESSURE"
            : config.id === 3
              ? "THE DEEP ENGINE // TRIPLE-DRIVE"
              : config.id === 4
                ? "THE ASTEROID CORE // ROTATING GRAVITY"
                : "THE KINETIC CORE // FINAL OVERDRIVE",
      );
      machineCenterLabel.hidden = !triadActive;
      updateText(machineRightLabelDetail, triadActive ? "THIRD FLYWHEEL" : "SECONDARY FLYWHEEL");
      updateText(machineRightLabel, triadActive ? "DRIVE C" : "DRIVE B");
      updateText(
        machineSafeRangeReadout,
        !triadActive &&
          wheelLimits.left.safeMin === wheelLimits.right.safeMin &&
          wheelLimits.left.safeMax === wheelLimits.right.safeMax
          ? formatSafeBand(wheelLimits.left)
          : triadActive
            ? `A ${wheelLimits.left.safeMin}—${wheelLimits.left.safeMax} · B ${wheelLimits.center.safeMin}—${wheelLimits.center.safeMax} · C ${wheelLimits.right.safeMin}—${wheelLimits.right.safeMax}`
            : `A ${wheelLimits.left.safeMin}—${wheelLimits.left.safeMax} · B ${wheelLimits.right.safeMin}—${wheelLimits.right.safeMax}`,
      );
    }
    updateText(rpmReadout, currentText);
    updateText(couplingRatioReadout, `${1 / COUPLING_RATIO}:1`);
    renderWindState(config);
    renderGauge(gauges.left, flywheelSpeed.leftRPM, wheelLimits.left, physics.hasBeenDriven);
    renderGauge(
      gauges.right,
      triadActive ? flywheelSpeed.centerRPM : flywheelSpeed.rightRPM,
      triadActive ? wheelLimits.center : wheelLimits.right,
      physics.hasBeenDriven,
    );
    renderGauge(
      gauges.third,
      triadActive ? flywheelSpeed.rightRPM : 0,
      triadActive ? wheelLimits.right : WHEEL_LIMITS.center,
      physics.hasBeenDriven,
    );

    const progress = averageRpm / RPM_LIMITS.max;
    rpmFill.style.transform = `scaleX(${progress})`;
    updateAttribute(rpmMeter, "aria-valuenow", String(Math.round(averageRpm)));
    updateAttribute(rpmMeter, "aria-valuetext", `${currentText} RPM`);

    const isInSafeRange = areFlywheelsSafe();
    const gearSlip = getMaximumCouplingError();
    updateText(machineSyncReadout, `SYNCHRONIZATION · ${gearSlip <= 8 ? "LOCKED" : "DRIFT"}`);
    const syncState = gearSlip <= 8 ? "locked" : "drift";
    if (machineSyncReadout.dataset.state !== syncState) machineSyncReadout.dataset.state = syncState;
    let stateLabel = "STANDBY";
    if (overloaded) stateLabel = "OVERLOAD";
    else if (peakRpm >= RPM_LIMITS.warning) stateLabel = "REDLINE APPROACH";
    else if (physics.stabilizing) stateLabel = "STABILIZING";
    else if (physics.pressureReleaseSeconds > 0) stateLabel = "PRESSURE VENTING";
    else if (physics.driveImpulseRPM > 0) stateLabel = "ACCELERATING";
    else if (physics.hasBeenDriven && lowestRpm <= RPM_LIMITS.stall) {
      stateLabel = peakRpm <= 1 ? "STALLED" : "STALL RISK";
    } else if (hasHighPressure) {
      stateLabel = "HIGH PRESSURE";
    } else if (isInSafeRange && gearSlip <= 8) stateLabel = usesThreeFlywheels() ? "SYNCHRONIZED" : "STABLE";
    else if (physics.hasBeenDriven && peakRpm > 1) stateLabel = "COASTING";
    else if (physics.hasBeenDriven) stateLabel = "STALLED";
    const stateTone = MACHINE_STATE_TONES[stateLabel] || "active";
    if (overallStateReadout.dataset.state !== stateTone) overallStateReadout.dataset.state = stateTone;
    updateText(overallStateLabel, stateLabel);
    const showRpmWarning = (config.id === 4 || config.id === 5) && approachingRedlineWheel !== undefined;
    const showStallWarning = stallWarningWheel !== undefined;
    const alertHidden = !overloaded && !showRpmWarning && !showStallWarning;
    if (machineAlert.hidden !== alertHidden) machineAlert.hidden = alertHidden;
    const alertState = overloaded ? "overload" : showRpmWarning || showStallWarning ? "warning" : "stable";
    if (machineAlert.dataset.state !== alertState) machineAlert.dataset.state = alertState;
    if (overloaded) {
      updateText(machineAlertLabel, "OVERLOAD");
      updateText(machineAlertDetail, `${overloadedDetail} RPM // REDLINE EXCEEDED`);
    } else if (showRpmWarning && approachingRedlineWheel) {
      updateText(machineAlertLabel, "RPM WARNING");
      updateText(
        machineAlertDetail,
        `FLYWHEEL ${approachingRedlineWheel.label} ${formatRpm(flywheelSpeed[approachingRedlineWheel.rpmKey])} RPM // APPROACHING REDLINE`,
      );
    } else if (showStallWarning && stallWarningWheel) {
      updateText(machineAlertLabel, "STALL WARNING");
      updateText(
        machineAlertDetail,
        `FLYWHEEL ${stallWarningWheel.label} ${formatRpm(flywheelSpeed[stallWarningWheel.rpmKey])} RPM // ADD TORQUE`,
      );
    }

    machineBoard.classList.toggle("is-accelerating", physics.driveImpulseRPM > 0);
    machineBoard.classList.toggle("is-stabilizing", physics.stabilizing);
    machineBoard.classList.toggle("is-releasing", physics.pressureReleaseSeconds > 0);
    machineBoard.classList.toggle("is-critical", peakRpm >= RPM_LIMITS.warning);
    machineBoard.classList.toggle("is-coasting", peakRpm > 1 && physics.driveImpulseRPM <= 0 && physics.pressureReleaseSeconds <= 0 && !physics.stabilizing);
    const energyLevel = peakRpm / RPM_LIMITS.max;
    const energyGlow = `${(3 + energyLevel * 14).toFixed(1)}px`;
    if (machineSvg.style.getPropertyValue("--energy-glow") !== energyGlow) {
      machineSvg.style.setProperty("--energy-glow", energyGlow);
    }
    updateControlAvailability();
    renderStabilizerProgress();
  }

  function renderStabilizerProgress() {
    if (
      !(stabilizerButton instanceof HTMLButtonElement) ||
      !(stabilizerCycleProgress instanceof HTMLElement) ||
      !(stabilizerCycleFill instanceof HTMLElement)
    ) return;

    const active = physics.stabilizing;
    const remaining = active ? physics.stabilizationSecondsRemaining : 0;
    const elapsed = STABILIZATION_DURATION_SECONDS - remaining;
    const progress = active ? clamp(elapsed / STABILIZATION_DURATION_SECONDS, 0, 1) : 0;
    const elapsedSeconds = Math.floor(elapsed);
    stabilizerButton.classList.toggle("is-running", active);
    stabilizerCycleFill.style.transform = `scaleX(${progress})`;
    updateAttribute(stabilizerCycleProgress, "aria-valuenow", String(active ? elapsedSeconds : 0));
    updateAttribute(
      stabilizerCycleProgress,
      "aria-valuetext",
      active
        ? `${Math.ceil(remaining)} seconds remaining of the 8-second stabilization cycle`
        : "Not active. Click once to start an 8-second RPM correction.",
    );
    if (stabilizerCycleLabel instanceof HTMLElement) {
      updateText(
        stabilizerCycleLabel,
        active ? `ACTIVE · ${Math.ceil(remaining)} SEC LEFT` : "DRIFT · CLICK ONCE · 8 SEC",
      );
    }
  }

  function updateRotors(deltaSeconds) {
    const leftSpeed = flywheelSpeed.leftRPM * VISUAL_DEGREES_PER_RPM_SECOND;
    const centerSpeed = flywheelSpeed.centerRPM * VISUAL_DEGREES_PER_RPM_SECOND;
    const rightSpeed = flywheelSpeed.rightRPM * VISUAL_DEGREES_PER_RPM_SECOND;
    const idlerSpeed = usesThreeFlywheels()
      ? -(flywheelSpeed.leftRPM + flywheelSpeed.centerRPM) * VISUAL_DEGREES_PER_RPM_SECOND / 2
      : -(flywheelSpeed.leftRPM + flywheelSpeed.rightRPM) * VISUAL_DEGREES_PER_RPM_SECOND;
    const secondaryIdlerSpeed = -(flywheelSpeed.centerRPM + flywheelSpeed.rightRPM) *
      VISUAL_DEGREES_PER_RPM_SECOND / 2;
    rotorAngle.left = (rotorAngle.left + leftSpeed * deltaSeconds) % 360;
    rotorAngle.center = (rotorAngle.center + centerSpeed * deltaSeconds) % 360;
    rotorAngle.right = (rotorAngle.right + rightSpeed * deltaSeconds) % 360;
    rotorAngle.idler = (rotorAngle.idler + idlerSpeed * deltaSeconds) % 360;
    rotorAngle.secondaryIdler = (rotorAngle.secondaryIdler + secondaryIdlerSpeed * deltaSeconds) % 360;
    leftRotor.setAttribute("transform", `rotate(${rotorAngle.left.toFixed(2)})`);
    const centerRotorOffset = (rotorAngle.center - rotorAngle.left + 360) % 360;
    centerRotor.setAttribute("transform", `rotate(${centerRotorOffset.toFixed(2)})`);
    rightRotor.setAttribute("transform", `rotate(${rotorAngle.right.toFixed(2)})`);
    idlerRotor.setAttribute("transform", `rotate(${rotorAngle.idler.toFixed(2)})`);
    secondaryIdlerRotor.setAttribute("transform", `rotate(${rotorAngle.secondaryIdler.toFixed(2)})`);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function bearingDrag(rpm, resistanceScale) {
    return rpm <= RPM_LIMITS.min
      ? 0
      : (BEARING_DRAG_BASE_RPM_PER_SECOND +
        rpm * BEARING_DRAG_FACTOR +
        GRAVITY_DIRECTIONS[gravity.directionIndex].bearingLoad) * resistanceScale;
  }

  function getCouplingGain(windConfig) {
    return Math.max(
      windConfig.minimumCouplingGain ?? COUPLING_GAIN,
      COUPLING_GAIN - levelRun.windCycles * (windConfig.couplingLossPerCycle ?? 0),
    );
  }

  function advancePhysicsStep(deltaSeconds) {
    advanceWindState(deltaSeconds);
    const config = getActiveLevelConfig();
    const windConfig = config.wind;
    const risingPressure = Math.min(
      windConfig.maximumPressureIncrease ?? 0,
      levelRun.windCycles * (windConfig.pressureIncreasePerCycle ?? 0),
    );
    const resistanceScale = windConfig.resistanceMultiplier +
      risingPressure +
      Math.abs(wind.intensity - WIND_NORMAL_INTENSITY) * windConfig.resistanceSensitivity;
    const wheelLimits = config.wheelLimits;
    const leftRPM = flywheelSpeed.leftRPM;
    const centerRPM = flywheelSpeed.centerRPM;
    const rightRPM = flywheelSpeed.rightRPM;
    const leftDrag = bearingDrag(leftRPM, resistanceScale);
    const centerDrag = bearingDrag(centerRPM, resistanceScale);
    const rightDrag = bearingDrag(rightRPM, resistanceScale);
    const windAcceleration = wind.intensity *
      WIND_MAX_INPUT_RPM_PER_SECOND *
      (windConfig.accelerationMultiplier ?? 1);
    const triadActive = usesThreeFlywheels();
    const couplingGain = getCouplingGain(windConfig);
    const leftWind = triadActive ? windAcceleration * 1.05 : windAcceleration;
    const centerWind = triadActive ? windAcceleration * 0.74 : 0;
    const rightWind = triadActive ? windAcceleration * 0.48 : 0;
    let leftAcceleration = -leftDrag + leftWind;
    let centerAcceleration = -centerDrag + centerWind;
    let rightAcceleration = -rightDrag + rightWind;

    if (physics.driveImpulseRPM > 0 && leftRPM < RPM_LIMITS.max) {
      const deliveredImpulse = Math.min(
        physics.driveImpulseRPM,
        DRIVE_DELIVERY_RPM_PER_SECOND * deltaSeconds,
      );
      physics.driveImpulseRPM -= deliveredImpulse;
      leftAcceleration += deliveredImpulse / deltaSeconds;
    } else if (leftRPM >= RPM_LIMITS.max) {
      physics.driveImpulseRPM = 0;
    }

    if (physics.pressureReleaseSeconds > 0) {
      if (leftRPM > wheelLimits.left.safeMax) {
        leftAcceleration -= Math.min(
          PRESSURE_BRAKE_RPM_PER_SECOND,
          (leftRPM - wheelLimits.left.safeMax) / deltaSeconds,
        );
      }
      if (rightRPM > wheelLimits.right.safeMax) {
        rightAcceleration -= Math.min(
          PRESSURE_BRAKE_RPM_PER_SECOND,
          (rightRPM - wheelLimits.right.safeMax) / deltaSeconds,
        );
      }
      if (triadActive && centerRPM > wheelLimits.center.safeMax) {
        centerAcceleration -= Math.min(
          PRESSURE_BRAKE_RPM_PER_SECOND,
          (centerRPM - wheelLimits.center.safeMax) / deltaSeconds,
        );
      }
      physics.pressureReleaseSeconds = Math.max(0, physics.pressureReleaseSeconds - deltaSeconds);
    }

    if (physics.stabilizing) {
      leftAcceleration += clamp(
        (physics.stabilizationTargetRPM - leftRPM) * STABILIZATION_GAIN + leftDrag - leftWind,
        -MAX_STABILIZATION_RPM_PER_SECOND,
        MAX_STABILIZATION_RPM_PER_SECOND,
      );
      if (triadActive) {
        centerAcceleration += clamp(
          (physics.stabilizationTargetRPM - centerRPM) * STABILIZATION_GAIN + centerDrag - centerWind,
          -MAX_STABILIZATION_RPM_PER_SECOND,
          MAX_STABILIZATION_RPM_PER_SECOND,
        );
      }
      rightAcceleration += clamp(
        (physics.stabilizationTargetRPM - rightRPM) * STABILIZATION_GAIN + rightDrag - rightWind,
        -MAX_STABILIZATION_RPM_PER_SECOND,
        MAX_STABILIZATION_RPM_PER_SECOND,
      );
    }

    if (triadActive) {
      const leftGearSlip = centerRPM - leftRPM * COUPLING_RATIO;
      const rightGearSlip = rightRPM - centerRPM * COUPLING_RATIO;
      const leftCouplingAcceleration = leftGearSlip * couplingGain;
      const rightCouplingAcceleration = rightGearSlip * couplingGain;
      leftAcceleration += leftCouplingAcceleration * COUPLING_RATIO;
      centerAcceleration -= leftCouplingAcceleration;
      centerAcceleration += rightCouplingAcceleration * COUPLING_RATIO;
      rightAcceleration -= rightCouplingAcceleration;
    } else {
      const gearSlip = rightRPM - leftRPM * COUPLING_RATIO;
      const couplingAcceleration = gearSlip * couplingGain;
      leftAcceleration += couplingAcceleration * COUPLING_RATIO;
      rightAcceleration -= couplingAcceleration;
    }

    flywheelSpeed.leftRPM = clamp(
      leftRPM + leftAcceleration * deltaSeconds,
      RPM_LIMITS.min,
      RPM_LIMITS.max,
    );
    if (triadActive) {
      flywheelSpeed.centerRPM = clamp(
        centerRPM + centerAcceleration * deltaSeconds,
        RPM_LIMITS.min,
        RPM_LIMITS.max,
      );
    }
    flywheelSpeed.rightRPM = clamp(
      rightRPM + rightAcceleration * deltaSeconds,
      RPM_LIMITS.min,
      RPM_LIMITS.max,
    );
    if (flywheelSpeed.leftRPM > 1 || flywheelSpeed.centerRPM > 1 || flywheelSpeed.rightRPM > 1) physics.hasBeenDriven = true;

    if (physics.stabilizing) {
      physics.stabilizationSecondsRemaining = Math.max(
        0,
        physics.stabilizationSecondsRemaining - deltaSeconds,
      );
      if (physics.stabilizationSecondsRemaining === 0) {
        physics.stabilizing = false;
        return true;
      }
    }
    return false;
  }

  function advancePhysics(elapsedSeconds) {
    physics.accumulatorSeconds = Math.min(
      physics.accumulatorSeconds + elapsedSeconds,
      PHYSICS_STEP_SECONDS * 12,
    );
    let stabilizationCompleted = false;
    while (physics.accumulatorSeconds >= PHYSICS_STEP_SECONDS) {
      stabilizationCompleted = advancePhysicsStep(PHYSICS_STEP_SECONDS) || stabilizationCompleted;
      physics.accumulatorSeconds -= PHYSICS_STEP_SECONDS;
    }
    return stabilizationCompleted;
  }

  function runMachineFrame(timestamp) {
    machineFrameId = 0;
    if (
      !pageVisible ||
      !machineScreen.classList.contains("is-active") ||
      isPaused ||
      levelRun.mode === "complete" ||
      levelRun.mode === "failed"
    ) return;

    const deltaSeconds = previousFrameTime === 0
      ? 0
      : Math.min(Math.max((timestamp - previousFrameTime) / 1000, 0), MAX_FRAME_DELTA_SECONDS);
    previousFrameTime = timestamp;

    if (deltaSeconds > 0) {
      if (levelRun.mode !== "complete" && levelRun.mode !== "failed") {
        if (advancePhysics(deltaSeconds)) {
          updateText(feedbackText, "STABILIZER CYCLE COMPLETE · CHECK THE GREEN BANDS");
          feedbackReadout.dataset.tone = "blue";
        }
        advanceLevelObjective(deltaSeconds);
      }
      if (settings.motion) updateRotors(deltaSeconds);
    }
    const activeWheels = getActiveWheels();
    const wheelLimits = getWheelLimits();
    frameRPMs.length = 0;
    frameSafeMaximums.length = 0;
    for (const wheel of activeWheels) {
      frameRPMs.push(flywheelSpeed[wheel.rpmKey]);
      frameSafeMaximums.push(wheelLimits[wheel.limitKey].safeMax);
    }
    audio.updateMachine(frameRPMs);
    audio.updateWarnings(
      levelRun.mode,
      frameRPMs,
      frameSafeMaximums,
      gravity.actionCount,
      physics.hasBeenDriven,
      RPM_LIMITS.stall,
    );
    renderMachineState();
    renderLevelHUD();
    if (levelRun.mode !== "complete" && levelRun.mode !== "failed") {
      machineFrameId = window.requestAnimationFrame(runMachineFrame);
    }
  }

  function startMachineLoop() {
    if (
      !pageVisible ||
      !machineScreen.classList.contains("is-active") ||
      isPaused ||
      levelRun.mode === "complete" ||
      levelRun.mode === "failed"
    ) return;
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
    if (
      !machineScreen.classList.contains("is-active") ||
      isPaused ||
      actionLocked ||
      levelRun.mode === "complete" ||
      levelRun.mode === "failed"
    ) return;
    const button = controlButtons.find((control) => control.dataset.control === action);
    if (!(button instanceof HTMLButtonElement) || button.disabled) return;

    let message = "";
    let tone = "gold";

    if (action === "accelerate") {
      physics.stabilizing = false;
      physics.stabilizationSecondsRemaining = 0;
      physics.pressureReleaseSeconds = 0;
      physics.driveImpulseRPM = Math.min(
        MAX_DRIVE_IMPULSE_RPM,
        physics.driveImpulseRPM + ACCELERATION_STEP_RPM,
      );
      physics.hasBeenDriven = true;
      message = usesThreeFlywheels()
        ? "TORQUE APPLIED · DRIVE A → B → C"
        : "TORQUE APPLIED · DRIVE A → LINKED DRIVE B";
      tone = "blue";
    } else if (action === "stabilize") {
      const wheelLimits = getWheelLimits();
      const activeLimits = getActiveWheels().map((wheel) => wheelLimits[wheel.limitKey]);
      const currentRPMs = getFlywheelRPMs();
      const currentRpm = currentRPMs.reduce((sum, rpm) => sum + rpm, 0) / currentRPMs.length;
      const safeTargetMin = Math.max(...activeLimits.map((limits) => limits.safeMin));
      const safeTargetMax = Math.min(...activeLimits.map((limits) => limits.safeMax));
      const targetMargin = Math.min(40, (safeTargetMax - safeTargetMin) / 2);
      const needsTorque = usesThreeFlywheels() &&
        currentRpm < safeTargetMin - STABILIZER_ENGAGEMENT_MARGIN_RPM;
      physics.driveImpulseRPM = 0;
      physics.pressureReleaseSeconds = 0;
      physics.stabilizationSecondsRemaining = STABILIZATION_DURATION_SECONDS;
      physics.stabilizationTargetRPM = needsTorque
        ? currentRpm
        : clamp(currentRpm, safeTargetMin + targetMargin, safeTargetMax - targetMargin);
      physics.stabilizing = true;
      physics.hasBeenDriven = true;
      message = needsTorque
        ? `STABILIZATION STARTED · LOW RPM · USE A TO RAISE · ${formatRpm(physics.stabilizationTargetRPM)} RPM TARGET`
        : `STABILIZATION STARTED · ${formatRpm(physics.stabilizationTargetRPM)} RPM TARGET`;
      tone = "blue";
    } else if (action === "release") {
      physics.stabilizing = false;
      physics.stabilizationSecondsRemaining = 0;
      physics.driveImpulseRPM = 0;
      physics.pressureReleaseSeconds = Math.min(
        MAX_PRESSURE_RELEASE_SECONDS,
        physics.pressureReleaseSeconds + PRESSURE_RELEASE_SECONDS_PER_ACTION,
      );
      message = "PRESSURE VENTING · CONTROLLED BRAKE";
      tone = "violet";
    } else {
      return;
    }

    levelRun.acceptedActions += 1;
    audio.playControl(action);
    advanceTutorialAfterAction(action);
    recordGravityAction();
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
    renderLevelHUD();
  }

  function updateControlAvailability() {
    const wheelLimits = getWheelLimits();
    const activeWheels = getActiveWheels();
    const briefingTutorial = levelRun.id === 1 && levelRun.mode === "tutorial" && levelRun.tutorialStep === 1;
    const endedLevel = levelRun.mode === "complete" || levelRun.mode === "failed";
    const atUpperLimit = activeWheels.some((wheel) =>
      flywheelSpeed[wheel.rpmKey] >= RPM_LIMITS.max - 0.1,
    ) || physics.driveImpulseRPM >= MAX_DRIVE_IMPULSE_RPM;
    const noExcessPressure = activeWheels.every((wheel) =>
      flywheelSpeed[wheel.rpmKey] <= wheelLimits[wheel.limitKey].safeMax,
    );
    for (const button of controlButtons) {
      const control = button.dataset.control;
      const disabled = isPaused ||
        actionLocked ||
        briefingTutorial ||
        endedLevel ||
        (control === "accelerate" && atUpperLimit) ||
        (control === "release" && noExcessPressure);
      if (button.disabled !== disabled) button.disabled = disabled;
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
    audio.sync();
  }

  function showScreen(name) {
    const next = document.querySelector(`#screen-${name}`);
    if (!(next instanceof HTMLElement) || !screens.includes(next)) {
      throw new Error(`Unknown Kinetic Tachometer screen: ${name}`);
    }

    shell.dataset.activeScreen = name;
    if (name !== "machine" && isPaused) {
      isPaused = false;
      pauseOverlay.hidden = true;
      machineShell.inert = false;
      pauseButton.setAttribute("aria-pressed", "false");
      delete machineScreen.dataset.paused;
    }

    for (const screen of screens) {
      const active = screen === next;
      screen.classList.toggle("is-active", active);
      screen.setAttribute("aria-hidden", String(!active));
      screen.inert = !active;
    }
    if (name === "achievements") renderAchievementProgress();
    if (name === "machine") startMachineLoop();
    else stopMachineLoop();
    audio.setMachineActive(name === "machine" && !isPaused);

    const heading = next.querySelector("h1, h2");
    if (heading instanceof HTMLElement) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  function returnToMenu() {
    showScreen("menu");
  }

  function setPaused(paused) {
    if (paused) {
      if (
        isPaused ||
        !machineScreen.classList.contains("is-active") ||
        levelRun.mode === "complete" ||
        levelRun.mode === "failed"
      ) return;
      isPaused = true;
      pauseOverlay.hidden = false;
      machineShell.inert = true;
      machineScreen.dataset.paused = "true";
      pauseButton.setAttribute("aria-pressed", "true");
      audio.setMachineActive(false);
      stopMachineLoop();
      updateControlAvailability();
      pauseResumeButton.focus({ preventScroll: true });
      return;
    }

    if (!isPaused) return;
    isPaused = false;
    pauseOverlay.hidden = true;
    machineShell.inert = false;
    delete machineScreen.dataset.paused;
    pauseButton.setAttribute("aria-pressed", "false");
    audio.setMachineActive(machineScreen.classList.contains("is-active"));
    startMachineLoop();
    updateControlAvailability();
    pauseButton.focus({ preventScroll: true });
  }

  function openLevelBriefing(levelId) {
    const config = LEVEL_CONFIGS[levelId];
    if (!config) throw new Error(`Unknown Kinetic Tachometer briefing: ${levelId}`);
    const wheelNames = levelId >= 3
      ? { left: "A", center: "B", right: "C" }
      : { left: "A", right: "B" };
    const briefingWheels = levelId >= 3
      ? ["left", "center", "right"]
      : ["left", "right"];
    const safeBands = briefingWheels
      .map((wheel) => [wheel, config.wheelLimits[wheel]])
      .map(([wheel, limits]) => `${wheelNames[wheel]} ${limits.safeMin}–${limits.safeMax}`)
      .join(" · ");

    updateText(briefingKicker,
      `LEVEL 0${levelId} BRIEFING · ${levelId === 1 ? "STEAM FACTORY" : levelId === 2 ? "SKY TOWER" : levelId === 3 ? "DEEP ENGINE" : levelId === 4 ? "ASTEROID CORE" : "KINETIC CORE"}`,
    );
    updateText(briefingTitle, config.title);
    updateText(briefingVisualLabel, `CORE // 0${levelId}`);
    updateText(briefingEyebrow, levelId === 1
      ? "STEAM FACTORY · TRAINING PROTOCOL"
      : levelId === 2
        ? "SKY TOWER · WIND LOAD PROTOCOL"
        : levelId === 3
          ? "DEEP ENGINE · TRIPLE-DRIVE WIND TRAP"
          : levelId === 4
            ? "ASTEROID CORE · ROTATING-GRAVITY PROTOCOL"
            : "FINAL CORE OVERDRIVE");
    updateText(briefingSubtitle, levelId === 1
      ? "Master the first rotation."
      : levelId === 2
        ? "Ride the gear pressure."
        : levelId === 3
          ? "Master the storm-driven gear train."
          : levelId === 4
            ? "Keep the machine turning as gravity shifts."
            : "Hold the kinetic core through its final overload.");
    updateText(briefingDescription, levelId === 1
            ? "Learn to drive, balance, and safely brake two linked flywheels in a sunset-lit steam factory."
      : levelId === 2
        ? "Keep two linked flywheels in range across floating sky platforms as gusts drive them harder and lulls reduce wind drive."
        : levelId === 3
          ? "Balance three coupled flywheels through gusts, lulls, and unstable wind traps among deep-water ruins. Gravity stays fixed down."
          : levelId === 4
            ? "Balance three coupled flywheels in the purple asteroid field as wind changes and gravity shifts after every five valid crank actions."
            : "Hold the final three-wheel core in a vast turbine chamber as wind pressure rises, synchronization weakens, and gravity rotates.");
    updateText(
      briefingConditions,
      `WIN: Keep ${safeBands} RPM in green for ${config.survivalSeconds} seconds. Avoid stalls and the 420 RPM redline.`,
    );
    updateText(briefingLevel, `0${levelId} / 05`);
    updateText(briefingObjective, `${levelId >= 3 ? "TRIPLE SAFE HOLD" : "SAFE HOLD"} · ${config.survivalSeconds} SEC`);
    updateText(briefingCondition, levelId === 1 ? "TRAINING" : levelId === 2 ? "GUSTS & LULLS" : levelId === 3 ? "GUSTS · LULLS · TRAPS" : levelId === 4 ? "GRAVITY · GUSTS · LULLS" : "CORE PRESSURE · GRAVITY · STORMS");
    updateText(briefingLaunchLabel, `BEGIN LEVEL 0${levelId}`);
    briefingLaunchButton.dataset.action = `begin-level-${["one", "two", "three", "four", "five"][levelId - 1]}`;
    briefingLaunchButton.setAttribute("aria-describedby", "briefing-objective briefing-conditions");
    showScreen("briefing");
  }

  function openInstructions(returnToGame = false) {
    instructionsHomeButton.hidden = returnToGame;
    instructionsReturnButton.hidden = !returnToGame;
    showScreen("instructions");
  }

  function openLevelSelect(message = "") {
    updateText(levelsNotice, message);
    levelsNotice.hidden = message.length === 0;
    showScreen("levels");
  }

  stage.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("[data-screen], [data-action], [data-setting], [data-control]");
    if (!(control instanceof HTMLButtonElement)) return;

    if (control.dataset.control) {
      activateControl(control.dataset.control);
      return;
    }

    const actionName = control.dataset.action;
    if (actionName === "pause") {
      setPaused(true);
      return;
    }
    if (actionName === "resume") {
      setPaused(false);
      return;
    }
    if (actionName === "tutorial-next") {
      continueTutorial();
      return;
    }
    if (actionName === "tutorial-skip") {
      skipTutorial();
      return;
    }
    if (actionName === "open-game-guide") {
      openInstructions(true);
      return;
    }
    if (actionName === "return-to-game") {
      instructionsHomeButton.hidden = false;
      instructionsReturnButton.hidden = true;
      showScreen("machine");
      return;
    }
    if (actionName === "open-level-one-briefing") {
      openLevelBriefing(1);
      return;
    }
    if (actionName === "open-level-two-briefing") {
      openLevelBriefing(2);
      return;
    }
    if (actionName === "open-level-three-briefing") {
      openLevelBriefing(3);
      return;
    }
    if (actionName === "open-level-four-briefing") {
      openLevelBriefing(4);
      return;
    }
    if (actionName === "open-level-five-briefing") {
      openLevelBriefing(5);
      return;
    }
    if (actionName === "begin-level-one" || actionName === "begin-level-two" || actionName === "begin-level-three" || actionName === "begin-level-four" || actionName === "begin-level-five") {
      const levelId = { one: 1, two: 2, three: 3, four: 4, five: 5 }[actionName.slice("begin-level-".length)];
      beginLevel(levelId);
      showScreen("machine");
      return;
    }
    if (actionName === "replay-level") {
      beginLevel(levelRun.id);
      showScreen("machine");
      return;
    }
    if (actionName === "next-level") {
      if (levelRun.mode !== "complete" || levelRun.id >= 5) return;
      beginLevel(levelRun.id + 1);
      showScreen("machine");
      return;
    }
    if (actionName === "level-select") {
      openLevelSelect();
      return;
    }
    const screenName = control.dataset.screen;
    if (screenName) {
      if (screenName === "machine") {
        beginLevel(1);
        showScreen("machine");
        return;
      }
      if (screenName === "levels") {
        openLevelSelect();
        return;
      }
      if (screenName === "briefing") {
        openLevelBriefing(1);
        return;
      }
      if (screenName === "instructions") {
        openInstructions();
        return;
      }
      showScreen(screenName);
      return;
    }

    if (actionName === "home") {
      returnToMenu();
      return;
    }

    const settingName = control.dataset.setting;
    if (settingName && Object.prototype.hasOwnProperty.call(settings, settingName)) {
      settings[settingName] = !settings[settingName];
      control.setAttribute("aria-pressed", String(settings[settingName]));
      applySettings();

      const status = stage.querySelector(".settings-note");
      const settingLabels = {
        motion: "FLYWHEEL MOTION",
        particles: "ENERGY PARTICLES",
        music: "BACKGROUND MUSIC",
        soundEffects: "SOUND EFFECTS",
      };
      if (status) status.textContent = `${settingLabels[settingName]} ${settings[settingName] ? "ENABLED" : "DISABLED"}.`;
    }
  });

  function unlockAudioAfterInput() {
    audio.unlock();
    document.removeEventListener("pointerdown", unlockAudioAfterInput, true);
    document.removeEventListener("keydown", unlockAudioAfterInput, true);
  }

  document.addEventListener("pointerdown", unlockAudioAfterInput, true);
  document.addEventListener("keydown", unlockAudioAfterInput, true);
  document.addEventListener("visibilitychange", () => {
    pageVisible = document.visibilityState === "visible";
    audio.setPageVisible(pageVisible);
    if (!pageVisible) {
      stopMachineLoop();
    } else if (
      machineScreen.classList.contains("is-active") &&
      !isPaused &&
      levelRun.mode !== "complete" &&
      levelRun.mode !== "failed"
    ) {
      startMachineLoop();
    }
  });

  document.querySelector(".landing-header .brand")?.addEventListener("click", (event) => {
    event.preventDefault();
    returnToMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isPaused) {
      setPaused(false);
      return;
    }
    if (event.key === "Escape" && !document.querySelector("#screen-menu")?.classList.contains("is-active")) {
      returnToMenu();
      return;
    }

    if (event.repeat || !machineScreen.classList.contains("is-active")) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select"))) return;
    if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      setPaused(!isPaused);
      return;
    }
    if (isPaused) return;
    const action = { a: "accelerate", s: "stabilize", d: "release" }[event.key.toLowerCase()];
    if (action) {
      event.preventDefault();
      activateControl(action);
    }
  });

  applySettings();
  renderGravityState();
  renderMachineState();
  renderLevelHUD();
  updateControlAvailability();
  for (const screen of screens) {
    screen.inert = !screen.classList.contains("is-active");
  }
})();
