const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function createId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

let notes = [
  { id: createId(), title: 'Welcome note', body: 'This note was loaded from the server API.', createdAt: new Date().toISOString() }
];

app.get('/api/notes', (req, res) => {
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: 'Title and body are required.' });
  }
  const note = { id: createId(), title, body, createdAt: new Date().toISOString() };
  notes.unshift(note);
  res.status(201).json(note);
});

app.put('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  const { title, body } = req.body;
  const noteIndex = notes.findIndex((item) => item.id === id);
  if (noteIndex === -1) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  if (!title || !body) {
    return res.status(400).json({ error: 'Title and body are required.' });
  }
  notes[noteIndex] = { ...notes[noteIndex], title, body, updatedAt: new Date().toISOString() };
  res.json(notes[noteIndex]);
});

app.delete('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  const noteIndex = notes.findIndex((item) => item.id === id);
  if (noteIndex === -1) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  const deleted = notes.splice(noteIndex, 1)[0];
  res.json(deleted);
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
