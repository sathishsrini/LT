// app.js - Learning Tracker UI (no external libs)
(function () {
  // Load topics if available
  try {
    const map = window.LEARNING_DATA && window.LEARNING_DATA.topics ? window.LEARNING_DATA.topics : [];
    if (Array.isArray(map) && map.length) {
      renderTopics();
      return;
    }
  } catch (e) {
    // ignore errors
  }

  document.getElementById('filter-btn').addEventListener('click', renderTopics);
  document.getElementById('search-input').addEventListener('input', renderTopics);
  document.getElementById('status-filter').addEventListener('change', renderTopics);
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      const attr = document.documentElement.getAttribute('data-theme') || '';
      const lower = attr.trim().toLowerCase();
      if (lower === 'light') {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('learning-theme', 'dark');
      } else if (lower === 'dark') {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('learning-theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('learning-theme', 'light');
      }
    });
  }
})();

function renderTopics() {
  const container = document.getElementById('topic-cards');
  const topics = window.LEARNING_DATA?.topics ?? [];
  if (!container || !Array.isArray(topics) || topics.length === 0) {
    container.innerHTML = '<li>No topics loaded yet.</li>';
    return;
  }
  const searchVal = document.getElementById('search-input').value.toLowerCase();
  const statusVal = document.getElementById('status-filter').value.toLowerCase() || 'all';
  container.innerHTML = '';
  topics.forEach(topic => {
    const option = document.createElement('option');
    option.value = topic.id;
    option.textContent = ` ${topic.id} – ${topic.title} (${topic.category} or '${topic.category}') [${topic.status}]`;
    container.appendChild(option);
  });
  document.getElementById('search-input').addEventListener('input', renderTopics);
  document.getElementById('status-filter').addEventListener('change', renderTopics);
  document.getElementById('filter-btn').addEventListener('click', renderTopics);
}
