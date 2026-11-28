function getElements() {
  return {
    postsContainer: document.getElementById('posts-container'),
    loader: document.getElementById('loader'),
    errorMessage: document.getElementById('error-message'),
    endMessage: document.getElementById('end-message'),
  };
}

function createPostCardHTML(post) {
  return `
    <article class="post-card">
      <h2 class="post-title">${post.title}</h2>
      <p class="post-body">${post.body}</p>
      <span class="post-author">Автор ID: ${post.userId}</span>
    </article>
  `;
}

export function renderPosts(posts) {
  const { postsContainer } = getElements();
  postsContainer.innerHTML = posts.map(createPostCardHTML).join('');
}

export function toggleLoader(show) {
  const { loader } = getElements();
  loader.classList.toggle('hidden', !show);
}

export function showError(message) {
  const { errorMessage } = getElements();
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

export function hideError() {
  const { errorMessage } = getElements();
  errorMessage.classList.add('hidden');
}

export function toggleEndMessage(show) {
  const { endMessage } = getElements();
  endMessage.classList.toggle('hidden', !show);
}
