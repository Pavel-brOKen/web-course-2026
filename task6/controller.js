const GameController = {
  BASE_INTERVAL: 105,
  lastMoveTime: 0,
  animationFrameId: null,

  handleKeyDown(event) {
    if (
      (event.key === 'Enter' || event.key === ' ') &&
      (!GameModel.state.isStarted || GameModel.state.isGameOver)
    ) {
      event.preventDefault();
      GameController.startRun();
      return;
    }

    const keyMap = {
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 }
    };

    if (keyMap[event.key]) {
      event.preventDefault();
      GameModel.setDirection(keyMap[event.key]);
    }
  },

  update(currentTime) {
    const speedBonus = Math.min(40, Math.floor(GameModel.state.score / 20) * 4);
    const currentInterval = GameController.BASE_INTERVAL - speedBonus;
    const deltaTime = currentTime - GameController.lastMoveTime;

    if (deltaTime >= currentInterval) {
      GameModel.moveSnake();
      GameController.lastMoveTime = currentTime;
    }
    GameModel.updateEffects();
  },

  gameLoop(currentTime) {
    GameController.update(currentTime);
    GameView.draw(GameModel.state, currentTime);

    if (!GameModel.state.isGameOver) {
      GameController.animationFrameId = requestAnimationFrame(GameController.gameLoop);
    }
  },

  startRun() {
    if (GameController.animationFrameId) {
      cancelAnimationFrame(GameController.animationFrameId);
    }
    GameModel.initState();
    GameModel.state.isStarted = true;
    GameModel.triggerQuoteBanner('ВСТАВАЙ, САМУРАЙ... ПОГНАЛИ!');
    GameController.lastMoveTime = performance.now();
    GameView.draw(GameModel.state, GameController.lastMoveTime);
    GameController.animationFrameId = requestAnimationFrame(GameController.gameLoop);
  },

  init() {
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');

    document.addEventListener('keydown', GameController.handleKeyDown);
    if (startBtn) startBtn.onclick = GameController.startRun;
    if (restartBtn) restartBtn.onclick = GameController.startRun;

    GameModel.initState();
    GameView.draw(GameModel.state, 0);
  }
};

window.addEventListener('load', GameController.init);
