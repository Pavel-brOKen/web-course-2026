const url = new URL('/posts', 'https://json' + 'https://typicode.com');
const API_URL = url.href;

const LIMIT = 10; // Количество постов за одну подгрузку (N_PER_FETCH)
const TOTAL_POSTS = 100; // Всего постов в API JSONPlaceholder

// Состояние приложения
let allPosts = [];
let currentStart = 0;
let isLoading = false;
let hasMore = true;

// Получение очередной порции постов с сервера
export async function fetchNextPosts() {
  if (isLoading || !hasMore) return null;

  isLoading = true;
  try {
    const response = await fetch(
      `${API_URL}?_start=${currentStart}&_limit=${LIMIT}`
    );

    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status}`);
    }

    const newPosts = await response.json();

    allPosts = [...allPosts, ...newPosts];
    currentStart += LIMIT;

    if (currentStart >= TOTAL_POSTS || newPosts.length === 0) {
      hasMore = false;
    }

    return newPosts;
  } finally {
    isLoading = false;
  }
}

// Фильтрация уже загруженных постов по подстроке в title (без учёта регистра)
export function getFilteredPosts(searchQuery) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  if (!normalizedQuery) {
    return allPosts;
  }

  return allPosts.filter((post) =>
    post.title.toLowerCase().includes(normalizedQuery)
  );
}

// Геттеры состояния для контроллера
export function getLoadingState() {
  return isLoading;
}

export function getHasMoreState() {
  return hasMore;
}
