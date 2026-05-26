const { Router } = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middlewares/auth.middleware');

const router = Router();


router.get('/', authenticate, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM user_goals WHERE user_id = $1',
      [req.user.user_id]
    );
    res.json({ success: true, data: rows[0] || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { target_score, daily_hours, exam_date, weak_subjects, strong_subjects } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO user_goals (user_id, target_score, daily_hours, exam_date, weak_subjects, strong_subjects)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) DO UPDATE SET
         target_score = EXCLUDED.target_score,
         daily_hours = EXCLUDED.daily_hours,
         exam_date = EXCLUDED.exam_date,
         weak_subjects = EXCLUDED.weak_subjects,
         strong_subjects = EXCLUDED.strong_subjects,
         updated_at = NOW()
       RETURNING *`,
      [req.user.user_id, target_score || 400, daily_hours || 1.5, exam_date || null,
       weak_subjects || [], strong_subjects || []]
    );

    await pool.query(
      'UPDATE users SET onboarding_done = TRUE, target_score = $1, updated_at = NOW() WHERE user_id = $2',
      [target_score || 400, req.user.user_id]
    );

    await pool.query(
      `INSERT INTO user_xp (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [req.user.user_id]
    );

    await pool.query(
      `INSERT INTO user_badges (user_id, badge_key, badge_label, badge_icon)
       VALUES ($1, 'onboarding_complete', '¡Primer Paso!', 'rocket')
       ON CONFLICT (user_id, badge_key) DO NOTHING`,
      [req.user.user_id]
    );

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/status', authenticate, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT onboarding_done, target_score, weekly_goal FROM users WHERE user_id = $1',
      [req.user.user_id]
    );
    res.json({ success: true, data: rows[0] || { onboarding_done: false } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


module.exports = router;
