// app.js - Lightweight UI for Learning Tracker (no external libs)
// Load data from ./data.js via global window.LEARNING_DATA

document.addEventListener('DOMContentLoaded', function () {
  if (window.LEARNING_DATA && Array.isArray(window.LEARNING_DATA.topics)) {
    renderTopics();
  }
});

function renderTopics() {
  const container = document.getElementById('topic-entries');
  if (!window.LEARNING_DATA || !window.LEARNING_DATA.topics) {
    container.textContent = '<li>No topics loaded yet.</li>';
    return;
  }
  const topics = window.LEARNING_DATA.topics;
  const searchVal = document.getElementById('search').value.toLowerCase();
  const statusVal = document.getElementById('status-filter').value.toLowerCase() || 'all';
  container.innerHTML = '';
  topics.forEach(topic => {
    const option = document.createElement('option');
    option.value = topic.id;
    option.textContent = ` ${topic.id} – ${topic.title} (${topic.category} or '${topic.category}') [${topic.status}]`;
    container.appendChild(option);
  });
  // Search within topic IDs is optional; simple ID search here.
  // If you want full text search, use topic.id matches.
}

document.getElementById('search').addEventListener('input', renderTopics);
document.getElementById('status-filter').addEventListener('change', renderTopics);
document.getElementById('filterBtn').addEventListener('click', renderTopics);