// app.js - Learning Tracker UI (no external libs)
// Load data from ./data.js via window.LEARNING_DATA (keep data.js schema unchanged)
document.addEventListener('DOMContentLoaded', function () {
  try {
    const savedTheme = localStorage.getItem('learning-theme');
    document.documentElement.setAttribute('data-theme', savedTheme || 'light');
    localStorage.setItem('learning-theme', 'light');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
});

(function initTopics() {
  try {
    const map = window.LEARNING_DATA && window.LEARNING_DATA.topics ? window.LEARNING_DATA.topics : [];
    if (Array.isArray(map) && map.length) {
      renderTopics();
    } else {
      const li = document.getElementById('topic-cards');
      li.innerHTML = '<li>No topics loaded yet.</li>';
    }
  } catch (e) {
    const ci = document.getElementById('topic-cards');
    ci.innerHTML = '<li>No topics loaded yet.</li>';
  }
})(());
function renderTopics() {
  const container = document.getElementById('topic-cards');
  const topics = window.LEARNING_DATA?.topics ?? [];
  if (!container || !topics || !Array.isArray(topics)) {
    container.textContent = '<li>No topics loaded yet.</li>';
    return;
  }
  const searchVal = document.getElementById('search-input').value.toLowerCase();
  const statusVal = document.getElementById('status-filter').value.toLowerCase() || 'all';
  container.innerHTML = '' ;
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
document.getElementById('filter-btn').addEventListener('click', renderTopics);
document.getElementById('search-input').addEventListener('input', renderTopics);
