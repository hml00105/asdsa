const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authenticateJWT = require('../middleware/auth');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/logout', userController.logout);
router.get('/profile', authenticateJWT, (req, res) => {
  res.json({ user: req.user });
});
router.get('/me', userController.me);

// Dashboard routes
router.get('/dashboard/stats', authenticateJWT, userController.getDashboardStats);
router.get('/dashboard/courses', authenticateJWT, userController.getUserCourses);
router.get('/dashboard/achievements', authenticateJWT, userController.getUserAchievements);
router.get('/dashboard/activity', authenticateJWT, userController.getUserActivity);
router.get('/dashboard/career-paths', authenticateJWT, userController.getCareerPaths);
router.get('/dashboard/career-paths/:id', authenticateJWT, userController.getCareerPathById);
router.get('/test/career-paths/:id', userController.getCareerPathById);
router.get('/dashboard/events', authenticateJWT, userController.getUpcomingEvents);
router.post('/dashboard/update-progress', authenticateJWT, userController.updateProgress);

module.exports = router; 