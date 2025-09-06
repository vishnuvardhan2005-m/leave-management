import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role');


  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      
      // Navigate based on role
      if (role === 'principal' || email === 'nriprincipal@gmail.com') {
        navigate('/principal-dashboard');
      } else if (role === 'warden' || email === 'nriwarden@gmail.com') {
        navigate('/warden-dashboard');
      } else if (role === 'hod' || email === 'nrihod@gmail.com') {
        navigate('/hod-dashboard');
      } else {
        navigate('/student-dashboard');
      }
    } catch (error) {
      if (error.message === 'Invalid credentials') {
        setError('Invalid email or password. Please check your credentials.');
      } else if (error.message === 'Admin credentials not found') {
        setError('Admin account not found. Please contact system administrator.');
      } else {
        setError('Failed to login. Please check your credentials.');
      }
    }
    setLoading(false);
  };

  const getRoleTitle = () => {
    switch (role) {
      case 'principal': return 'Principal Login';
      case 'warden': return 'Warden Login';
      case 'hod': return 'HOD Login';
      case 'student': return 'Student Login';
      default: return 'Login';
    }
  };

  const getRoleColor = () => {
    switch (role) {
      case 'principal': return 'from-purple-500 to-pink-500';
      case 'warden': return 'from-orange-500 to-red-500';
      case 'hod': return 'from-blue-500 to-cyan-500';
      case 'student': return 'from-green-500 to-emerald-500';
      default: return 'from-indigo-500 to-purple-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Banner Image */}
      <div className="w-full h-32 md:h-40 lg:h-48 overflow-hidden shadow-lg">
        <img
          src="https://nriit.edu.in/wp-content/uploads/2020/05/nr.jpeg"
          alt="NRI Institute of Technology"
          className="w-full h-full object-cover object-center"
        />
      </div>
      
      <div className="flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r ${getRoleColor()} rounded-full mb-6`}>
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <div className={`w-4 h-4 bg-gradient-to-r ${getRoleColor()} rounded-full`}></div>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{getRoleTitle()}</h2>
            <p className="text-gray-600">Enter your credentials to continue</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                autoFill="off"
                data-form-type="other"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  autoFill="off"
                  data-form-type="other"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 pr-12"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 bg-gradient-to-r ${getRoleColor()} text-white rounded-lg font-medium hover:opacity-90 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <Link
                to="/"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Link>
              
              {role === 'student' && (
                <Link
                  to="/signup"
                  className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors duration-200"
                >
                  Create Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default LoginPage;