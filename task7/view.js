// Получение ссылок на DOM-элементы
function getElements() {
  return {
    postsContainer: document.getElementById('posts-container'),
    loader: document.getElementById('loader'),
    errorMessage: document.getElementById('error-message'),
    endMessage: document.getElementById('end-message'),
  };
}

// Генерация HTML одной карточки
function createPostCardHTML(post) {
  return `
    <article class="post-card">
      <h2 class="post-title">${post.title}</h2>
      <p class="post-body">${post.body}</p>
      <span class="post-author">Автор ID: ${post.userId}</span>
    </article>
  `;
}

// Отрисовка массива постов (полная перерисовка списка)
export function renderPosts(posts) {
  const { postsContainer } = getElements();
  postsContainer.innerHTML = posts.map(createPostCardHTML).join('');
}

// Управление индикатором загрузки
export function toggleLoader(show) {
  const { loader } = getElements();
  loader.classList.toggle('hidden', !show);
}

// Отображение ошибки
export function showError(message) {
  const { errorMessage } = getElements();
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

// Скрытие ошибки
export function hideError() {
  const { errorMessage } = getElements();
  errorMessage.classList.add('hidden');
}

// Отображение сообщения "Больше постов нет"
export function toggleEndMessage(show) {
  const { endMessage } = getElements();
  endMessage.classList.toggle('hidden', !show);
}
