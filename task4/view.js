const elements = {
  guessInput:       document.getElementById('guess-input'),
  checkBtn:         document.getElementById('check-btn'),
  newGameBtn:       document.getElementById('new-game-btn'),
  errorMessage:     document.getElementById('error-message'),
  attemptsDisplay:  document.getElementById('attempts'),
  historyList:      document.getElementById('history-list'),
  winMessage:       document.getElementById('win-message'),
};


export function getInputValue() { return elements.guessInput.value; }
export function clearInput()    { elements.guessInput.value = ''; }
export function focusInput()    { elements.guessInput.focus(); }

export function disableInput() {
  elements.guessInput.disabled = true;
  elements.checkBtn.disabled   = true;
}

export function enableInput() {
  elements.guessInput.disabled = false;
  elements.checkBtn.disabled   = false;
}

export function showError(message) { elements.errorMessage.textContent = message; }
export function clearError()       { elements.errorMessage.textContent = ''; }
export function clearWin()         { elements.winMessage.textContent   = ''; }

export function showWin(message) {
  elements.winMessage.textContent = message;
 
  elements.winMessage.classList.remove('pop');
  void elements.winMessage.offsetWidth;
  elements.winMessage.classList.add('pop');
}

export function renderHistory(history) {
  elements.historyList.innerHTML = '';

  history.forEach(({ guess, bulls, cows }) => {
    const li = document.createElement('li');
    li.className = 'history-item';

    const guessEl = document.createElement('span');
    guessEl.className = 'history-guess';
    guessEl.textContent = guess;

    const resultEl = document.createElement('span');
    resultEl.className = 'history-result';

    const bullsEl = document.createElement('span');
    bullsEl.className = 'stat bulls';
    bullsEl.textContent = `🐂 ${bulls}`;

    const cowsEl = document.createElement('span');
    cowsEl.className = 'stat cows';
    cowsEl.textContent = `🐄 ${cows}`;

    resultEl.append(bullsEl, cowsEl);
    li.append(guessEl, resultEl);

    elements.historyList.appendChild(li);
  });
}

// ---------- Счётчик ----------
export function updateAttempts(attempts) {
  elements.attemptsDisplay.innerHTML = `Попыток: <strong>${attempts}</strong>`;
}

// ---------- Сброс представления к началу игры ----------
export function resetView() {
  clearInput();
  clearError();
  clearWin();
  renderHistory([]);
  updateAttempts(0);
  enableInput();
}

// ---------- Подписки ----------
export function bindCheck(handler)   { elements.checkBtn.addEventListener('click', handler); }
export function bindNewGame(handler) { elements.newGameBtn.addEventListener('click', handler); }
export function bindEnter(handler) {
  elements.guessInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handler();
  });
}