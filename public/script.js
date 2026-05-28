const noteForm = document.getElementById('noteForm');
const titleInput = document.getElementById('title');
const bodyInput = document.getElementById('body');
const cancelEditBtn = document.getElementById('cancelEdit');
const notesList = document.getElementById('notesList');
const noteCount = document.getElementById('noteCount');
const emptyState = document.getElementById('emptyState');

let currentEditId = null;

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'API request failed');
  }
  return response.json();
}

async function loadNotes() {
  try {
    const notes = await apiRequest('/api/notes');
    renderNotes(notes);
  } catch (error) {
    notesList.innerHTML = `<div class="empty-state">Unable to load notes: ${error.message}</div>`;
  }
}

function renderNotes(notes) {
  notesList.innerHTML = '';
  noteCount.textContent = `${notes.length} note${notes.length === 1 ? '' : 's'}`;
  if (notes.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';
  notes.forEach((note) => {
    const card = document.createElement('article');
    card.className = 'note-card';
    card.innerHTML = `
      <div class="note-actions">
        <button type="button" data-action="edit" data-id="${note.id}">Edit</button>
        <button type="button" data-action="delete" data-id="${note.id}">Delete</button>
      </div>
      <h3>${escapeHtml(note.title)}</h3>
      <p>${escapeHtml(note.body)}</p>
      <div class="note-meta">
        <span>${new Date(note.createdAt).toLocaleString()}</span>
        ${note.updatedAt ? `<span>Updated ${new Date(note.updatedAt).toLocaleString()}</span>` : ''}
      </div>
    `;
    notesList.appendChild(card);
  });
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function resetForm() {
  noteForm.reset();
  currentEditId = null;
  cancelEditBtn.classList.add('hidden');
}

noteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  if (!title || !body) return;

  try {
    if (currentEditId) {
      await apiRequest(`/api/notes/${currentEditId}`, {
        method: 'PUT',
        body: JSON.stringify({ title, body }),
      });
    } else {
      await apiRequest('/api/notes', {
        method: 'POST',
        body: JSON.stringify({ title, body }),
      });
    }
    resetForm();
    loadNotes();
  } catch (error) {
    alert(error.message);
  }
});

cancelEditBtn.addEventListener('click', () => {
  resetForm();
});

notesList.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'edit') {
    const cards = notesList.querySelectorAll('.note-card');
    const current = Array.from(cards).find((card) => card.querySelector(`[data-id="${id}"]`));
    if (!current) return;
    const title = current.querySelector('h3').textContent;
    const body = current.querySelector('p').textContent;
    titleInput.value = title;
    bodyInput.value = body;
    currentEditId = id;
    cancelEditBtn.classList.remove('hidden');
  }

  if (action === 'delete') {
    if (!confirm('Delete this note?')) return;
    try {
      await apiRequest(`/api/notes/${id}`, { method: 'DELETE' });
      if (currentEditId === id) resetForm();
      loadNotes();
    } catch (error) {
      alert(error.message);
    }
  }
});

loadNotes();
