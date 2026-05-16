(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const ui = {
    level: document.getElementById("levelText"),
    coins: document.getElementById("coinText"),
    lives: document.getElementById("lifeText"),
    seed: document.getElementById("seedText"),
    lifeItem: document.getElementById("lifeItemText"),
    anchorItem: document.getElementById("anchorItemText"),
    beamItem: document.getElementById("beamItemText"),
    lifeSlot: document.getElementById("lifeSlot"),
    anchorSlot: document.getElementById("anchorSlot"),
    beamSlot: document.getElementById("beamSlot"),
    homeButton: document.getElementById("homeButton"),
    pauseButton: document.getElementById("pauseButton"),
    helpButton: document.getElementById("helpButton"),
    shopScreen: document.getElementById("shopScreen"),
    closeShopButton: document.getElementById("closeShopButton"),
    shopCoin: document.getElementById("shopCoinText"),
    shopBuyButtons: document.querySelectorAll("[data-buy]"),
    pauseScreen: document.getElementById("pauseScreen"),
    closePauseButton: document.getElementById("closePauseButton"),
    returnStartButton: document.getElementById("returnStartButton"),
    pauseLevel: document.getElementById("pauseLevelText"),
    pauseScene: document.getElementById("pauseSceneText"),
    pauseMode: document.getElementById("pauseModeText"),
    pauseSeed: document.getElementById("pauseSeedText"),
    pauseLength: document.getElementById("pauseLengthText"),
    pauseEnemy: document.getElementById("pauseEnemyText"),
    pauseHazard: document.getElementById("pauseHazardText"),
    pauseRespawn: document.getElementById("pauseRespawnText"),
    pauseLife: document.getElementById("pauseLifeText"),
    pauseCoin: document.getElementById("pauseCoinText"),
    pausePosition: document.getElementById("pausePositionText"),
    pauseState: document.getElementById("pauseStateText"),
    pauseItem: document.getElementById("pauseItemText"),
    pauseAnchor: document.getElementById("pauseAnchorText"),
    helpScreen: document.getElementById("helpScreen"),
    closeHelpButton: document.getElementById("closeHelpButton"),
    modeButtons: document.querySelectorAll("[data-mode]"),
    startScreen: document.getElementById("startScreen"),
    startButton: document.getElementById("startButton"),
    musicButton: document.getElementById("musicButton"),
    message: document.getElementById("message"),
    title: document.querySelector("#message strong"),
    subtitle: document.querySelector("#message span"),
  };

  const VIEW_W = canvas.width;
  const VIEW_H = canvas.height;
  const TILE = 16;
  const ROWS = 14;
  const SPEED_SCALE = 0.38;
  const GRAVITY = 0.38 * SPEED_SCALE * SPEED_SCALE;
  const MAX_FALL = 8.4 * SPEED_SCALE;
  const JUMP_SPEED = 7.15 * SPEED_SCALE;
  const DOUBLE_JUMP_SPEED = 6.55 * SPEED_SCALE;
  const HOPPER_JUMP_SPEED = 5.2 * SPEED_SCALE;
  const STOMP_BOUNCE_SPEED = 5.4 * SPEED_SCALE;
  const JUMP_CUT_SPEED = 0.18 * SPEED_SCALE * SPEED_SCALE;
  const FALL_DEATH_Y = ROWS * TILE + 24;
  const NORMAL_HEIGHT = 28;
  const CROUCH_HEIGHT = 17;
  const MESSAGE_DURATION_FRAMES = 60;
  const RESPAWN_REWARD_THRESHOLD = 50;
  const RESPAWN_REWARD_COINS = 100;
  const ITEM_COSTS = {
    life: 100,
    anchor: 30,
    beam: 30,
  };
  const GLOBAL_DIFFICULTY_BOOST = 5;
  const ITEM_NAMES = {
    life: "生命树叶",
    anchor: "锚点小树",
    beam: "龟派气功",
  };
  const DIFFICULTY_MODES = {
    easy: {
      label: "简单",
      percent: 100,
      scale: 1,
      enemyFactor: 1,
      hazardFactor: 1,
      enemySpeed: 1,
      branchDanger: 0,
      extraDensity: 0,
    },
    normal: {
      label: "普通",
      percent: 300,
      scale: 3,
      enemyFactor: 1.85,
      hazardFactor: 1.7,
      enemySpeed: 1.15,
      branchDanger: 0.03,
      extraDensity: 0.33,
    },
    hard: {
      label: "困难",
      percent: 600,
      scale: 6,
      enemyFactor: 2.85,
      hazardFactor: 2.45,
      enemySpeed: 1.32,
      branchDanger: 0.06,
      extraDensity: 0.66,
    },
    nightmare: {
      label: "噩梦",
      percent: 1000,
      scale: 10,
      enemyFactor: 4.1,
      hazardFactor: 3.35,
      enemySpeed: 1.55,
      branchDanger: 0.1,
      extraDensity: 1,
    },
  };

  const palettes = [
    {
      name: "草原",
      sky: "#7cc7ff",
      sky2: "#b9f0ff",
      hill: "#4fad65",
      hill2: "#347f50",
      dirt: "#91562a",
      dirt2: "#6e3d22",
      grass: "#53d85a",
      grass2: "#2aa846",
      brick: "#db6b3b",
      brick2: "#9a3f2b",
      accent: "#ffe66b",
    },
    {
      name: "糖果",
      sky: "#ff9ed8",
      sky2: "#ffd1f0",
      hill: "#7de0da",
      hill2: "#42a8b1",
      dirt: "#9d5bd2",
      dirt2: "#6845a8",
      grass: "#fff05a",
      grass2: "#f2a93b",
      brick: "#ff6f91",
      brick2: "#c84c73",
      accent: "#6dff8f",
    },
    {
      name: "黄昏",
      sky: "#f4895f",
      sky2: "#ffd166",
      hill: "#7a4aa4",
      hill2: "#503574",
      dirt: "#71442e",
      dirt2: "#4b2f28",
      grass: "#92d050",
      grass2: "#5f9a34",
      brick: "#b85b45",
      brick2: "#7a3a38",
      accent: "#7bdff2",
    },
    {
      name: "冰雪",
      sky: "#86e7ff",
      sky2: "#eefbff",
      hill: "#b4f1ff",
      hill2: "#70bde2",
      dirt: "#5f83bd",
      dirt2: "#3c5e91",
      grass: "#e8fbff",
      grass2: "#a8dff2",
      brick: "#73d2de",
      brick2: "#3aa6b3",
      accent: "#ffea80",
    },
    {
      name: "夜色",
      sky: "#182452",
      sky2: "#304c89",
      hill: "#315c70",
      hill2: "#213b55",
      dirt: "#563c5c",
      dirt2: "#332540",
      grass: "#32c39c",
      grass2: "#1b8f7b",
      brick: "#7f5fc8",
      brick2: "#554095",
      accent: "#ffd447",
    },
    {
      name: "丛林",
      sky: "#65c98f",
      sky2: "#b6f0a8",
      hill: "#207a4d",
      hill2: "#145238",
      dirt: "#87552d",
      dirt2: "#5d3921",
      grass: "#6de141",
      grass2: "#3aa82f",
      brick: "#c59a3f",
      brick2: "#8b672d",
      accent: "#ff6b6b",
    },
  ];

  const state = {
    levelNo: 1,
    activeLevelNo: 0,
    levelRespawnCount: 0,
    coins: 0,
    lives: 3,
    mode: "easy",
    started: false,
    gameOver: false,
    shopOpen: false,
    pauseOpen: false,
    helpOpen: false,
    messageTimer: 0,
    inventory: {
      life: 0,
      anchor: 0,
      beam: 0,
    },
    anchor: null,
    projectiles: [],
  };

  const audio = {
    ctx: null,
    master: null,
    enabled: true,
    running: false,
    timer: null,
    step: 0,
  };

  const MUSIC_THEMES = [
    {
      interval: 148,
      leadType: "square",
      bassType: "triangle",
      leadDur: 0.11,
      bassDur: 0.14,
      melody: ["E5", "G5", "A5", null, "C6", "A5", "G5", null, "E5", "G5", "B5", null, "D6", "B5", "G5", null],
      bass: ["C3", null, "C3", null, "G2", null, "G2", null, "A2", null, "A2", null, "F2", null, "G2", null],
    },
    {
      interval: 132,
      leadType: "square",
      bassType: "square",
      leadDur: 0.08,
      bassDur: 0.1,
      melody: ["G5", "E6", "C6", "G5", "A5", null, "C6", null, "B5", "D6", "G6", null, "E6", "C6", "A5", null],
      bass: ["C3", null, "E3", null, "F3", null, "G3", null, "C3", null, "G2", null, "A2", null, "G2", null],
    },
    {
      interval: 176,
      leadType: "triangle",
      bassType: "sawtooth",
      leadDur: 0.14,
      bassDur: 0.18,
      melody: ["A4", null, "C5", "E5", null, "D5", "C5", null, "G4", null, "B4", "D5", null, "C5", "B4", null],
      bass: ["A2", null, null, "E2", "F2", null, null, "C2", "G2", null, null, "D2", "E2", null, "G2", null],
    },
    {
      interval: 164,
      leadType: "triangle",
      bassType: "triangle",
      leadDur: 0.16,
      bassDur: 0.12,
      melody: ["D6", null, "A5", "F#5", "E5", null, "A5", null, "B5", null, "F#5", "D5", "E5", null, "A5", null],
      bass: ["D3", null, "D3", null, "A2", null, "A2", null, "B2", null, "B2", null, "G2", null, "A2", null],
    },
    {
      interval: 190,
      leadType: "sawtooth",
      bassType: "triangle",
      leadDur: 0.15,
      bassDur: 0.2,
      melody: ["E4", null, "G4", "B4", null, "A4", "G4", null, "D4", null, "F#4", "A4", null, "G4", "E4", null],
      bass: ["E2", null, null, "B1", "C2", null, null, "G1", "D2", null, null, "A1", "B1", null, "E2", null],
    },
    {
      interval: 126,
      leadType: "square",
      bassType: "triangle",
      leadDur: 0.07,
      bassDur: 0.12,
      melody: ["C5", "E5", null, "G5", "A5", null, "G5", "E5", "D5", "F5", null, "A5", "G5", null, "E5", null],
      bass: ["C3", null, "G2", "C3", null, "A2", null, "G2", "D3", null, "A2", "D3", null, "G2", null, "C3"],
    },
  ];

  const keys = Object.create(null);
  let jumpBuffer = 0;
  let cameraX = 0;
  let level = null;
  let player = null;

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["w", "a", "s", "d", "r", "p", "o", "i", " ", "enter", "escape", "m"].includes(key)) {
      event.preventDefault();
    }
    if (state.pauseOpen) {
      if (key === "escape" && !keys[key]) closePause();
      keys[key] = true;
      return;
    }
    if (state.helpOpen) {
      if (key === "escape" && !keys[key]) closeHelp();
      keys[key] = true;
      return;
    }
    if (state.shopOpen) {
      if (key === "escape" && !keys[key]) closeShop();
      keys[key] = true;
      return;
    }
    if (key === "m") {
      toggleMusic();
      return;
    }
    if (!state.started) {
      if (["w", " ", "enter"].includes(key)) {
        beginGame();
      }
      keys[key] = true;
      return;
    }
    if (key === "escape") {
      if (!keys[key]) openPause();
      keys[key] = true;
      return;
    }
    if (!keys[key]) {
      if (key === "w") jumpBuffer = 12;
      if (key === "o") useAnchorItem();
      if (key === "p") useBeamItem();
      if (key === "i") useLifeItem();
      if (key === "r") {
        if (state.gameOver) {
          newRun();
        } else {
          startLevel(state.levelNo, true);
          showMessage("本关已重开", "O 使用锚点 / P 发射光球 / I 使用树叶", 95);
        }
      }
    }
    keys[key] = true;
    if (state.messageTimer > 0 && !state.gameOver) {
      state.messageTimer = Math.min(state.messageTimer, 24);
    }
  });

  window.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
  });

  ui.startButton.addEventListener("click", beginGame);
  ui.musicButton.addEventListener("click", toggleMusic);
  ui.homeButton.addEventListener("click", openShop);
  ui.pauseButton.addEventListener("click", openPause);
  ui.helpButton.addEventListener("click", openHelp);
  ui.closeShopButton.addEventListener("click", closeShop);
  ui.closePauseButton.addEventListener("click", closePause);
  ui.returnStartButton.addEventListener("click", returnToStart);
  ui.closeHelpButton.addEventListener("click", closeHelp);
  ui.lifeSlot.addEventListener("click", useLifeItem);
  ui.anchorSlot.addEventListener("click", useAnchorItem);
  ui.beamSlot.addEventListener("click", useBeamItem);
  for (const button of ui.shopBuyButtons) {
    button.addEventListener("click", () => buyItem(button.dataset.buy));
  }
  for (const button of ui.modeButtons) {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  }

  function getModeSettings() {
    return DIFFICULTY_MODES[state.mode] || DIFFICULTY_MODES.easy;
  }

  function setMode(mode) {
    if (!DIFFICULTY_MODES[mode] || state.started) return;
    state.mode = mode;
    for (const button of ui.modeButtons) {
      button.classList.toggle("selected", button.dataset.mode === mode);
    }
  }

  function resetRun() {
    state.levelNo = 1;
    state.activeLevelNo = 0;
    state.levelRespawnCount = 0;
    state.coins = 0;
    state.lives = 3;
    state.gameOver = false;
    state.shopOpen = false;
    state.pauseOpen = false;
    state.helpOpen = false;
    state.inventory.life = 0;
    state.inventory.anchor = 0;
    state.inventory.beam = 0;
    state.anchor = null;
    state.projectiles = [];
    closeShop();
    closePause();
    closeHelp();
    startLevel(1, false);
  }

  function beginGame() {
    if (state.started) return;
    newRun();
  }

  function newRun() {
    resetRun();
    state.started = true;
    ui.startScreen.classList.add("hidden");
    startMusic();
    showMessage(`第 1 关：${getModeSettings().label}`, "右上角房子进商店 / I 树叶 / O 锚点 / P 光球 / ESC 暂停", 150);
  }

  function startLevel(levelNo, keepRun) {
    if (state.activeLevelNo !== levelNo) {
      state.activeLevelNo = levelNo;
      state.levelRespawnCount = 0;
    }
    level = generateLevel(levelNo);
    const spawnY = (level.spawnRow * TILE) - NORMAL_HEIGHT;
    player = {
      x: level.spawnX,
      y: spawnY,
      w: 12,
      h: NORMAL_HEIGHT,
      vx: 0,
      vy: 0,
      onGround: false,
      coyote: 0,
      jumpsUsed: 0,
      lastSafeX: level.spawnX,
      lastSafeBottom: level.spawnRow * TILE,
      facing: 1,
      crouching: false,
      invuln: keepRun ? 80 : 0,
    };
    cameraX = 0;
    jumpBuffer = 0;
    state.anchor = null;
    state.projectiles = [];
    updateHud();
    refreshMusicTheme();
  }

  function generateLevel(levelNo) {
    const seed = makeSeed(levelNo);
    const rand = mulberry32(seed);
    const baseWidth = 88 + Math.min(levelNo, 80) * 4 + randInt(rand, 0, 24);
    const width = baseWidth * 3;
    const tiles = Array.from({ length: ROWS }, () => Array(width).fill(0));
    const coins = [];
    const enemies = [];
    const hazards = [];
    const decorations = [];
    const themeIndex = (levelNo - 1) % palettes.length;
    const palette = palettes[themeIndex];
    const difficulty = Math.min(1.4, levelNo / 14);
    const mode = getModeSettings();
    const effectiveScale = mode.scale * GLOBAL_DIFFICULTY_BOOST;
    const branchDanger = clamp(mode.branchDanger * GLOBAL_DIFFICULTY_BOOST + (GLOBAL_DIFFICULTY_BOOST - 1) * 0.025, 0, 0.34);
    const enemyFactor = mode.enemyFactor * GLOBAL_DIFFICULTY_BOOST;
    const hazardFactor = mode.hazardFactor * GLOBAL_DIFFICULTY_BOOST;
    const enemySpeed = mode.enemySpeed * (1 + (GLOBAL_DIFFICULTY_BOOST - 1) * 0.12);
    const extraDensity = mode.extraDensity * GLOBAL_DIFFICULTY_BOOST + (GLOBAL_DIFFICULTY_BOOST - 1) * 0.2;

    function setTile(tx, ty, id) {
      if (tx >= 0 && tx < width && ty >= 0 && ty < ROWS) {
        tiles[ty][tx] = id;
      }
    }

    function scaledChance(base, gain, factor, max = 0.92) {
      return clamp(base + difficulty * gain * factor, 0, max);
    }

    function fillGround(x0, x1, top) {
      const a = Math.max(0, Math.floor(x0));
      const b = Math.min(width, Math.ceil(x1));
      for (let tx = a; tx < b; tx += 1) {
        for (let ty = top; ty < ROWS; ty += 1) {
          setTile(tx, ty, ty === top ? 2 : 1);
        }
      }
    }

    function placePlatform(x0, len, row) {
      for (let tx = x0; tx < x0 + len; tx += 1) {
        setTile(tx, row, 3);
      }
    }

    function addCoins(x0, len, row, step = 2) {
      for (let tx = x0; tx < x0 + len; tx += step) {
        if (tx > 4 && tx < width - 5 && row > 1) {
          coins.push({
            x: tx * TILE + 8,
            y: row * TILE + 8,
            r: 5,
            collected: false,
          });
        }
      }
    }

    function addEnemy(tx, surfaceRow) {
      if (tx < 12 || tx > width - 12) return;
      const kind = rand() < scaledChance(0.28, 0.12, enemyFactor, 0.84) ? "hopper" : "walker";
      enemies.push({
        kind,
        x: tx * TILE + 1,
        y: surfaceRow * TILE - 14,
        w: 14,
        h: 14,
        vx: (rand() < 0.5 ? -1 : 1) * (0.34 + difficulty * 0.14) * SPEED_SCALE * enemySpeed,
        vy: 0,
        onGround: false,
        alive: true,
        jumpTimer: randInt(rand, 40, 140),
      });
    }

    function addSpike(tx, surfaceRow) {
      hazards.push({
        type: "spike",
        x: tx * TILE + 2,
        y: surfaceRow * TILE - 8,
        w: 12,
        h: 8,
      });
    }

    function addLava(x0, len) {
      hazards.push({
        type: "lava",
        x: x0 * TILE,
        y: ROWS * TILE - 7,
        w: len * TILE,
        h: 7,
      });
    }

    let top = 11;
    let x = 0;
    fillGround(0, 12, top);
    addCoins(3, 6, top - 3, 2);
    x = 12;

    while (x < width - 14) {
      const roll = rand();

      if (roll < 0.18 + difficulty * 0.05 - branchDanger * 0.2) {
        const len = randInt(rand, 5, 11);
        top = clamp(top + randInt(rand, -1, 1), 9, 11);
        fillGround(x, x + len, top);
        if (rand() < 0.5) addCoins(x + 1, len - 2, top - 3, 2);
        if (rand() < scaledChance(0.2, 0.25, enemyFactor)) addEnemy(x + randInt(rand, 2, Math.max(3, len - 2)), top);
        x += len;
      } else if (roll < 0.36 + difficulty * 0.04 + branchDanger) {
        const gap = randInt(rand, 2, 4 + Math.floor(Math.min(2, difficulty)));
        const platformRow = clamp(top - randInt(rand, 3, 4), 4, 8);
        if (gap >= 4 || rand() < 0.55) {
          placePlatform(x + 1, Math.max(3, gap - 1), platformRow);
          addCoins(x + 1, Math.max(3, gap - 1), platformRow - 2, 1);
        } else {
          addCoins(x + 1, gap, top - 4, 1);
        }
        if (rand() < scaledChance(0.35, 0.25, hazardFactor)) addLava(x, gap);
        x += gap;
      } else if (roll < 0.52) {
        const steps = randInt(rand, 6, 12);
        const direction = rand() < 0.5 ? -1 : 1;
        for (let i = 0; i < steps; i += 1) {
          if (i % 2 === 0 && rand() < 0.7) {
            top = clamp(top + direction, 9, 11);
          }
          fillGround(x + i, x + i + 1, top);
          if (i % 3 === 1 && rand() < 0.5) addCoins(x + i, 1, top - 3, 1);
        }
        x += steps;
      } else if (roll < 0.68 - branchDanger * 0.2) {
        const len = randInt(rand, 6, 13);
        fillGround(x, x + len, top);
        const row = clamp(top - randInt(rand, 3, 5), 4, 8);
        const platformLen = randInt(rand, 3, Math.min(7, len));
        const px = x + randInt(rand, 1, Math.max(1, len - platformLen - 1));
        placePlatform(px, platformLen, row);
        addCoins(px, platformLen, row - 2, 1);
        if (rand() < scaledChance(0.18, 0.25, enemyFactor)) addEnemy(px + Math.floor(platformLen / 2), row);
        if (rand() < scaledChance(0.3, 0.08, enemyFactor)) addEnemy(x + randInt(rand, 2, len - 2), top);
        x += len;
      } else if (roll < 0.82 - branchDanger * 0.25) {
        const len = randInt(rand, 5, 10);
        fillGround(x, x + len, top);
        for (let tx = x + 1; tx < x + len - 1; tx += 1) {
          if (tx % 2 === 0 || rand() < 0.35) {
            setTile(tx, top - 2, 4);
          }
        }
        addCoins(x + 1, len - 2, top - 4, 2);
        x += len;
      } else {
        const len = randInt(rand, 5, 11);
        fillGround(x, x + len, top);
        for (let tx = x + 1; tx < x + len - 1; tx += 1) {
          if (rand() < scaledChance(0.34, 0.14, hazardFactor)) addSpike(tx, top);
        }
        if (rand() < scaledChance(0.28, 0.08, enemyFactor)) addEnemy(x + randInt(rand, 2, len - 2), top);
        addCoins(x + 1, len - 2, top - 4, 3);
        x += len;
      }
    }

    fillGround(x, width, top);
    fillGround(width - 12, width, top);
    addCoins(width - 10, 5, top - 3, 1);

    const extraDanger = Math.floor(width / 48 * extraDensity * (1 + difficulty * 0.35));
    for (let i = 0; i < extraDanger; i += 1) {
      const tx = randInt(rand, 16, width - 16);
      const row = findSurfaceInTiles(tiles, width, tx);
      if (!row || row < 5 || row >= ROWS) continue;
      if (rand() < 0.58) {
        addEnemy(tx, row);
      } else {
        addSpike(tx, row);
      }

      if (effectiveScale >= 6 && rand() < 0.22 + Math.min(0.3, effectiveScale * 0.004)) {
        const neighbor = clamp(tx + (rand() < 0.5 ? -2 : 2), 16, width - 16);
        const neighborRow = findSurfaceInTiles(tiles, width, neighbor);
        if (neighborRow && neighborRow >= 5) addSpike(neighbor, neighborRow);
      }
    }

    for (let i = 0; i < width / 8; i += 1) {
      const wx = randInt(rand, 0, width * TILE);
      decorations.push({
        type: rand() < 0.5 ? "cloud" : "hill",
        x: wx,
        y: randInt(rand, 16, 92),
        w: randInt(rand, 28, 74),
        h: randInt(rand, 12, 38),
        shade: rand(),
      });
    }

    const goalTile = width - 6;
    const goalRow = findSurfaceInTiles(tiles, width, goalTile) || top;

    return {
      seed,
      seedText: seed.toString(16).slice(-4).toUpperCase(),
      width,
      tiles,
      coins,
      enemies,
      hazards,
      decorations,
      palette,
      themeIndex,
      spawnX: 38,
      spawnRow: 11,
      goal: {
        x: goalTile * TILE + 4,
        y: (goalRow - 5) * TILE,
        w: 12,
        h: 5 * TILE,
        row: goalRow,
      },
    };
  }

  function update() {
    if (!state.started) {
      updateHud();
      return;
    }

    if (state.gameOver) {
      updateHud();
      return;
    }

    if (state.shopOpen || state.pauseOpen || state.helpOpen) {
      updateHud();
      if (state.pauseOpen) updatePauseInfo();
      return;
    }

    if (jumpBuffer > 0) jumpBuffer -= 1;
    if (player.invuln > 0) player.invuln -= 1;

    applyCrouch();
    movePlayer();
    updateEnemies();
    updateProjectiles();
    collectCoins();
    checkHazards();
    checkGoal();

    if (player.y > FALL_DEATH_Y) {
      hurtPlayer("fall");
    }

    const worldW = level.width * TILE;
    const target = player.x - VIEW_W * 0.38;
    cameraX += (clamp(target, 0, Math.max(0, worldW - VIEW_W)) - cameraX) * 0.14;

    if (state.messageTimer > 0) {
      state.messageTimer -= 1;
      if (state.messageTimer <= 0) ui.message.classList.remove("show");
    }

    updateHud();
  }

  function applyCrouch() {
    const wantsCrouch = !!keys.s;
    const wantedHeight = wantsCrouch ? CROUCH_HEIGHT : NORMAL_HEIGHT;
    if (player.h === wantedHeight) {
      player.crouching = wantsCrouch;
      return;
    }

    const bottom = player.y + player.h;
    const test = {
      x: player.x,
      y: bottom - wantedHeight,
      w: player.w,
      h: wantedHeight,
    };

    if (wantedHeight < player.h || !rectHitsTiles(test)) {
      player.y = bottom - wantedHeight;
      player.h = wantedHeight;
      player.crouching = wantedHeight === CROUCH_HEIGHT;
    } else {
      player.crouching = true;
    }
  }

  function movePlayer() {
    const accel = (player.crouching ? 0.27 : 0.45) * SPEED_SCALE;
    const maxSpeed = (player.crouching ? 1.05 : 2.08) * SPEED_SCALE;
    const friction = player.onGround ? 0.78 : 0.94;

    if (keys.a) {
      player.vx -= accel;
      player.facing = -1;
    }
    if (keys.d) {
      player.vx += accel;
      player.facing = 1;
    }
    if (!keys.a && !keys.d) player.vx *= friction;
    player.vx = clamp(player.vx, -maxSpeed, maxSpeed);

    const canGroundJump = player.onGround || player.coyote > 0;
    const canDoubleJump = !canGroundJump && player.jumpsUsed < 2;
    if (jumpBuffer > 0 && !player.crouching && (canGroundJump || canDoubleJump)) {
      player.vy = canGroundJump ? -JUMP_SPEED : -DOUBLE_JUMP_SPEED;
      player.onGround = false;
      player.coyote = 0;
      player.jumpsUsed = canGroundJump ? 1 : 2;
      jumpBuffer = 0;
      playSfx("jump");
    }

    if (!keys.w && player.vy < -2.4 * SPEED_SCALE) {
      player.vy += JUMP_CUT_SPEED;
    }

    player.vy = Math.min(MAX_FALL, player.vy + GRAVITY);
    player.onGround = false;
    moveEntityX(player);
    moveEntityY(player);

    if (player.onGround) {
      player.coyote = 7;
      player.jumpsUsed = 0;
      player.lastSafeX = player.x;
      player.lastSafeBottom = player.y + player.h;
    } else {
      player.coyote = Math.max(0, player.coyote - 1);
    }
  }

  function updateEnemies() {
    for (const enemy of level.enemies) {
      if (!enemy.alive) continue;

      enemy.vy = Math.min(MAX_FALL, enemy.vy + GRAVITY);
      if (enemy.kind === "hopper") {
        enemy.jumpTimer -= 1;
        if (enemy.onGround && enemy.jumpTimer <= 0) {
          enemy.vy = -HOPPER_JUMP_SPEED;
          enemy.jumpTimer = 70 + ((enemy.x | 0) % 70);
        }
      }

      enemy.onGround = false;
      moveEntityX(enemy);
      moveEntityY(enemy);

      const dir = Math.sign(enemy.vx) || 1;
      const footX = dir > 0 ? enemy.x + enemy.w + 1 : enemy.x - 1;
      const footY = enemy.y + enemy.h + 2;
      if (enemy.onGround && !isSolidTile(Math.floor(footX / TILE), Math.floor(footY / TILE))) {
        enemy.vx *= -1;
      }

      if (enemy.y > ROWS * TILE + 24) {
        enemy.alive = false;
      }

      if (enemy.alive && rectsOverlap(player, enemy)) {
        const stomp = player.vy > 0 && player.y + player.h <= enemy.y + 9;
        if (stomp) {
          enemy.alive = false;
          player.vy = -STOMP_BOUNCE_SPEED;
          player.jumpsUsed = 1;
          state.coins += 2;
          playSfx("stomp");
        } else {
          hurtPlayer();
        }
      }
    }
  }

  function moveEntityX(entity) {
    entity.x += entity.vx;
    if (entity.vx > 0) {
      const tx = Math.floor((entity.x + entity.w) / TILE);
      const top = Math.floor(entity.y / TILE);
      const bottom = Math.floor((entity.y + entity.h - 0.01) / TILE);
      for (let ty = top; ty <= bottom; ty += 1) {
        if (isSolidTile(tx, ty)) {
          entity.x = tx * TILE - entity.w - 0.01;
          entity.vx = entity === player ? 0 : -Math.abs(entity.vx);
          return;
        }
      }
    } else if (entity.vx < 0) {
      const tx = Math.floor(entity.x / TILE);
      const top = Math.floor(entity.y / TILE);
      const bottom = Math.floor((entity.y + entity.h - 0.01) / TILE);
      for (let ty = top; ty <= bottom; ty += 1) {
        if (isSolidTile(tx, ty)) {
          entity.x = (tx + 1) * TILE + 0.01;
          entity.vx = entity === player ? 0 : Math.abs(entity.vx);
          return;
        }
      }
    }
  }

  function moveEntityY(entity) {
    entity.y += entity.vy;
    if (entity.vy > 0) {
      const ty = Math.floor((entity.y + entity.h) / TILE);
      const left = Math.floor(entity.x / TILE);
      const right = Math.floor((entity.x + entity.w - 0.01) / TILE);
      for (let tx = left; tx <= right; tx += 1) {
        if (isSolidTile(tx, ty)) {
          entity.y = ty * TILE - entity.h - 0.01;
          entity.vy = 0;
          entity.onGround = true;
          return;
        }
      }
    } else if (entity.vy < 0) {
      const ty = Math.floor(entity.y / TILE);
      const left = Math.floor(entity.x / TILE);
      const right = Math.floor((entity.x + entity.w - 0.01) / TILE);
      for (let tx = left; tx <= right; tx += 1) {
        if (isSolidTile(tx, ty)) {
          entity.y = (ty + 1) * TILE + 0.01;
          entity.vy = 0;
          return;
        }
      }
    }
  }

  function collectCoins() {
    for (const coin of level.coins) {
      if (coin.collected) continue;
      const box = { x: coin.x - coin.r, y: coin.y - coin.r, w: coin.r * 2, h: coin.r * 2 };
      if (rectsOverlap(player, box)) {
        coin.collected = true;
        state.coins += 1;
        playSfx("coin");
        if (state.coins > 0 && state.coins % 60 === 0) {
          state.lives = Math.min(9, state.lives + 1);
          showMessage("额外生命", "收集 60 金币获得 1 点生命", 80);
        }
      }
    }
  }

  function updateProjectiles() {
    const worldW = level.width * TILE;
    for (const orb of state.projectiles) {
      if (!orb.active) continue;
      orb.x += orb.vx;
      orb.age += 1;

      if (
        orb.age > orb.maxAge ||
        orb.x < -32 ||
        orb.x > worldW + 32 ||
        rectHitsTiles(orb)
      ) {
        orb.active = false;
        continue;
      }

      for (const enemy of level.enemies) {
        if (!enemy.alive || !rectsOverlap(orb, enemy)) continue;
        enemy.alive = false;
        state.coins += 15;
        playSfx("coin");
      }
    }

    state.projectiles = state.projectiles.filter((orb) => orb.active);
  }

  function openShop() {
    if (!state.started || state.gameOver || state.pauseOpen || state.helpOpen) return;
    state.shopOpen = true;
    ui.shopScreen.classList.remove("hidden");
    updateHud();
  }

  function closeShop() {
    state.shopOpen = false;
    ui.shopScreen.classList.add("hidden");
    if (level) updateHud();
  }

  function openPause() {
    if (!state.started || state.gameOver || state.helpOpen) return;
    state.shopOpen = false;
    ui.shopScreen.classList.add("hidden");
    state.pauseOpen = true;
    updatePauseInfo();
    ui.pauseScreen.classList.remove("hidden");
    updateHud();
  }

  function closePause() {
    state.pauseOpen = false;
    ui.pauseScreen.classList.add("hidden");
    if (level) updateHud();
  }

  function openHelp() {
    if (state.pauseOpen) closePause();
    if (state.shopOpen) closeShop();
    state.helpOpen = true;
    ui.helpScreen.classList.remove("hidden");
    updateHud();
  }

  function closeHelp() {
    state.helpOpen = false;
    ui.helpScreen.classList.add("hidden");
    if (level) updateHud();
  }

  function returnToStart() {
    stopMusic();
    state.started = false;
    state.gameOver = false;
    state.shopOpen = false;
    state.pauseOpen = false;
    state.helpOpen = false;
    state.messageTimer = 0;
    ui.message.classList.remove("show");
    ui.shopScreen.classList.add("hidden");
    ui.pauseScreen.classList.add("hidden");
    ui.helpScreen.classList.add("hidden");
    ui.startScreen.classList.remove("hidden");
    resetRun();
    for (const button of ui.modeButtons) {
      button.classList.toggle("selected", button.dataset.mode === state.mode);
    }
    updateHud();
  }

  function updatePauseInfo() {
    if (!level || !player) return;
    const aliveEnemies = level.enemies.filter((enemy) => enemy.alive).length;
    const mode = getModeSettings();
    const boostedPercent = mode.percent * GLOBAL_DIFFICULTY_BOOST;
    ui.pauseLevel.textContent = String(state.levelNo);
    ui.pauseScene.textContent = level.palette.name;
    ui.pauseMode.textContent = `${mode.label}（${boostedPercent}%）`;
    ui.pauseSeed.textContent = level.seedText;
    ui.pauseLength.textContent = `${level.width} 格`;
    ui.pauseEnemy.textContent = `${aliveEnemies} / ${level.enemies.length}`;
    ui.pauseHazard.textContent = String(level.hazards.length);
    ui.pauseRespawn.textContent = String(state.levelRespawnCount);
    ui.pauseLife.textContent = String(state.lives);
    ui.pauseCoin.textContent = String(state.coins);
    ui.pausePosition.textContent = `${Math.floor(player.x / TILE)}, ${Math.floor(player.y / TILE)}`;
    ui.pauseState.textContent = player.onGround ? "站在地面" : "空中";
    ui.pauseItem.textContent = `树叶 ${state.inventory.life} / 锚点 ${state.inventory.anchor} / 龟派 ${state.inventory.beam}`;
    ui.pauseAnchor.textContent = state.anchor ? "已放置" : "未放置";
  }

  function buyItem(item) {
    const cost = ITEM_COSTS[item];
    if (!cost) return;
    if (state.coins < cost) {
      showMessage("金币不足", `需要 ${cost} 金币`, 70);
      playSfx("hurt");
      return;
    }

    state.coins -= cost;
    state.inventory[item] += 1;
    showMessage("购买成功", `${ITEM_NAMES[item]} 已加入道具栏`, 70);
    playSfx("coin");
    updateHud();
  }

  function useLifeItem() {
    if (!state.started || state.gameOver || state.shopOpen || state.pauseOpen || state.helpOpen) return;
    if (state.inventory.life <= 0) {
      showMessage("没有生命树叶", "可在商店购买", 70);
      return;
    }

    state.inventory.life -= 1;
    state.lives += 1;
    showMessage("生命 +1", `当前生命：${state.lives}`, 80);
    playSfx("goal");
    updateHud();
  }

  function useAnchorItem() {
    if (!state.started || state.gameOver || state.shopOpen || state.pauseOpen || state.helpOpen) return;

    if (state.anchor) {
      if (state.anchor.levelNo !== state.levelNo) {
        state.anchor = null;
        showMessage("锚点失效", "锚点只能在同一关使用", 70);
        updateHud();
        return;
      }

      player.x = state.anchor.x;
      player.y = state.anchor.bottom - player.h;
      player.vx = 0;
      player.vy = 0;
      player.invuln = Math.max(player.invuln, 50);
      cameraX = clamp(player.x - VIEW_W * 0.38, 0, Math.max(0, level.width * TILE - VIEW_W));
      state.anchor = null;
      showMessage("已返回锚点", "锚点小树已消耗", 70);
      playSfx("goal");
      updateHud();
      return;
    }

    if (state.inventory.anchor <= 0) {
      showMessage("没有锚点小树", "可在商店购买", 70);
      return;
    }

    if (!player.onGround) {
      showMessage("只能放在地面", "落地后再按 O 放置", 70);
      return;
    }

    state.inventory.anchor -= 1;
    state.anchor = {
      levelNo: state.levelNo,
      x: player.x,
      bottom: player.y + player.h,
    };
    showMessage("锚点已放置", "再次按 O 返回这里", 80);
    playSfx("coin");
    updateHud();
  }

  function useBeamItem() {
    if (!state.started || state.gameOver || state.shopOpen || state.pauseOpen || state.helpOpen) return;
    if (state.inventory.beam <= 0) {
      showMessage("没有龟派气功", "可在商店购买", 70);
      return;
    }

    const dir = player.facing >= 0 ? 1 : -1;
    state.inventory.beam -= 1;
    state.projectiles.push({
      x: player.x + (dir > 0 ? player.w + 2 : -16),
      y: player.y + 8,
      w: 16,
      h: 12,
      vx: dir * 1.4,
      age: 0,
      maxAge: 420,
      active: true,
      dir,
    });
    showMessage("龟派气功", "击中敌人奖励 15 金币", 60);
    playSfx("beam");
    updateHud();
  }

  function checkHazards() {
    for (const hazard of level.hazards) {
      if (rectsOverlap(player, hazard)) {
        hurtPlayer();
        return;
      }
    }
  }

  function checkGoal() {
    if (rectsOverlap(player, level.goal) || player.x > level.goal.x + 12) {
      playSfx("goal");
      state.levelNo += 1;
      if (state.levelNo % 5 === 0) {
        state.lives = Math.min(9, state.lives + 1);
      }
      startLevel(state.levelNo, false);
      showMessage(`第 ${state.levelNo} 关：${getModeSettings().label}`, `${level.palette.name} 世界 / 种子 ${level.seedText}`, 120);
    }
  }

  function hurtPlayer(reason = "hit") {
    if ((reason !== "fall" && player.invuln > 0) || state.gameOver) return;
    state.lives -= 1;
    playSfx(reason === "fall" ? "fall" : "hurt");

    if (state.lives <= 0) {
      state.levelRespawnCount += 1;
      const earnedRespawnReward = state.levelRespawnCount > RESPAWN_REWARD_THRESHOLD;
      if (earnedRespawnReward) {
        state.coins += RESPAWN_REWARD_COINS;
        playSfx("coin");
      }

      player.x = level.spawnX;
      player.y = level.spawnRow * TILE - NORMAL_HEIGHT;
      player.w = 12;
      player.h = NORMAL_HEIGHT;
      player.vx = 0;
      player.vy = 0;
      player.jumpsUsed = 0;
      player.invuln = 140;
      player.crouching = false;
      player.lastSafeX = level.spawnX;
      player.lastSafeBottom = level.spawnRow * TILE;
      state.lives = 3;
      state.anchor = null;
      state.projectiles = [];
      cameraX = 0;
      showMessage(
        "生命耗尽",
        earnedRespawnReward
          ? `第 ${state.levelRespawnCount} 次回出生点，奖励 ${RESPAWN_REWARD_COINS} 金币`
          : `第 ${state.levelRespawnCount} 次回出生点，生命恢复为 3`,
        120
      );
      updateHud();
      return;
    }

    if (reason === "fall") {
      player.x = player.lastSafeX;
      player.y = player.lastSafeBottom - player.h;
      cameraX = clamp(player.x - VIEW_W * 0.38, 0, Math.max(0, level.width * TILE - VIEW_W));
    }

    player.vx = 0;
    player.vy = 0;
    player.jumpsUsed = 0;
    player.invuln = 120;
    player.crouching = false;
    state.projectiles = [];
    showMessage(reason === "fall" ? "掉落受伤" : "受到伤害", `剩余生命：${state.lives}`, 85);
  }

  function render() {
    drawBackground();
    drawTiles();
    drawHazards();
    drawAnchor();
    drawCoins();
    drawGoal();
    drawEnemies();
    drawProjectiles();
    drawPlayer();
  }

  function drawBackground() {
    const p = level.palette;
    ctx.fillStyle = p.sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    for (let y = 0; y < VIEW_H; y += 8) {
      for (let x = 0; x < VIEW_W; x += 8) {
        if (((x + y + level.seed) & 24) === 0) {
          ctx.fillStyle = p.sky2;
          ctx.globalAlpha = 0.18;
          ctx.fillRect(x, y, 8, 8);
        }
      }
    }
    ctx.globalAlpha = 1;

    for (const deco of level.decorations) {
      const sx = Math.floor(deco.x - cameraX * (deco.type === "cloud" ? 0.28 : 0.45));
      if (sx < -deco.w - 20 || sx > VIEW_W + 20) continue;
      if (deco.type === "cloud") {
        drawCloud(sx, deco.y, deco.w, deco.h, deco.shade);
      } else {
        drawHill(sx, 154, deco.w, deco.h, deco.shade);
      }
    }
  }

  function drawCloud(x, y, w, h, shade) {
    ctx.fillStyle = shade > 0.5 ? "#fff4d7" : "#d7fbff";
    const block = 8;
    ctx.fillRect(x, y + block, w, h);
    ctx.fillRect(x + block, y, w - block * 2, h + block);
    ctx.fillRect(x + block * 2, y - block, Math.max(block, w - block * 4), h + block);
  }

  function drawHill(x, baseY, w, h, shade) {
    const p = level.palette;
    ctx.fillStyle = shade > 0.45 ? p.hill : p.hill2;
    for (let i = 0; i < h; i += 8) {
      const inset = Math.floor((i / h) * w * 0.45 / 8) * 8;
      ctx.fillRect(x + inset, baseY - i, Math.max(8, w - inset * 2), 8);
    }
  }

  function drawTiles() {
    const start = Math.max(0, Math.floor(cameraX / TILE) - 1);
    const end = Math.min(level.width, Math.ceil((cameraX + VIEW_W) / TILE) + 1);
    for (let ty = 0; ty < ROWS; ty += 1) {
      for (let tx = start; tx < end; tx += 1) {
        const id = level.tiles[ty][tx];
        if (!id) continue;
        drawTile(id, tx, ty, Math.floor(tx * TILE - cameraX), ty * TILE);
      }
    }
  }

  function drawTile(id, tx, ty, sx, sy) {
    const p = level.palette;
    if (id === 2) {
      ctx.fillStyle = p.dirt;
      ctx.fillRect(sx, sy + 5, TILE, TILE - 5);
      ctx.fillStyle = p.grass;
      ctx.fillRect(sx, sy, TILE, 6);
      ctx.fillStyle = p.grass2;
      ctx.fillRect(sx + 1, sy + 6, 5, 3);
      ctx.fillRect(sx + 9, sy + 6, 6, 3);
      addTileFlecks(sx, sy, tx, ty, p.dirt2, 3);
      return;
    }

    if (id === 1) {
      ctx.fillStyle = p.dirt;
      ctx.fillRect(sx, sy, TILE, TILE);
      addTileFlecks(sx, sy, tx, ty, p.dirt2, 5);
      return;
    }

    if (id === 3) {
      ctx.fillStyle = p.brick;
      ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = p.brick2;
      ctx.fillRect(sx, sy + 7, TILE, 2);
      ctx.fillRect(sx + 7, sy, 2, TILE);
      addTileFlecks(sx, sy, tx, ty, "#ffd18a", 2);
      return;
    }

    ctx.fillStyle = p.brick2;
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = p.brick;
    ctx.fillRect(sx + 2, sy + 2, 12, 5);
    ctx.fillRect(sx + 2, sy + 10, 12, 4);
  }

  function addTileFlecks(sx, sy, tx, ty, color, count) {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i += 1) {
      const h = hash2(tx + i * 13, ty + i * 7, level.seed);
      const px = sx + 2 + (h % 11);
      const py = sy + 2 + ((h >> 8) % 11);
      ctx.fillRect(px, py, 3, 3);
    }
  }

  function drawHazards() {
    for (const hazard of level.hazards) {
      const sx = Math.floor(hazard.x - cameraX);
      if (sx < -32 || sx > VIEW_W + 32) continue;
      if (hazard.type === "lava") {
        ctx.fillStyle = "#ff4d32";
        ctx.fillRect(sx, hazard.y, hazard.w, hazard.h);
        ctx.fillStyle = "#ffd447";
        for (let x = 0; x < hazard.w; x += 14) {
          ctx.fillRect(sx + x + 2, hazard.y + 1, 7, 2);
        }
      } else {
        ctx.fillStyle = "#6d213c";
        ctx.fillRect(sx, hazard.y + 6, hazard.w, 2);
        ctx.fillStyle = "#ff3864";
        ctx.fillRect(sx + 5, hazard.y, 2, 8);
        ctx.fillRect(sx + 3, hazard.y + 3, 6, 3);
        ctx.fillStyle = "#ffd1dc";
        ctx.fillRect(sx + 5, hazard.y + 1, 2, 2);
      }
    }
  }

  function drawAnchor() {
    if (!state.anchor || state.anchor.levelNo !== state.levelNo) return;
    const sx = Math.floor(state.anchor.x - cameraX);
    const sy = Math.floor(state.anchor.bottom);
    if (sx < -24 || sx > VIEW_W + 24) return;

    ctx.fillStyle = "#87552d";
    ctx.fillRect(sx + 5, sy - 12, 5, 12);
    ctx.fillStyle = "#f2a93b";
    ctx.fillRect(sx + 1, sy - 15, 13, 5);
    ctx.fillStyle = "#ffe66b";
    ctx.fillRect(sx + 3, sy - 23, 9, 8);
    ctx.fillRect(sx, sy - 17, 15, 5);
    ctx.fillStyle = "#fff4a3";
    ctx.fillRect(sx + 6, sy - 20, 3, 3);
  }

  function drawCoins() {
    for (const coin of level.coins) {
      if (coin.collected) continue;
      const sx = Math.floor(coin.x - cameraX);
      if (sx < -20 || sx > VIEW_W + 20) continue;
      ctx.fillStyle = "#8a5b00";
      ctx.fillRect(sx - 4, coin.y - 5, 8, 10);
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(sx - 3, coin.y - 6, 6, 12);
      ctx.fillStyle = "#fff4a3";
      ctx.fillRect(sx - 1, coin.y - 4, 2, 8);
    }
  }

  function drawGoal() {
    const goal = level.goal;
    const sx = Math.floor(goal.x - cameraX);
    ctx.fillStyle = "#fff4d7";
    ctx.fillRect(sx + 5, goal.y, 3, goal.h);
    ctx.fillStyle = level.palette.accent;
    ctx.fillRect(sx + 8, goal.y + 4, 22, 9);
    ctx.fillRect(sx + 8, goal.y + 13, 14, 7);
    ctx.fillStyle = "#111827";
    ctx.fillRect(sx + 12, goal.y + 7, 3, 3);
  }

  function drawEnemies() {
    for (const enemy of level.enemies) {
      if (!enemy.alive) continue;
      const sx = Math.floor(enemy.x - cameraX);
      if (sx < -24 || sx > VIEW_W + 24) continue;
      const sy = Math.floor(enemy.y);
      ctx.fillStyle = enemy.kind === "hopper" ? "#7b3ff2" : "#c46a2b";
      ctx.fillRect(sx + 1, sy + 4, 12, 9);
      ctx.fillStyle = enemy.kind === "hopper" ? "#b69cff" : "#f7b267";
      ctx.fillRect(sx + 3, sy + 1, 8, 5);
      ctx.fillStyle = "#111827";
      ctx.fillRect(sx + 4, sy + 5, 2, 2);
      ctx.fillRect(sx + 9, sy + 5, 2, 2);
      ctx.fillStyle = "#2b1a18";
      ctx.fillRect(sx + 2, sy + 13, 4, 2);
      ctx.fillRect(sx + 8, sy + 13, 4, 2);
    }
  }

  function drawProjectiles() {
    for (const orb of state.projectiles) {
      const sx = Math.floor(orb.x - cameraX);
      const sy = Math.floor(orb.y);
      if (sx < -32 || sx > VIEW_W + 32) continue;

      const tail = orb.dir > 0 ? -1 : 1;
      ctx.fillStyle = "rgba(255, 244, 215, 0.45)";
      ctx.fillRect(sx + tail * 14, sy + 4, 14, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx + 3, sy + 2, 10, 8);
      ctx.fillRect(sx + 1, sy + 4, 14, 4);
      ctx.fillStyle = "#8fe6ff";
      ctx.fillRect(sx + 5, sy + 4, 6, 4);
      ctx.fillStyle = "#fff4d7";
      ctx.fillRect(sx + 7, sy, 4, 12);
    }
  }

  function drawPlayer() {
    if (player.invuln > 0 && Math.floor(player.invuln / 6) % 2 === 0) return;
    const sx = Math.floor(player.x - cameraX);
    const sy = Math.floor(player.y);
    const crouch = player.h < NORMAL_HEIGHT;

    ctx.fillStyle = "#17203a";
    ctx.fillRect(sx + 2, sy + player.h, player.w + 2, 2);

    ctx.fillStyle = "#ff3864";
    ctx.fillRect(sx + 2, sy, 10, crouch ? 5 : 7);
    ctx.fillStyle = "#ffd0a8";
    ctx.fillRect(sx + 3, sy + (crouch ? 5 : 7), 8, crouch ? 5 : 7);
    ctx.fillStyle = "#111827";
    ctx.fillRect(sx + 8, sy + (crouch ? 7 : 10), 2, 2);

    ctx.fillStyle = "#2fd6ff";
    ctx.fillRect(sx + 1, sy + (crouch ? 10 : 14), 12, crouch ? 6 : 10);
    ctx.fillStyle = "#1867c9";
    ctx.fillRect(sx + 3, sy + player.h - 5, 3, 5);
    ctx.fillRect(sx + 8, sy + player.h - 5, 3, 5);
    ctx.fillStyle = "#fff4d7";
    ctx.fillRect(sx + 1, sy + (crouch ? 12 : 16), 3, 4);
    ctx.fillRect(sx + 10, sy + (crouch ? 12 : 16), 3, 4);
  }

  function isSolidTile(tx, ty) {
    if (ty < 0) return false;
    if (ty >= ROWS) return false;
    if (tx < 0 || tx >= level.width) return true;
    return level.tiles[ty][tx] > 0;
  }

  function rectHitsTiles(rect) {
    const left = Math.floor(rect.x / TILE);
    const right = Math.floor((rect.x + rect.w - 0.01) / TILE);
    const top = Math.floor(rect.y / TILE);
    const bottom = Math.floor((rect.y + rect.h - 0.01) / TILE);
    for (let ty = top; ty <= bottom; ty += 1) {
      for (let tx = left; tx <= right; tx += 1) {
        if (isSolidTile(tx, ty)) return true;
      }
    }
    return false;
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function findSurfaceInTiles(tiles, width, tx) {
    if (tx < 0 || tx >= width) return null;
    for (let ty = 0; ty < ROWS; ty += 1) {
      if (tiles[ty][tx] > 0) return ty;
    }
    return null;
  }

  function updateHud() {
    ui.level.textContent = String(state.levelNo);
    ui.coins.textContent = String(state.coins);
    ui.lives.textContent = String(state.lives);
    ui.seed.textContent = level ? level.seedText : "0000";
    ui.lifeItem.textContent = String(state.inventory.life);
    ui.anchorItem.textContent = String(state.inventory.anchor);
    ui.beamItem.textContent = String(state.inventory.beam);
    ui.shopCoin.textContent = String(state.coins);
    ui.anchorSlot.classList.toggle("active", !!state.anchor);
    ui.lifeSlot.disabled = !state.started || state.gameOver || state.shopOpen || state.pauseOpen || state.helpOpen;
    ui.anchorSlot.disabled = !state.started || state.gameOver || state.shopOpen || state.pauseOpen || state.helpOpen;
    ui.beamSlot.disabled = !state.started || state.gameOver || state.shopOpen || state.pauseOpen || state.helpOpen;
    updateShopButtons();
  }

  function updateShopButtons() {
    for (const button of ui.shopBuyButtons) {
      const cost = ITEM_COSTS[button.dataset.buy] || 0;
      button.disabled = !state.started || state.gameOver || state.coins < cost;
    }
  }

  function showMessage(title, subtitle, frames = MESSAGE_DURATION_FRAMES) {
    ui.title.textContent = title;
    ui.subtitle.textContent = subtitle;
    ui.message.classList.add("show");
    state.messageTimer = Number.isFinite(frames) ? MESSAGE_DURATION_FRAMES : frames;
  }

  function initAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      audio.enabled = false;
      updateMusicButton();
      return false;
    }

    audio.ctx = new AudioCtor();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.13;
    audio.master.connect(audio.ctx.destination);
    return true;
  }

  function currentMusicTheme() {
    if (!level) return MUSIC_THEMES[0];
    return MUSIC_THEMES[level.themeIndex % MUSIC_THEMES.length] || MUSIC_THEMES[0];
  }

  function refreshMusicTheme() {
    if (!audio.running) return;
    if (audio.timer) clearInterval(audio.timer);
    audio.step = 0;
    tickMusic();
    audio.timer = setInterval(tickMusic, currentMusicTheme().interval);
  }

  function startMusic() {
    if (!audio.enabled) {
      updateMusicButton();
      return;
    }
    if (!audio.ctx && !initAudio()) return;
    if (audio.ctx.state === "suspended") audio.ctx.resume();
    if (audio.running) {
      updateMusicButton();
      return;
    }

    audio.running = true;
    audio.step = 0;
    tickMusic();
    audio.timer = setInterval(tickMusic, currentMusicTheme().interval);
    updateMusicButton();
  }

  function stopMusic() {
    if (audio.timer) {
      clearInterval(audio.timer);
      audio.timer = null;
    }
    audio.running = false;
    updateMusicButton();
  }

  function toggleMusic() {
    audio.enabled = !audio.enabled;
    if (audio.enabled && state.started) {
      startMusic();
    } else {
      stopMusic();
    }
    updateMusicButton();
  }

  function updateMusicButton() {
    ui.musicButton.textContent = audio.enabled ? "\u97f3\u4e50\u5f00" : "\u97f3\u4e50\u5173";
  }

  function tickMusic() {
    if (!audio.running || !audio.enabled || !audio.ctx) return;

    const t = audio.ctx.currentTime + 0.035;
    const theme = currentMusicTheme();
    const step = audio.step;
    const lead = noteFreq(theme.melody[step % theme.melody.length]);
    const low = noteFreq(theme.bass[step % theme.bass.length]);

    if (lead) playTone(lead, t, theme.leadDur, 0.1, theme.leadType);
    if (low) playTone(low, t, theme.bassDur, 0.08, theme.bassType);
    if (step % 4 === 0) playTone(85, t, 0.05, 0.12, "square");
    if (step % 4 === 2) playTone(theme.interval < 150 ? 820 : 650, t, 0.025, 0.035, "square");

    audio.step = (audio.step + 1) % 64;
  }

  function playSfx(kind) {
    if (!audio.enabled) return;
    if (!audio.ctx && !initAudio()) return;
    if (audio.ctx.state === "suspended") audio.ctx.resume();

    const now = audio.ctx.currentTime + 0.01;
    if (kind === "jump") {
      playTone(420, now, 0.045, 0.11, "square");
      playTone(640, now + 0.045, 0.06, 0.08, "square");
    } else if (kind === "coin") {
      playTone(880, now, 0.045, 0.1, "square");
      playTone(1320, now + 0.05, 0.07, 0.08, "square");
    } else if (kind === "stomp") {
      playTone(190, now, 0.06, 0.11, "triangle");
      playTone(120, now + 0.045, 0.08, 0.08, "triangle");
    } else if (kind === "goal") {
      playTone(523, now, 0.07, 0.1, "square");
      playTone(659, now + 0.08, 0.07, 0.1, "square");
      playTone(784, now + 0.16, 0.12, 0.1, "square");
    } else if (kind === "beam") {
      playTone(520, now, 0.05, 0.09, "sawtooth");
      playTone(760, now + 0.04, 0.08, 0.09, "square");
      playTone(1040, now + 0.09, 0.09, 0.07, "square");
    } else {
      playTone(kind === "fall" ? 140 : 180, now, 0.16, 0.11, "sawtooth");
      playTone(98, now + 0.12, 0.18, 0.08, "sawtooth");
    }
  }

  function playTone(freq, start, duration, volume, type) {
    if (!freq || !audio.ctx || !audio.master) return;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function noteFreq(note) {
    if (!note) return 0;
    const match = /^([A-G]#?)(\d)$/.exec(note);
    if (!match) return 0;
    const names = {
      C: 0,
      "C#": 1,
      D: 2,
      "D#": 3,
      E: 4,
      F: 5,
      "F#": 6,
      G: 7,
      "G#": 8,
      A: 9,
      "A#": 10,
      B: 11,
    };
    const semitone = names[match[1]] + (Number(match[2]) + 1) * 12;
    return 440 * Math.pow(2, (semitone - 69) / 12);
  }

  function loop() {
    update();
    render();
    requestAnimationFrame(loop);
  }

  function makeSeed(levelNo) {
    let x = Math.imul(levelNo ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
    x ^= x >>> 13;
    x = Math.imul(x, 0xc2b2ae35) >>> 0;
    x ^= x >>> 16;
    return x >>> 0;
  }

  function mulberry32(seed) {
    return function next() {
      let t = seed += 0x6d2b79f5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(rand, min, max) {
    return Math.floor(rand() * (max - min + 1)) + min;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function hash2(a, b, c) {
    let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ c;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  resetRun();
  updateMusicButton();
  requestAnimationFrame(loop);
})();
