const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const appEl = document.getElementById('app');

// Centralized state object (mirrors Redux store shape)
const state = {
  loading: false,
  posts: [],
  error: '',
};

function setState(patch) {
  Object.assign(state, patch);
  render();
}

function escapeHTML(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function truncateText(text, maxLength) {
  if (text.length <= maxLength) {
    return { text, isTruncated: false };
  }
  return { text: text.slice(0, maxLength), isTruncated: true };
}

async function fetchPosts() {
  setState({ loading: true, error: '' });
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();

    const postsWithImages = data.map((post) => ({
      ...post,
      imgSrc: `https://picsum.photos/200?random=${post.id}`,
    }));

    setState({ loading: false, posts: postsWithImages, error: '' });
  } catch (err) {
    setState({
      loading: false,
      posts: [],
      error: err.message || 'Something went wrong while fetching posts.',
    });
  }
}

function getRoute() {
  const hash = window.location.hash || '#/';
  const detailMatch = hash.match(/^#\/item\/(\d+)$/);
  if (detailMatch) {
    return { view: 'detail', id: Number(detailMatch[1]) };
  }
  return { view: 'home', id: null };
}

function renderStatus(message, isError = false, showBackButton = false) {
  appEl.innerHTML = `
    <div class="status-container ${isError ? 'error' : ''}">
      ${!isError && !showBackButton ? '<div class="spinner"></div>' : ''}
      <p>${escapeHTML(message)}</p>
      ${showBackButton ? '<a href="#/" class="back-btn">Go Back Home</a>' : ''}
    </div>
  `;
}

function renderHome() {
  const cardsHTML = state.posts
    .map((post) => {
      const titleObj = truncateText(post.title, 25);
      const bodyObj = truncateText(post.body, 85);

      return `
        <article class="post-card" data-id="${post.id}" tabindex="0" role="button" aria-label="View post ${post.id}">
          <img src="${escapeHTML(post.imgSrc)}" alt="${escapeHTML(post.title)}" class="post-image" loading="lazy" />
          <div class="post-info">
            <p class="post-meta">User ID: ${post.userId}</p>
            <h2 class="post-title">
              Title : ${escapeHTML(titleObj.text)}${titleObj.isTruncated ? '...' : ''}
            </h2>
            <p class="post-body">
              Body : ${escapeHTML(bodyObj.text)}${
                bodyObj.isTruncated ? '<span class="read-more"> Read More...</span>' : ''
              }
            </p>
          </div>
        </article>
      `;
    })
    .join('');

  appEl.innerHTML = `<section class="posts-grid">${cardsHTML}</section>`;

  appEl.querySelectorAll('.post-card').forEach((card) => {
    const goToDetail = () => {
      const id = card.getAttribute('data-id');
      window.location.hash = `#/item/${id}`;
    };
    card.addEventListener('click', goToDetail);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goToDetail();
      }
    });
  });
}

function renderDetail(id) {
  const post = state.posts.find((item) => item.id === id);

  if (!post) {
    renderStatus(`Post with ID ${id} was not found.`, false, true);
    return;
  }

  appEl.innerHTML = `
    <section class="detail-view">
      <h1 class="detail-heading">Details Page For Post With ID ${post.id}</h1>
      <div class="detail-card">
        <img src="${escapeHTML(post.imgSrc)}" alt="${escapeHTML(post.title)}" class="detail-image" />
        <div class="detail-content">
          <p><strong>User Id :</strong> ${post.userId}</p>
          <p><strong>Title :</strong> ${escapeHTML(post.title)}</p>
          <p><strong>Body :</strong> ${escapeHTML(post.body)}</p>
        </div>
      </div>
      <a href="#/" class="back-btn">← Back to Posts</a>
    </section>
  `;
}

function render() {
  if (state.loading) {
    renderStatus('Loading posts...');
    return;
  }

  if (state.error) {
    renderStatus(`Error fetching posts: ${state.error}`, true);
    return;
  }

  const route = getRoute();
  if (route.view === 'detail') {
    renderDetail(route.id);
  } else {
    renderHome();
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', fetchPosts);