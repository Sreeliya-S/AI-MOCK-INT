import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useInterview } from '../contexts/InterviewContext';
import { 
  FiPlay, 
  FiBarChart2, 
  FiClock, 
  FiCheckCircle, 
  FiTrendingUp,
  FiCalendar,
  FiTarget,
  FiAward,
  FiArrowRight,
  FiPlus,
  FiEye
} from 'react-icons/fi';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const { interviewHistory, getInterviewHistory } = useInterview();
  const [stats, setStats] = useState({
    totalInterviews: 0,
    completedInterviews: 0,
    averageScore: 0,
    thisWeekInterviews: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await getInterviewHistory({ limit: 5 });
      } catch (error) {
        console.error('Error fetching interview history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Refetch on auth changes (login/logout/switch user)
    const handler = () => getInterviewHistory({ limit: 5 });
    window.addEventListener('auth-changed', handler);
    return () => window.removeEventListener('auth-changed', handler);
  }, [getInterviewHistory]);

  useEffect(() => {
    if (interviewHistory.length > 0) {
      const completed = interviewHistory.filter(int => int.status === 'completed');
      const totalScore = completed.reduce((sum, int) => sum + (int.overallEvaluation?.totalScore || 0), 0);
      const averageScore = completed.length > 0 ? Math.round(totalScore / completed.length) : 0;
      
      // Calculate this week's interviews
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const thisWeek = interviewHistory.filter(int => new Date(int.startTime) > oneWeekAgo);

      setStats({
        totalInterviews: interviewHistory.length,
        completedInterviews: completed.length,
        averageScore,
        thisWeekInterviews: thisWeek.length
      });
    }
  }, [interviewHistory]);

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
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const quickActions = [
    {
      title: 'Start New Interview',
      description: 'Begin a new interview session',
      icon: FiPlay,
      color: 'bg-blue-500',
      link: '/interview/setup'
    },
    {
      title: 'View History',
      description: 'Review your past interviews',
      icon: FiEye,
      color: 'bg-green-500',
      link: '/history'
    },
    {
      title: 'Update Profile',
      description: 'Manage your account settings',
      icon: FiTarget,
      color: 'bg-purple-500',
      link: '/profile'
    }
  ];

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name ? user.name.split(' ')[0] : 'there'}! 👋
          </h1>
          <p className="text-gray-600">
            Ready to practice your interview skills? Let's get started.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FiBarChart2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Interviews</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalInterviews}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <FiCheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completedInterviews}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <FiTrendingUp className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(stats.averageScore)}`}>
                  {stats.averageScore}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FiCalendar className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-2xl font-bold text-gray-900">{stats.thisWeekInterviews}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-4">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.title}
                      to={action.link}
                      className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200"
                    >
                      <div className={`p-2 rounded-lg ${action.color}`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="ml-4 flex-1">
                        <h3 className="font-medium text-gray-900">{action.title}</h3>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                      <FiArrowRight className="w-5 h-5 text-gray-400" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Recent Interviews */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Recent Interviews</h2>
                <Link
                  to="/history"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center"
                >
                  View all
                  <FiArrowRight className="ml-1 w-4 h-4" />
                </Link>
              </div>

              {interviewHistory.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiPlay className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No interviews yet</h3>
                  <p className="text-gray-600 mb-6">
                    Start your first interview to begin improving your skills
                  </p>
                  <Link
                    to="/interview/setup"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    <FiPlus className="w-4 h-4 mr-2" />
                    Start Interview
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {interviewHistory.slice(0, 5).map((interview) => (
                    <div
                      key={interview.id || interview._id}
                      className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors duration-200"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-lg ${
                          interview.type === 'HR' ? 'bg-blue-100' :
                          interview.type === 'Tech' ? 'bg-green-100' :
                          'bg-purple-100'
                        }`}>
                          <FiTarget className={`w-5 h-5 ${
                            interview.type === 'HR' ? 'text-blue-600' :
                            interview.type === 'Tech' ? 'text-green-600' :
                            'text-purple-600'
                          }`} />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {interview.type} Interview
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center">
                              <FiClock className="w-4 h-4 mr-1" />
                              {formatDate(interview.startTime)}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              interview.status === 'completed' ? 'bg-green-100 text-green-800' :
                              interview.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {interview.status}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        {interview.overallEvaluation?.totalScore && (
                          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBgColor(interview.overallEvaluation.totalScore)} ${getScoreColor(interview.overallEvaluation.totalScore)}`}>
                            {interview.overallEvaluation.totalScore}%
                          </div>
                        )}
                        <Link
                          to={`/interview/results/${interview.id || interview._id}`}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <FiEye className="w-5 h-5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Performance Insights */}
        {stats.completedInterviews > 0 && (
          <div className="mt-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance Insights</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FiAward className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">Best Score</h3>
                  <p className="text-2xl font-bold text-blue-600">
                    {Math.max(...interviewHistory
                      .filter(int => int.overallEvaluation?.totalScore)
                      .map(int => int.overallEvaluation.totalScore)
                    )}%
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FiTrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">Improvement</h3>
                  <p className="text-2xl font-bold text-green-600">
                    +{Math.round((stats.averageScore - 70) / 10)}%
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FiTarget className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">Goal Progress</h3>
                  <p className="text-2xl font-bold text-purple-600">
                    {Math.round((stats.averageScore / 90) * 100)}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard; 