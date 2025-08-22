import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const InterviewContext = createContext();

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};

export const InterviewProvider = ({ children }) => {
  const [currentInterview, setCurrentInterview] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cooldownMs, setCooldownMs] = useState(0);

  // Cooldown countdown timer for 429 responses
  useEffect(() => {
    if (!cooldownMs || cooldownMs <= 0) return;
    const intervalId = setInterval(() => {
      setCooldownMs(prev => (prev - 1000 <= 0 ? 0 : prev - 1000));
    }, 1000);
    return () => clearInterval(intervalId);
  }, [cooldownMs]);

  // Reset interview state when auth changes (login/logout/switch user)
  useEffect(() => {
    const handler = () => {
      setCurrentInterview(null);
      setInterviewHistory([]);
      setCooldownMs(0);
    };
    window.addEventListener('auth-changed', handler);
    return () => window.removeEventListener('auth-changed', handler);
  }, []);

  const generateQuestions = useCallback(async (interviewData) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/interview/generate-questions', interviewData);
      const interview = response.data.interview;
      setCurrentInterview(interview);
      toast.success('Interview questions generated successfully!');
      return { success: true, interview };
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.error || 'Failed to generate questions';
      const retryAfterMs = error.response?.data?.retryAfterMs;
      if (status === 429) {
        if (Number.isFinite(retryAfterMs) && retryAfterMs > 0) {
          setCooldownMs(retryAfterMs);
        }
      }
      toast.error(message);
      return { success: false, error: message, retryAfterMs };
    } finally {
      setLoading(false);
    }
  }, []);

  const submitAnswer = useCallback(async (answerData) => {
    try {
      const response = await axios.post('/api/interview/submit-answer', answerData);
      const { evaluation, isComplete, overallEvaluation } = response.data;
      
      // Update current interview with new response
      setCurrentInterview(prev => prev ? ({
        ...prev,
        responses: [...(prev.responses || []), {
          questionId: answerData.questionId,
          answer: answerData.answer,
          evaluation,
          timestamp: new Date()
        }],
        overallEvaluation: overallEvaluation || prev.overallEvaluation
      }) : prev);
      
      return { success: true, evaluation, isComplete, overallEvaluation };
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to submit answer';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  const getInterview = useCallback(async (interviewId) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/interview/${interviewId}`);
      const interview = response.data.interview;
      setCurrentInterview(interview);
      return { success: true, interview };
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to get interview';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const getInterviewHistory = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(filters);
      const response = await axios.get(`/api/interview/history?${params}`);
      const { interviews, totalPages, currentPage, total } = response.data;
      setInterviewHistory(interviews);
      return { success: true, interviews, totalPages, currentPage, total };
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to get interview history';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateInterviewStatus = useCallback(async (interviewId, status) => {
    try {
      const response = await axios.put(`/api/interview/${interviewId}/status`, { status });
      const interview = response.data.interview;
      
      // Update current interview if it's the same one
      setCurrentInterview(prev => prev && prev.id === interviewId ? ({ ...prev, status }) : prev);
      
      // Update in history
      setInterviewHistory(prev => 
        prev.map(int => int.id === interviewId ? { ...int, status } : int)
      );
      
      toast.success('Interview status updated successfully!');
      return { success: true, interview };
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to update interview status';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  const clearCurrentInterview = () => {
    setCurrentInterview(null);
  };

  const value = {
    currentInterview,
    interviewHistory,
    loading,
    cooldownMs,
    isRateLimited: cooldownMs > 0,
    generateQuestions,
    submitAnswer,
    getInterview,
    getInterviewHistory,
    updateInterviewStatus,
    clearCurrentInterview
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
}; 