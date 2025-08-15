const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Connect to SQLite database (will create if not exists)
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) console.log(err.message);
  else console.log('Connected to SQLite database.');
});

// Create table if not exists
db.run(`CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expression TEXT,
    result TEXT
)`);

// Save calculation
app.post('/calculate', (req, res) => {
  const { expression, result } = req.body;
  db.run(`INSERT INTO history (expression, result) VALUES (?, ?)`, [expression, result], function(err) {
    if (err) res.status(400).send(err.message);
    else res.json({ id: this.lastID, expression, result });
  });
});

// Get all history
app.get('/history', (req, res) => {
  db.all(`SELECT * FROM history ORDER BY id DESC`, [], (err, rows) => {
    if (err) res.status(400).send(err.message);
    else res.json(rows);
  });
});

// Clear all history
app.post('/clear', (req, res) => {
  db.run(`DELETE FROM history`, [], (err) => {
    if (err) res.status(400).send(err.message);
    else res.json({ message: 'History cleared' });
  });
});

// Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
