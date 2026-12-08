const GameModel = {
  GRID_SIZE: 20,
  TILE_SIZE: 20,
  QUOTES: [
    'ЗДАРОВА, ЧУМБА! ЧИП ВЗЛОМАН',
    'ВСТАВАЙ, САМУРАЙ... ЖГИ ЛЁД!',
    'ПРЕДЕЛ НЕ ПРЕДЕЛ, ДЭВИД!',
    'САНДЕВИСТАН НА ПОЛНУЮ!',
    'ПРИВЕТ ОТ ДЖОННИ СИЛЬВЕРХЕНДА',
    'ГОРИ, АРАСАКА! +10 ЭДДИ',
    'ЧИСТАЯ РАБОТА, НЕТРАННЕР!',
    'ВЫСШАЯ ЛИГА НАЙТ-СИТИ!'
  ],
  HEADER_CHATTER: [
    'ЗДАРОВА, ЧУМБА // КАНАЛ ОТКРЫТ',
    'ВСТАВАЙ, САМУРАЙ // РЕЖИМ РЕЗНИ',
    'САНДЕВИСТАН // ПОЛНЫЙ ФОРСАЖ',
    'ОСТОРОЖНЕЕ С ХРОМОМ, ЧУМБА',
    'ВЫСШАЯ ЛИГА // ПОСМЕРТИЕ'
  ],

  state: {
    snake: [],
    afterimages: [],
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    apple: { x: 15, y: 10 },
    score: 0,
    isStarted: false,
    isGameOver: false,
    currentChatter: 'ЗДАРОВА, ЧУМБА // КАНАЛ ОТКРЫТ',
    activeBanner: null,
    constrictEffects: [],
    skullEffects: [],
    sparks: []
  },

  initState() {
    this.state.snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
      { x: 7, y: 10 }
    ];
    this.state.afterimages = [];
    this.state.direction = { x: 1, y: 0 };
    this.state.nextDirection = { x: 1, y: 0 };
    this.state.score = 0;
    this.state.isGameOver = false;
    this.state.currentChatter = this.HEADER_CHATTER.slice(0, 1).pop();
    this.state.activeBanner = null;
    this.state.constrictEffects = [];
    this.state.skullEffects = [];
    this.state.sparks = [];
    this.spawnApple();
  },

  spawnApple() {
    let valid = false;
    while (!valid) {
      const rx = Math.floor(Math.random() * this.GRID_SIZE);
      const ry = Math.floor(Math.random() * this.GRID_SIZE);
      const occupied = this.state.snake.some(seg => seg.x === rx && seg.y === ry);
      if (!occupied) {
        this.state.apple = { x: rx, y: ry };
        valid = true;
      }
    }
  },

  setDirection(newDir) {
    if (!this.state.isStarted || this.state.isGameOver) return;
    const isOpposite =
      newDir.x === -this.state.direction.x && newDir.y === -this.state.direction.y;
    if (!isOpposite) {
      if (newDir.x !== this.state.nextDirection.x || newDir.y !== this.state.nextDirection.y) {
        const head = this.state.snake.slice(0, 1).pop();
        if (head) {
          this.addSparks(
            head.x * this.TILE_SIZE + this.TILE_SIZE / 2,
            head.y * this.TILE_SIZE + this.TILE_SIZE / 2,
            7
          );
        }
      }
      this.state.nextDirection = newDir;
    }
  },

  checkCollision(head) {
    const hitWall =
      head.x < 0 || head.x >= this.GRID_SIZE || head.y < 0 || head.y >= this.GRID_SIZE;
    const hitSelf = this.state.snake.some(
      seg => seg.x === head.x && seg.y === head.y
    );
    return hitWall || hitSelf;
  },

  addSparks(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.1;
      this.state.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0
      });
    }
  },

  triggerQuoteBanner(text) {
    this.state.activeBanner = {
      text,
      timer: 210,
      maxTimer: 210,
      flash: 1.0
    };
  },

  addConstrictEffect(gridX, gridY) {
    const cx = gridX * this.TILE_SIZE + this.TILE_SIZE / 2;
    const cy = gridY * this.TILE_SIZE + this.TILE_SIZE / 2;
    const shards = [];

    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10;
      shards.push({
        vx: Math.cos(angle) * (2.2 + Math.random()),
        vy: Math.sin(angle) * (2.2 + Math.random()),
        x: 0,
        y: 0
      });
    }

    const randomQuote = this.QUOTES[Math.floor(Math.random() * this.QUOTES.length)];
    const randomHeader = this.HEADER_CHATTER[Math.floor(Math.random() * this.HEADER_CHATTER.length)];
    this.state.currentChatter = randomHeader;

    this.triggerQuoteBanner(randomQuote);

    this.state.constrictEffects.push({
      x: cx,
      y: cy,
      progress: 0,
      skullSpawned: false,
      shards
    });
  },

  addMaelstromSkullEffect(x, y) {
    this.state.skullEffects.push({
      x,
      y,
      alpha: 1.0,
      scale: 0.85,
      time: 0
    });
  },

  updateEffects() {
    if (this.state.activeBanner) {
      this.state.activeBanner.timer -= 1;
      this.state.activeBanner.flash = Math.max(0, this.state.activeBanner.flash - 0.08);
      if (this.state.activeBanner.timer <= 0) {
        this.state.activeBanner = null;
      }
    }

    for (let i = this.state.afterimages.length - 1; i >= 0; i--) {
      const ghost = this.state.afterimages[i];
      ghost.alpha -= 0.06;
      if (ghost.alpha <= 0) {
        this.state.afterimages.splice(i, 1);
      }
    }

    for (let i = this.state.sparks.length - 1; i >= 0; i--) {
      const sp = this.state.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      sp.life -= 0.025;
      if (sp.life <= 0) {
        this.state.sparks.splice(i, 1);
      }
    }

    for (let i = this.state.constrictEffects.length - 1; i >= 0; i--) {
      const fx = this.state.constrictEffects[i];
      fx.progress += 0.04;

      if (fx.progress >= 0.6 && !fx.skullSpawned) {
        fx.skullSpawned = true;
        this.addSparks(fx.x, fx.y, 16);
        this.addMaelstromSkullEffect(fx.x, fx.y - 6);
      }

      if (fx.progress >= 0.6) {
        fx.shards.forEach(s => {
          s.x += s.vx;
          s.y += s.vy;
        });
      }

      if (fx.progress >= 1.0) {
        this.state.constrictEffects.splice(i, 1);
      }
    }

    for (let i = this.state.skullEffects.length - 1; i >= 0; i--) {
      const skull = this.state.skullEffects[i];
      skull.y -= 0.32;
      skull.alpha -= 0.009;
      skull.scale += 0.0035;
      skull.time += 1;

      if (skull.alpha <= 0) {
        this.state.skullEffects.splice(i, 1);
      }
    }
  },

  moveSnake() {
    if (!this.state.isStarted || this.state.isGameOver) return;

    this.state.afterimages.push({
      points: this.state.snake.map(s => ({ x: s.x, y: s.y })),
      alpha: 0.42
    });
    if (this.state.afterimages.length > 4) {
      this.state.afterimages.shift();
    }

    this.state.direction = this.state.nextDirection;

    const currentHead = this.state.snake.slice(0, 1).pop();
    const newHead = {
      x: currentHead.x + this.state.direction.x,
      y: currentHead.y + this.state.direction.y
    };

    if (this.checkCollision(newHead)) {
      this.state.isGameOver = true;
      return;
    }

    this.state.snake.unshift(newHead);

    if (newHead.x === this.state.apple.x && newHead.y === this.state.apple.y) {
      this.state.score += 10;
      this.addConstrictEffect(newHead.x, newHead.y);
      this.spawnApple();
    } else {
      this.state.snake.pop();
    }
  }
};
