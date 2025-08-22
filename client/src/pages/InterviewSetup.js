import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useInterview } from '../contexts/InterviewContext';
import { 
  FiPlay, 
  FiSettings, 
  FiClock, 
  FiTarget, 
  FiTrendingUp,
  FiMic,
  FiMessageSquare,
  FiArrowRight,
  FiCheck
} from 'react-icons/fi';

const InterviewSetup = () => {
  const { user } = useAuth();
  const { generateQuestions, isRateLimited, cooldownMs } = useInterview();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    type: 'HR',
    difficulty: 'medium',
    questionCount: 10,
    duration: 30,
    voiceEnabled: true,
    realTimeFeedback: true
  });
  const [loading, setLoading] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState([]);

  const interviewTypes = [
    {
      id: 'HR',
      name: 'HR Interview',
      description: 'Focus on soft skills, teamwork, and cultural fit',
      icon: FiMessageSquare,
      color: 'bg-blue-500',
      features: ['Behavioral questions', 'Teamwork scenarios', 'Leadership assessment', 'Cultural fit evaluation']
    },
    {
      id: 'Tech',
      name: 'Technical Interview',
      description: 'Test your technical knowledge and problem-solving skills',
      icon: FiSettings,
      color: 'bg-green-500',
      features: ['Programming questions', 'System design', 'Algorithm problems', 'Technical concepts']
    },
    {
      id: 'Behavioral',
      name: 'Behavioral Interview',
      description: 'Assess your past experiences and decision-making',
      icon: FiTarget,
      color: 'bg-purple-500',
      features: ['STAR method questions', 'Past experiences', 'Decision-making scenarios', 'Conflict resolution']
    }
  ];

  const difficulties = [
    { id: 'easy', name: 'Easy', description: 'Basic questions for beginners' },
    { id: 'medium', name: 'Medium', description: 'Standard difficulty level' },
    { id: 'hard', name: 'Hard', description: 'Advanced questions for experienced candidates' }
  ];

  const questionCounts = [5, 10, 15, 20];
  const durations = [15, 30, 45, 60];

  const commonSkills = [
    'JavaScript', 'Python', 'React', 'Node.js', 'Java', 'C++', 'SQL', 'AWS',
    'Docker', 'Kubernetes', 'Machine Learning', 'Data Science', 'DevOps',
    'Project Management', 'Agile', 'Scrum', 'Leadership', 'Communication'
  ];

  const handleTypeChange = (type) => {
    setFormData(prev => ({ ...prev, type }));
  };

  const handleDifficultyChange = (difficulty) => {
    setFormData(prev => ({ ...prev, difficulty }));
  };

  const handleSkillToggle = (skill) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await generateQuestions({
        ...formData,
        userSkills: selectedSkills
      });

      if (result.success) {
        navigate(`/interview/session/${result.interview.id}`);
      }
    } catch (error) {
      console.error('Error starting interview:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstimatedTime = () => {
    const baseTime = formData.questionCount * 2; // 2 minutes per question
    return Math.round(baseTime);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Set Up Your Interview
          </h1>
          <p className="text-gray-600">
            Choose your interview type and customize your practice session
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Interview Type Selection */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Choose Interview Type
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {interviewTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <div
                    key={type.id}
                    className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      formData.type === type.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleTypeChange(type.id)}
                  >
                    {formData.type === type.id && (
                      <div className="absolute top-2 right-2">
                        <FiCheck className="w-5 h-5 text-blue-600" />
                      </div>
                    )}
                    <div className={`w-12 h-12 ${type.color} rounded-lg flex items-center justify-center mb-3`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{type.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{type.description}</p>
                    <ul className="text-xs text-gray-500 space-y-1">
                      {type.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <FiCheck className="w-3 h-3 mr-1 text-green-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Difficulty and Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Difficulty Selection */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Difficulty Level
              </h2>
              <div className="space-y-3">
                {difficulties.map((difficulty) => (
                  <div
                    key={difficulty.id}
                    className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      formData.difficulty === difficulty.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleDifficultyChange(difficulty.id)}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                      formData.difficulty === difficulty.id
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {formData.difficulty === difficulty.id && (
                        <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{difficulty.name}</h3>
                      <p className="text-sm text-gray-600">{difficulty.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interview Settings */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Interview Settings
              </h2>
              <div className="space-y-4">
                {/* Question Count */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Questions
                  </label>
                  <select
                    value={formData.questionCount}
                    onChange={(e) => setFormData(prev => ({ ...prev, questionCount: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {questionCounts.map(count => (
                      <option key={count} value={count}>{count} questions</option>
                    ))}
                  </select>
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estimated Duration
                  </label>
                  <div className="flex items-center space-x-2">
                    <FiClock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      ~{getEstimatedTime()} minutes
                    </span>
                  </div>
                </div>

                {/* Voice Input */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FiMic className="w-5 h-5 text-gray-400 mr-2" />
                    <div>
                      <label className="text-sm font-medium text-gray-700">Voice Input</label>
                      <p className="text-xs text-gray-500">Answer questions using your voice</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                      formData.voiceEnabled ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                        formData.voiceEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Real-time Feedback */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FiTrendingUp className="w-5 h-5 text-gray-400 mr-2" />
                    <div>
                      <label className="text-sm font-medium text-gray-700">Real-time Feedback</label>
                      <p className="text-xs text-gray-500">Get instant feedback on your answers</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, realTimeFeedback: !prev.realTimeFeedback }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                      formData.realTimeFeedback ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                        formData.realTimeFeedback ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Skills Selection */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Your Skills (Optional)
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Select your skills to get more personalized questions
            </p>
            <div className="flex flex-wrap gap-2">
              {commonSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleSkillToggle(skill)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                    selectedSkills.includes(skill)
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="bg-blue-50 rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Interview Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium">{interviewTypes.find(t => t.id === formData.type)?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Difficulty:</span>
                  <span className="font-medium capitalize">{formData.difficulty}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Questions:</span>
                  <span className="font-medium">{formData.questionCount}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">~{getEstimatedTime()} minutes</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Voice Input:</span>
                  <span className="font-medium">{formData.voiceEnabled ? 'Enabled' : 'Disabled'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Skills:</span>
                  <span className="font-medium">{selectedSkills.length} selected</span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={loading || isRateLimited}
              className="group relative flex items-center px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-lg font-semibold"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Preparing Interview...
                </div>
              ) : isRateLimited ? (
                <div className="flex items-center">
                  <FiClock className="w-5 h-5 mr-2" />
                  Retry in {Math.ceil(cooldownMs / 1000)}s
                </div>
              ) : (
                <div className="flex items-center">
                  <FiPlay className="w-5 h-5 mr-2" />
                  Start Interview
                  <FiArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterviewSetup; 