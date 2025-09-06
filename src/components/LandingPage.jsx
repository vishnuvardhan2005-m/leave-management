import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Users, Shield, Home } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-8">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Student Leave Management
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Streamline leave applications and approvals with our modern, efficient management system
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
          <Link to="/login?role=student" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2 border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Student Login</h3>
              <p className="text-gray-600 text-center mb-6">
                Apply for leave, track status, and manage your profile
              </p>
              <div className="text-center">
                <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full font-medium group-hover:from-green-600 group-hover:to-emerald-600 transition-all duration-300">
                  Login as Student
                </span>
              </div>
            </div>
          </Link>

          <Link to="/login?role=warden" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2 border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Home className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Warden Login</h3>
              <p className="text-gray-600 text-center mb-6">
                Review initial leave requests and forward to HOD
              </p>
              <div className="text-center">
                <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full font-medium group-hover:from-orange-600 group-hover:to-red-600 transition-all duration-300">
                  Login as Warden
                </span>
              </div>
            </div>
          </Link>

          <Link to="/login?role=hod" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2 border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">HOD Login</h3>
              <p className="text-gray-600 text-center mb-6">
                Review leave requests forwarded by Warden
              </p>
              <div className="text-center">
                <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full font-medium group-hover:from-blue-600 group-hover:to-cyan-600 transition-all duration-300">
                  Login as HOD
                </span>
              </div>
            </div>
          </Link>

          <Link to="/login?role=principal" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2 border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Principal Login</h3>
              <p className="text-gray-600 text-center mb-6">
                Final approval for leave requests forwarded by HOD
              </p>
              <div className="text-center">
                <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-medium group-hover:from-purple-600 group-hover:to-pink-600 transition-all duration-300">
                  Login as Principal
                </span>
              </div>
            </div>
          </Link>
        </div>

        <div className="text-center mt-16">
          <p className="text-gray-600 mb-4">New student?</p>
          <Link to="/signup" className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full font-medium hover:from-indigo-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;