const GameView = {
  draw(state, time = 0) {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    VisualEffects.drawBrutalBackground(ctx, canvas);

    const cx = state.apple.x * GameModel.TILE_SIZE + GameModel.TILE_SIZE / 2;
    const cy = state.apple.y * GameModel.TILE_SIZE + GameModel.TILE_SIZE / 2;

    VisualEffects.drawNeuroChip(ctx, cx, cy, 1, time);
    VisualEffects.drawMonowireSnake(ctx, state.snake, state.afterimages, state.direction, time);
    VisualEffects.drawSparks(ctx, state.sparks);
    VisualEffects.drawConstrictEffects(ctx, state.constrictEffects, time);
    VisualEffects.drawMaelstromSkullEffect(ctx, state.skullEffects);
    VisualEffects.drawQuoteBanner(ctx, canvas, state.activeBanner);

    const scoreEl = document.getElementById('score');
    const finalScoreEl = document.getElementById('finalScore');
    const chatterEl = document.getElementById('radioChatter');
    const startOverlay = document.getElementById('startOverlay');
    const gameOverOverlay = document.getElementById('gameOverOverlay');

    if (scoreEl) scoreEl.textContent = state.score;
    if (finalScoreEl) finalScoreEl.textContent = state.score;
    if (chatterEl) chatterEl.textContent = state.currentChatter;
    if (startOverlay) {
      startOverlay.style.display = state.isStarted ? 'none' : 'flex';
    }
    if (gameOverOverlay) {
      gameOverOverlay.style.display = state.isGameOver ? 'flex' : 'none';
    }
  }
};