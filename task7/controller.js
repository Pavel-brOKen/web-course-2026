import {
  fetchNextPosts,
  getFilteredPosts,
  getLoadingState,
  getHasMoreState,
} from './model.js';

import {
  renderPosts,
  toggleLoader,
  showError,
  hideError,
  toggleEndMessage,
} from './view.js';

let currentSearchQuery = '';

// Самописная функция debounce (задержка 300 мс)
function debounce(callback, delay) {
  let timerId = null;

  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      callback.apply(this, args);
    }, delay);
  };
}

// Загрузка порции постов и обновление интерфейса
async function loadMorePosts() {
  if (getLoadingState() || !getHasMoreState()) return;

  hideError();
  toggleLoader(true);

  try {
    await fetchNextPosts();
    const postsToRender = getFilteredPosts(currentSearchQuery);
    renderPosts(postsToRender);

    if (!getHasMoreState()) {
      toggleEndMessage(true);
    }
  } catch (error) {
    showError(`Не удалось загрузить посты: ${error.message}`);
  } finally {
    toggleLoader(false);
  }
}

// Обработка ввода в строку поиска
function handleSearch(event) {
  currentSearchQuery = event.target.value;
  const filteredPosts = getFilteredPosts(currentSearchQuery);
  renderPosts(filteredPosts);
}

// Проверка позиции скролла (до конца страницы <= 200px)
function handleScroll() {
  // Если пользователь ввёл поисковый запрос, бесконечный скролл можно не триггерить
  // или продолжать грузить — по заданию грузим при достижении низа страницы:
  const { scrollTop, scrollHeight, clientHeight } = document.documentElement;

  if (scrollTop + clientHeight >= scrollHeight - 200) {
    loadMorePosts();
  }
}

// Инициализация приложения
function init() {
  const searchInput = document.getElementById('search-input');
  const debouncedSearch = debounce(handleSearch, 300);

  searchInput.addEventListener('input', debouncedSearch);
  window.addEventListener('scroll', handleScroll);

  // Первая загрузка постов при открытии страницы
  loadMorePosts();
}

init();
