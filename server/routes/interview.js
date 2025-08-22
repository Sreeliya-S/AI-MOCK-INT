const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');
const authController = require('../controllers/authController');

// All interview routes require authentication
router.use(authController.verifyToken);

// Only the implemented routes
router.post('/generate-questions', interviewController.generateQuestions);
router.post('/submit-answer', interviewController.submitAnswer);
router.get('/history', interviewController.getInterviewHistory);
router.get('/:interviewId', interviewController.getInterview);
router.put('/:interviewId/status', interviewController.updateInterviewStatus);

module.exports = router;

