import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, doc, updateDoc, arrayUnion, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { LogOut, Home, CheckCircle, XCircle, Clock, Calendar, ArrowRight, Users } from 'lucide-react';

const WardenDashboard = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [acceptedRequests, setAcceptedRequests] = useState(new Set());

  const { logout } = useAuth();

  useEffect(() => {
    setupLeaveRequestsListener();
  }, []);

  const setupLeaveRequestsListener = () => {
    try {
      const q = query(
        collection(db, 'leaveRequests'),
        where('currentStatus', 'in', ['pending_warden', 'warden_accepted'])
      );
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const requests = [];
        querySnapshot.forEach((doc) => {
          requests.push({ id: doc.id, ...doc.data() });
        });
        // Sort by createdAt in descending order (newest first)
        requests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        setLeaveRequests(requests);
        setLoading(false);
      });
      
      return unsubscribe;
    } catch (error) {
      console.error('Error setting up leave requests listener:', error);
      setLoading(false);
    }
  };

  const updateLeaveStatus = async (requestId, action) => {
    try {
      setUpdating(requestId);
      
      let newStatus, message;
      if (action === 'approve') {
        newStatus = 'warden_accepted';
        message = 'Accepted by Warden';
        setAcceptedRequests(prev => new Set([...prev, requestId]));
      } else if (action === 'reject') {
        newStatus = 'warden_rejected';
        message = 'Rejected by Warden';
        setAcceptedRequests(prev => {
          const newSet = new Set(prev);
          newSet.delete(requestId);
          return newSet;
        });
      } else if (action === 'forward') {
        newStatus = 'pending_hod';
        message = 'Forwarded to HOD by Warden';
      }

      await updateDoc(doc(db, 'leaveRequests', requestId), {
        currentStatus: newStatus,
        statusHistory: arrayUnion({
          role: 'warden',
          action: action,
          timestamp: new Date().toISOString(),
          message: message
        }),
        updatedAt: new Date().toISOString()
      });
      
      setUpdating(null);
    } catch (error) {
      console.error('Error updating leave status:', error);
      setUpdating(null);
    }
  };

  const getStatusIcon = (currentStatus) => {
    switch (currentStatus) {
      case 'warden_accepted':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warden_rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (currentStatus) => {
    switch (currentStatus) {
      case 'warden_accepted':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'warden_rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusMessage = (currentStatus) => {
    switch (currentStatus) {
      case 'pending_warden':
        return 'Pending Review';
      case 'warden_accepted':
        return 'Accepted - Ready to Forward';
      case 'warden_rejected':
        return 'Rejected by Warden';
      default:
        return 'Unknown Status';
    }
  };

  const pendingRequests = leaveRequests.filter(req => req.currentStatus === 'pending_warden').length;
  const acceptedRequestsCount = leaveRequests.filter(req => req.currentStatus === 'warden_accepted').length;
  const rejectedRequestsCount = leaveRequests.filter(req => req.currentStatus === 'warden_rejected').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      {/* Banner Image */}
      <div className="w-full h-24 md:h-32 lg:h-40 overflow-hidden shadow-lg">
        <img
          src="https://nriit.edu.in/wp-content/uploads/2020/05/nr.jpeg"
          alt="NRI Institute of Technology"
          className="w-full h-full object-cover object-center"
        />
      </div>
      
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Home className="w-6 h-6 text-orange-600" />
              <h1 className="text-xl font-semibold text-gray-800">Warden Dashboard</h1>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{leaveRequests.length}</p>
                <p className="text-sm text-gray-600">Total Requests</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{pendingRequests}</p>
                <p className="text-sm text-gray-600">Pending</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{acceptedRequestsCount}</p>
                <p className="text-sm text-gray-600">Accepted</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{rejectedRequestsCount}</p>
                <p className="text-sm text-gray-600">Rejected</p>
              </div>
            </div>
          </div>
        </div>

        {/* Leave Requests Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">Leave Requests</h2>
          </div>

          <div className="p-6">
            {leaveRequests.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No pending leave requests</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Student</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Branch/Year</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Leave Type</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Duration</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Reason</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaveRequests.map((request) => (
                      <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-gray-800">{request.studentName}</p>
                            <p className="text-sm text-gray-600">{request.studentEmail}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div>
                            <p className="text-sm text-gray-800">{request.branch}</p>
                            <p className="text-sm text-gray-600">{request.year}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="capitalize text-gray-800">{request.type}</span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm">
                            <p className="text-gray-800">{new Date(request.startDate).toLocaleDateString()}</p>
                            <p className="text-gray-600">to {new Date(request.endDate).toLocaleDateString()}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-gray-800 max-w-xs truncate" title={request.reason}>
                            {request.reason}
                          </p>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(request.currentStatus)}
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.currentStatus)}`}>
                              {getStatusMessage(request.currentStatus)}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateLeaveStatus(request.id, 'approve')}
                              disabled={updating === request.id || request.currentStatus === 'warden_rejected'}
                              className={`px-3 py-1 text-white text-xs rounded-lg transition-colors duration-200 disabled:opacity-50 ${
                                request.currentStatus === 'warden_accepted' 
                                  ? 'bg-green-600' 
                                  : 'bg-green-500 hover:bg-green-600'
                              }`}
                            >
                              {updating === request.id ? '...' : request.currentStatus === 'warden_accepted' ? 'Accepted' : 'Accept'}
                            </button>
                            <button
                              onClick={() => updateLeaveStatus(request.id, 'reject')}
                              disabled={updating === request.id || request.currentStatus === 'warden_accepted'}
                              className={`px-3 py-1 text-white text-xs rounded-lg transition-colors duration-200 disabled:opacity-50 ${
                                request.currentStatus === 'warden_rejected' 
                                  ? 'bg-red-600' 
                                  : 'bg-red-500 hover:bg-red-600'
                              }`}
                            >
                              {updating === request.id ? '...' : request.currentStatus === 'warden_rejected' ? 'Rejected' : 'Reject'}
                            </button>
                            {request.currentStatus === 'warden_accepted' && (
                              <button
                                onClick={() => updateLeaveStatus(request.id, 'forward')}
                                disabled={updating === request.id}
                                className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 transition-colors duration-200 disabled:opacity-50 flex items-center gap-1"
                              >
                                {updating === request.id ? '...' : (
                                  <>
                                    Forward to HOD
                                    <ArrowRight className="w-3 h-3" />
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WardenDashboard;