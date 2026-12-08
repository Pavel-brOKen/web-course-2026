const View = {
  levelEl: document.getElementById('level'),
  messageEl: document.getElementById('message'),
  startBtn: document.getElementById('startBtn'),
  sectors: document.querySelectorAll('.sector'),

  updateLevel(level) {
    this.levelEl.textContent = String(level).padStart(2, '0');
  },
  showMessage(text) {
    this.messageEl.textContent = text;
  },
  highlightSector(index, duration = 500) {
    const sector = this.sectors[index];
    if (!sector) return;
    sector.classList.add('active');
    setTimeout(() => sector.classList.remove('active'), duration);
  },
  setButtonsEnabled(enabled) {
    this.sectors.forEach(btn => { btn.disabled = !enabled; });
  },
  setStartEnabled(enabled) {
    this.startBtn.disabled = !enabled;
  },
  setState(state) {
    document.body.dataset.state = state;
  }
};

const Logic = {
  getRandomIndex() {
    return Math.floor(Math.random() * 4);
  },
  checkStep(playerSequence, sequence) {
    const lastIndex = playerSequence.length - 1;
    return playerSequence[lastIndex] === sequence[lastIndex];
  },
  isRoundComplete(playerSequence, sequence) {
    return playerSequence.length === sequence.length;
  }
};

const Controller = {
  state: {
    sequence: [],
    playerSequence: [],
    level: 0,
    isPlaying: false,
    isGameActive: false,
    timers: []
  },

  init() {
    View.startBtn.addEventListener('click', () => this.startGame());
    View.sectors.forEach(sector => {
      sector.addEventListener('click', (e) => {
        const index = parseInt(e.currentTarget.dataset.index, 10);
        this.handleSectorClick(index);
      });
    });
    this.resetGame();
  },

  clearTimers() {
    this.state.timers.forEach(t => clearTimeout(t));
    this.state.timers = [];
  },

  resetGame() {
    this.clearTimers();
    this.state.sequence = [];
    this.state.playerSequence = [];
    this.state.level = 0;
    this.state.isPlaying = false;
    this.state.isGameActive = false;
    View.updateLevel(0);
    View.showMessage('');
    View.setButtonsEnabled(false);
    View.setStartEnabled(true);
    View.setState('idle');
  },

  startGame() {
    this.resetGame();
    this.state.isGameActive = true;
    View.setStartEnabled(false);
    this.nextRound();
  },

  nextRound() {
    this.state.level += 1;
    View.updateLevel(this.state.level);
    this.state.sequence.push(Logic.getRandomIndex());
    this.state.playerSequence = [];
    this.showSequence();
  },

  showSequence() {
    this.state.isPlaying = true;
    View.setButtonsEnabled(false);
    View.setState('showing');
    View.showMessage('Смотрите…');

    let delay = 0;
    const highlightDuration = 500;
    const pauseBetween = 200;

    this.state.sequence.forEach(index => {
      const t = setTimeout(
        () => View.highlightSector(index, highlightDuration),
        delay
      );
      this.state.timers.push(t);
      delay += highlightDuration + pauseBetween;
    });

    const endTimer = setTimeout(() => {
      this.state.isPlaying = false;
      View.setButtonsEnabled(true);
      View.setState('input');
      View.showMessage('Ваш ход');
    }, delay);
    this.state.timers.push(endTimer);
  },

  handleSectorClick(index) {
    if (this.state.isPlaying || !this.state.isGameActive) return;

    View.highlightSector(index, 200);
    this.state.playerSequence.push(index);

    if (!Logic.checkStep(this.state.playerSequence, this.state.sequence)) {
      this.gameOver();
      return;
    }

    if (Logic.isRoundComplete(this.state.playerSequence, this.state.sequence)) {
      this.state.isGameActive = false;
      View.setButtonsEnabled(false);
      View.setState('idle');
      View.showMessage('Верно · дальше');
      const t = setTimeout(() => {
        this.state.isGameActive = true;
        this.nextRound();
      }, 1000);
      this.state.timers.push(t);
    }
  },

  gameOver() {
    this.state.isGameActive = false;
    this.state.isPlaying = false;
    this.clearTimers();
    View.setButtonsEnabled(false);
    View.setStartEnabled(true);
    View.setState('over');
    View.showMessage(`Дошли до уровня ${this.state.level}`);
  }
};

document.addEventListener('DOMContentLoaded', () => Controller.init());