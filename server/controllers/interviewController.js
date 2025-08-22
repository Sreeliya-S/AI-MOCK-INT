const { generateGeminiQuestions } = require('../services/geminiService');

// Simple in-memory store for demo/local use
// Replace with MongoDB persistence later
const interviewStore = new Map();

// Generate Interview Questions
exports.generateQuestions = async (req, res) => {
  try {
    const { type = 'General', difficulty = 'medium', questionCount = 5, userSkills = [] } = req.body || {};

    const prompt = `Generate ${questionCount} ${type} interview questions for a mock interview at ${difficulty} difficulty.
Provide only the questions, one per line, without numbering.${userSkills.length ? `\nPrioritize these skills if relevant: ${userSkills.join(', ')}` : ''}`;

    const questionsText = await generateGeminiQuestions(prompt);
    const questionStrings = questionsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line)
      .map(q => q.replace(/^\d+[\.\)]?\s*/, ''))
      .slice(0, Number(questionCount) || 5);

    const interviewId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const questions = questionStrings.map((q, index) => ({
      _id: `${interviewId}_${index + 1}`,
      question: q,
      category: type,
      difficulty
    }));

    const interview = {
      id: interviewId,
      userId: req.userId,
      type,
      difficulty,
      questionCount: questions.length,
      questions,
      responses: [],
      status: 'in-progress',
      startTime: new Date().toISOString(),
      endTime: null,
      overallEvaluation: null,
      createdAt: new Date().toISOString()
    };

    interviewStore.set(interviewId, interview);
    res.json({ interview });
  } catch (error) {
    console.error("Generate Questions Error:", error);
    if (error.code === 'GEMINI_QUOTA_DAILY') {
      return res.status(429).json({
        error: 'Daily quota exceeded for Gemini API. Please try again tomorrow or switch API key.',
        retryAfterMs: error.retryAfterMs || null,
      });
    }
    if (error.code === 'GEMINI_QUOTA_RATE') {
      return res.status(429).json({
        error: 'Rate limit hit for Gemini API. Please retry shortly.',
        retryAfterMs: error.retryAfterMs || null,
      });
    }
    res.status(500).json({ error: "Failed to generate interview questions" });
  }
};

// Submit Answer for Evaluation
exports.submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionId, answer, question } = req.body;
    const prompt = `Evaluate the following interview answer. Return ONLY a JSON object with keys: score (0-100 number), feedback (string), suggestions (array of 2-4 short strings). No markdown, no backticks.\n\nQuestion: ${question}\nAnswer: ${answer}`;

    const raw = await generateGeminiQuestions(prompt);
    let evaluation;
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      evaluation = JSON.parse(jsonMatch ? jsonMatch[0] : raw);
      if (typeof evaluation.score !== 'number') evaluation.score = 70;
      if (!Array.isArray(evaluation.suggestions)) evaluation.suggestions = [];
      if (typeof evaluation.feedback !== 'string') evaluation.feedback = String(evaluation.feedback || '');
    } catch (_) {
      evaluation = { score: 70, feedback: raw, suggestions: [] };
    }

    // Update interview in memory – ensure ownership
    let interview = interviewStore.get(interviewId);
    if (interview && interview.userId === req.userId) {
      const response = {
        questionId: questionId || `${interviewId}_${(interview.responses?.length || 0) + 1}`,
        answer,
        evaluation,
        timestamp: new Date().toISOString()
      };
      interview.responses = [...(interview.responses || []), response];

      // Compute overall score as average of response scores
      const scores = interview.responses.map(r => Number(r.evaluation?.score) || 0);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      interview.overallEvaluation = {
        totalScore: avg,
        strengths: [],
        weaknesses: [],
        recommendations: []
      };

      // Mark complete if all questions answered
      const isComplete = interview.responses.length >= interview.questions.length;
      if (isComplete) {
        interview.status = 'completed';
        interview.endTime = interview.endTime || new Date().toISOString();
      }

      interviewStore.set(interviewId, interview);
      return res.json({ evaluation, isComplete, overallEvaluation: interview.overallEvaluation });
    }

    // If interview isn't found or not owned by user, still return evaluation
    res.json({ evaluation, isComplete: false, overallEvaluation: null });
  } catch (error) {
    console.error("Submit Answer Error:", error);
    if (error.code === 'GEMINI_QUOTA_DAILY') {
      return res.status(429).json({
        error: 'Daily quota exceeded for Gemini API. Please try again tomorrow or switch API key.',
        retryAfterMs: error.retryAfterMs || null,
      });
    }
    if (error.code === 'GEMINI_QUOTA_RATE') {
      return res.status(429).json({
        error: 'Rate limit hit for Gemini API. Please retry shortly.',
        retryAfterMs: error.retryAfterMs || null,
      });
    }
    res.status(500).json({ error: "Failed to evaluate answer" });
  }
};

// Get Interview History (placeholder)
exports.getInterviewHistory = async (req, res) => {
  try {
    // Replace this with MongoDB query in future
    const all = Array.from(interviewStore.values()).filter(i => i.userId === req.userId);
    return res.json({ interviews: all, totalPages: 1, currentPage: 1, total: all.length });
  } catch (error) {
    console.error("Get Interview History Error:", error);
    res.status(500).json({ error: "Failed to fetch interview history" });
  }
};

// Get Specific Interview by ID (placeholder)
exports.getInterview = async (req, res) => {
  try {
    const { interviewId } = req.params;
    // Return from in-memory store if present
    const found = interviewStore.get(interviewId);
    if (found && found.userId === req.userId) {
      return res.json({ interview: found });
    }
    if (found && found.userId !== req.userId) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Fallback sample
    const sampleQuestions = [
      'Tell me about yourself.',
      'Describe a challenging project you worked on and your role in it.',
      'How do you prioritize tasks when you have multiple deadlines?',
      'Give an example of a time you resolved a conflict at work.',
      'Why are you interested in this role?'
    ];

    const questions = sampleQuestions.map((q, index) => ({
      _id: `${interviewId}_${index + 1}`,
      question: q,
      category: 'General',
      difficulty: 'medium'
    }));

    const interview = {
      id: interviewId,
      type: 'General',
      difficulty: 'medium',
      questionCount: questions.length,
      questions,
      responses: [],
      status: 'completed',
      startTime: new Date(Date.now() - 5 * 60000).toISOString(),
      endTime: new Date().toISOString(),
      overallEvaluation: { totalScore: 70 },
      createdAt: new Date().toISOString()
    };
    return res.json({ interview });
  } catch (error) {
    console.error("Get Interview Error:", error);
    res.status(500).json({ error: "Failed to fetch interview data" });
  }
};

// Update Interview Status (placeholder)
exports.updateInterviewStatus = async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { status } = req.body;
    // Replace this with MongoDB update
    const existing = interviewStore.get(interviewId);
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: 'Interview not found' });
    }
    existing.status = status;
    if (status === 'completed' && !existing.endTime) {
      existing.endTime = new Date().toISOString();
    }
    interviewStore.set(interviewId, existing);
    res.json({ interview: existing });
  } catch (error) {
    console.error("Update Status Error:", error);
    res.status(500).json({ error: "Failed to update interview status" });
  }
};
