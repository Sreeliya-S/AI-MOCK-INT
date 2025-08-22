import { FiClock } from "react-icons/fi";

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useInterview } from '../contexts/InterviewContext';
import { 
  FiArrowLeft, 
  FiDownload, 
  FiShare, 
  FiAward,
  FiTrendingUp,
  FiTarget,
  FiCheckCircle,
  FiX,
  FiStar,
  FiMessageSquare,
  FiBarChart2
} from 'react-icons/fi';

const InterviewResults = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { getInterview } = useInterview();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const result = await getInterview(interviewId);
        if (result.success) {
          setInterview(result.interview);
        }
      } catch (error) {
        console.error('Error fetching interview results:', error);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [interviewId, getInterview, navigate]);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateDuration = (startTime, endTime) => {
    const duration = new Date(endTime) - new Date(startTime);
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Interview not found</h1>
          <Link
            to="/dashboard"
            className="text-blue-600 hover:text-blue-700"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const overallScore = interview.overallEvaluation?.totalScore || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <FiArrowLeft className="w-5 h-5 mr-2" />
                Back to Dashboard
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  Interview Results
                </h1>
                <p className="text-sm text-gray-600">
                  {interview.type} Interview - {formatDate(interview.startTime)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors duration-200">
                <FiDownload className="w-4 h-4 mr-2" />
                Download
              </button>
              <button className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors duration-200">
                <FiShare className="w-4 h-4 mr-2" />
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overall Score */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8 text-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Interview Complete!
            </h2>
            <p className="text-gray-600">
              Here's your performance summary
            </p>
          </div>
          
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-8 border-gray-200 flex items-center justify-center">
                <div className="text-center">
                  <div className={`text-3xl font-bold ${getScoreColor(overallScore)}`}>
                    {overallScore}%
                  </div>
                  <div className="text-sm text-gray-600">Overall Score</div>
                </div>
              </div>
              <div className={`absolute inset-0 rounded-full border-8 ${getScoreBgColor(overallScore)}`}
                   style={{
                     clipPath: `polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)`,
                     transform: `rotate(${(overallScore / 100) * 360}deg)`
                   }}>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <FiTarget className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-sm text-gray-600">Questions</div>
              <div className="text-lg font-semibold text-gray-900">
                {interview.questions.length}
              </div>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <FiCheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-sm text-gray-600">Answered</div>
              <div className="text-lg font-semibold text-gray-900">
                {interview.responses.length}
              </div>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <FiClock className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-sm text-gray-600">Duration</div>
              <div className="text-lg font-semibold text-gray-900">
                {calculateDuration(interview.startTime, interview.endTime)}
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Evaluation */}
        {interview.overallEvaluation && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Strengths */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FiAward className="w-5 h-5 text-green-600 mr-2" />
                Strengths
              </h3>
              <ul className="space-y-2">
                {interview.overallEvaluation.strengths?.map((strength, index) => (
                  <li key={index} className="flex items-start">
                    <FiCheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Areas for Improvement */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FiTrendingUp className="w-5 h-5 text-yellow-600 mr-2" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2">
                {interview.overallEvaluation.weaknesses?.map((weakness, index) => (
                  <li key={index} className="flex items-start">
                    <FiX className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Recommendations */}
        {interview.overallEvaluation?.recommendations && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FiMessageSquare className="w-5 h-5 text-blue-600 mr-2" />
              Recommendations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {interview.overallEvaluation.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start p-3 bg-blue-50 rounded-lg">
                  <FiStar className="w-4 h-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{recommendation}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Question-by-Question Review */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                            <FiBarChart2 className="w-5 h-5 text-gray-600 mr-2" />
            Question-by-Question Review
          </h3>
          
          <div className="space-y-4">
            {interview.questions.map((question, index) => {
              const response = interview.responses.find(r => r.questionId === question._id);
              return (
                <div key={question._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{question.question}</h4>
                        <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                          <span className="px-2 py-1 bg-gray-100 rounded-full">
                            {question.category}
                          </span>
                          <span className="px-2 py-1 bg-gray-100 rounded-full capitalize">
                            {question.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {response?.evaluation?.score && (
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBgColor(response.evaluation.score)} ${getScoreColor(response.evaluation.score)}`}>
                        {response.evaluation.score}%
                      </div>
                    )}
                  </div>
                  
                  {response && (
                    <div className="ml-11 space-y-3">
                      <div>
                        <strong className="text-sm text-gray-700">Your Answer:</strong>
                        <p className="text-gray-600 mt-1">{response.answer}</p>
                      </div>
                      
                      {response.evaluation?.feedback && (
                        <div>
                          <strong className="text-sm text-gray-700">Feedback:</strong>
                          <p className="text-gray-600 mt-1">{response.evaluation.feedback}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
          <Link
            to="/interview/setup"
            className="flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            <FiTarget className="w-4 h-4 mr-2" />
            Practice Again
          </Link>
          
          <Link
            to="/history"
            className="flex items-center justify-center px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
          >
                            <FiBarChart2 className="w-4 h-4 mr-2" />
            View History
          </Link>
          
          <Link
            to="/dashboard"
            className="flex items-center justify-center px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
          >
            <FiArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default InterviewResults; 