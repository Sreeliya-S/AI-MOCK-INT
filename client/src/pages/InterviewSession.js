import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInterview } from '../contexts/InterviewContext';
import { 
  FiMic, 
  FiMicOff, 
  FiSend, 
  FiArrowLeft, 
  FiArrowRight,
  FiPause,
  FiPlay,
  FiCheck,
  FiX,
  FiClock,
  FiTarget
} from 'react-icons/fi';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const InterviewSession = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { currentInterview, getInterview, submitAnswer } = useInterview();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  const textareaRef = useRef(null);
  const timerRef = useRef(null);

  // Speech recognition setup
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        await getInterview(interviewId);
        setSessionStartTime(new Date());
      } catch (error) {
        console.error('Error fetching interview:', error);
        navigate('/dashboard');
      }
    };

    fetchInterview();
  }, [interviewId, getInterview, navigate]);

  useEffect(() => {
    if (sessionStartTime) {
      timerRef.current = setInterval(() => {
        setElapsedTime(Math.floor((new Date() - sessionStartTime) / 1000));
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [sessionStartTime]);

  useEffect(() => {
    if (transcript && !isRecording) {
      setAnswer(transcript);
    }
  }, [transcript, isRecording]);

  const startRecording = () => {
    if (browserSupportsSpeechRecognition) {
      setIsRecording(true);
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    SpeechRecognition.stopListening();
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;

    setIsSubmitting(true);
    try {
      const currentQuestion = currentInterview.questions[currentQuestionIndex];
      const result = await submitAnswer({
        interviewId,
        questionId: currentQuestion._id,
        question: currentQuestion.question,
        answer: answer.trim(),
        responseTime: elapsedTime
      });

      if (result.success) {
        setCurrentEvaluation(result.evaluation);
        setShowFeedback(true);
        
        // Auto-advance after showing feedback
        setTimeout(() => {
          if (currentQuestionIndex < currentInterview.questions.length - 1) {
            handleNextQuestion();
          } else {
            // Interview completed
            navigate(`/interview/results/${interviewId}`);
          }
        }, 3000);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setCurrentQuestionIndex(prev => prev + 1);
    setAnswer('');
    setShowFeedback(false);
    setCurrentEvaluation(null);
    resetTranscript();
  };

  const handlePreviousQuestion = () => {
    setCurrentQuestionIndex(prev => Math.max(0, prev - 1));
    setAnswer('');
    setShowFeedback(false);
    setCurrentEvaluation(null);
    resetTranscript();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return ((currentQuestionIndex + 1) / currentInterview?.questions?.length) * 100;
  };

  if (!currentInterview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const currentQuestion = currentInterview.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === currentInterview.questions.length - 1;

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
                  {currentInterview.type} Interview
                </h1>
                <p className="text-sm text-gray-600">
                  Question {currentQuestionIndex + 1} of {currentInterview.questions.length}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-600">
                <FiClock className="w-4 h-4 mr-1" />
                {formatTime(elapsedTime)}
              </div>
              <div className="flex items-center space-x-2">
                <FiTarget className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600 capitalize">
                  {currentInterview.difficulty}
                </span>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Question Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
              {currentQuestionIndex + 1}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {currentQuestion.question}
              </h2>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="px-2 py-1 bg-gray-100 rounded-full">
                  {currentQuestion.category}
                </span>
                <span className="px-2 py-1 bg-gray-100 rounded-full capitalize">
                  {currentQuestion.difficulty}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Answer Input */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Answer
            </label>
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here or use voice input..."
                className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={6}
                disabled={isSubmitting}
              />
              
              {/* Voice Input Button */}
              {browserSupportsSpeechRecognition && (
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isSubmitting}
                  className={`absolute bottom-4 right-4 p-3 rounded-full transition-all duration-200 ${
                    isRecording
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isRecording ? <FiMicOff className="w-5 h-5" /> : <FiMic className="w-5 h-5" />}
                </button>
              )}
            </div>
            
            {isRecording && (
              <div className="mt-2 text-sm text-blue-600 flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></div>
                Listening... Speak now
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex space-x-3">
              <button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0 || isSubmitting}
                className="flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                <FiArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </button>
              
              <button
                onClick={handleNextQuestion}
                disabled={isLastQuestion || isSubmitting}
                className="flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Next
                <FiArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>

            <button
              onClick={handleSubmitAnswer}
              disabled={!answer.trim() || isSubmitting}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <FiSend className="w-4 h-4 mr-2" />
                  {isLastQuestion ? 'Finish Interview' : 'Submit Answer'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Feedback Modal */}
        {showFeedback && currentEvaluation && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="text-center mb-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${
                  currentEvaluation.score >= 80 ? 'bg-green-100' :
                  currentEvaluation.score >= 60 ? 'bg-yellow-100' :
                  'bg-red-100'
                }`}>
                  <span className={`text-2xl font-bold ${
                    currentEvaluation.score >= 80 ? 'text-green-600' :
                    currentEvaluation.score >= 60 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {currentEvaluation.score}%
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Answer Evaluation
                </h3>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="text-sm">
                  <strong>Feedback:</strong>
                  <p className="text-gray-600 mt-1">{currentEvaluation.feedback}</p>
                </div>
                
                {currentEvaluation.suggestions && currentEvaluation.suggestions.length > 0 && (
                  <div className="text-sm">
                    <strong>Suggestions:</strong>
                    <ul className="text-gray-600 mt-1 space-y-1">
                      {currentEvaluation.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start">
                          <FiCheck className="w-3 h-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setShowFeedback(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewSession; 