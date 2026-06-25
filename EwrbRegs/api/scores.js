const { getDb } = require('./db');

function recordAttempt(req, res) {
  const { questionId, correct, standard } = req.body;
  if (questionId == null || correct == null || !standard) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const db = getDb();
  db.prepare('INSERT INTO attempts (user_id, question_id, correct, standard) VALUES (?, ?, ?, ?)')
    .run(req.user.id, questionId, correct ? 1 : 0, standard);
  res.json({ ok: true });
}

function getStats(req, res) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT standard,
           COUNT(*) as total,
           SUM(correct) as correct
    FROM attempts
    WHERE user_id = ?
    GROUP BY standard
  `).all(req.user.id);

  const recent = db.prepare(`
    SELECT question_id, correct, standard, attempted_at
    FROM attempts
    WHERE user_id = ?
    ORDER BY attempted_at DESC
    LIMIT 20
  `).all(req.user.id);

  const overall = db.prepare(`
    SELECT COUNT(*) as total, SUM(correct) as correct
    FROM attempts WHERE user_id = ?
  `).get(req.user.id);

  res.json({ byStandard: rows, recent, overall });
}

module.exports = { recordAttempt, getStats };
