const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['HR', 'Tech', 'Behavioral'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'paused'],
    default: 'in-progress'
  },
  duration: {
    type: Number, // in minutes
    default: 30
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  questions: [{
    question: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['technical', 'behavioral', 'situational', 'general'],
      required: true
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard']
    },
    order: {
      type: Number,
      required: true
    }
  }],
  responses: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    answer: {
      type: String,
      required: true
    },
    audioUrl: String, // For voice responses
    responseTime: {
      type: Number, // in seconds
      default: 0
    },
    evaluation: {
      score: {
        type: Number,
        min: 0,
        max: 100
      },
      feedback: {
        type: String
      },
      keywords: [String],
      tone: {
        type: String,
        enum: ['positive', 'neutral', 'negative', 'confident', 'nervous']
      },
      suggestions: [String]
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  overallEvaluation: {
    totalScore: {
      type: Number,
      min: 0,
      max: 100
    },
    strengths: [String],
    weaknesses: [String],
    recommendations: [String],
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    communication: {
      type: Number,
      min: 0,
      max: 100
    },
    technical: {
      type: Number,
      min: 0,
      max: 100
    },
    behavioral: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  settings: {
    voiceEnabled: {
      type: Boolean,
      default: true
    },
    realTimeFeedback: {
      type: Boolean,
      default: true
    },
    questionCount: {
      type: Number,
      default: 10,
      min: 5,
      max: 50
    }
  },
  metadata: {
    browser: String,
    device: String,
    ipAddress: String,
    userAgent: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
interviewSchema.index({ user: 1, createdAt: -1 });
interviewSchema.index({ type: 1, difficulty: 1 });
interviewSchema.index({ status: 1 });

// Virtual for interview duration
interviewSchema.virtual('actualDuration').get(function() {
  if (this.endTime && this.startTime) {
    return Math.round((this.endTime - this.startTime) / 1000 / 60); // in minutes
  }
  return null;
});

// Method to calculate overall score
interviewSchema.methods.calculateOverallScore = function() {
  if (!this.responses || this.responses.length === 0) return 0;
  
  const totalScore = this.responses.reduce((sum, response) => {
    return sum + (response.evaluation?.score || 0);
  }, 0);
  
  return Math.round(totalScore / this.responses.length);
};

// Method to get interview summary
interviewSchema.methods.getSummary = function() {
  return {
    id: this._id,
    type: this.type,
    difficulty: this.difficulty,
    status: this.status,
    duration: this.actualDuration,
    totalQuestions: this.questions.length,
    answeredQuestions: this.responses.length,
    overallScore: this.overallEvaluation?.totalScore || 0,
    startTime: this.startTime,
    endTime: this.endTime
  };
};

// Pre-save middleware to update end time when completed
interviewSchema.pre('save', function(next) {
  if (this.status === 'completed' && !this.endTime) {
    this.endTime = new Date();
  }
  next();
});

module.exports = mongoose.model('Interview', interviewSchema); 