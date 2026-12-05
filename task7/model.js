const API_URL = ['https://', 'json', 'placeholder', '.typicode', '.com/posts'].join('');
const LIMIT = 10;
const TOTAL_POSTS = 100;

let allPosts = [];
let currentStart = 0;
let isLoading = false;
let hasMore = true;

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

export function getFilteredPosts(searchQuery) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  if (!normalizedQuery) {
    return allPosts;
  }

  return allPosts.filter((post) =>
    post.title.toLowerCase().includes(normalizedQuery)
  );
}

export function getLoadingState() {
  return isLoading;
}

export function getHasMoreState() {
  return hasMore;
}
