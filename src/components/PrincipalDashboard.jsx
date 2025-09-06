import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, doc, updateDoc, arrayUnion, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { LogOut, Shield, CheckCircle, XCircle, Clock, Calendar, TrendingUp } from 'lucide-react';

const PrincipalDashboard = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [filterStatus, setFilterStatus] = useState('pending');

  const { logout } = useAuth();

  useEffect(() => {
    setupLeaveRequestsListener();
  }, []);

  const setupLeaveRequestsListener = () => {
    try {
      const q = query(
        collection(db, 'leaveRequests'),
        where('currentStatus', 'in', ['pending_principal', 'principal_approved', 'principal_rejected'])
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
        newStatus = 'principal_approved';
        message = 'Approved by Principal';
      } else if (action === 'reject') {
        newStatus = 'principal_rejected';
        message = 'Rejected by Principal';
      }

      await updateDoc(doc(db, 'leaveRequests', requestId), {
        currentStatus: newStatus,
        statusHistory: arrayUnion({
          role: 'principal',
          action: action,
          timestamp: new Date().toISOString(),
          message: message
        }),
        updatedAt: new Date().toISOString(),
      });
      
      setUpdating(null);
    } catch (error) {
      console.error('Error updating leave status:', error);
      setUpdating(null);
    }
  };

  const getStatusIcon = (currentStatus) => {
    switch (currentStatus) {
      case 'principal_approved':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'principal_rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (currentStatus) => {
    switch (currentStatus) {
      case 'principal_approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'principal_rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusMessage = (currentStatus) => {
    switch (currentStatus) {
      case 'pending_principal':
        return 'Pending Review';
      case 'principal_approved':
        return 'Approved by Principal';
      case 'principal_rejected':
        return 'Rejected by Principal';
      default:
        return 'Unknown Status';
    }
  };

  const pendingRequests = leaveRequests.filter(req => req.currentStatus === 'pending_principal').length;
  const approvedRequests = leaveRequests.filter(req => req.currentStatus === 'principal_approved').length;
  const rejectedRequests = leaveRequests.filter(req => req.currentStatus === 'principal_rejected').length;

  const filteredRequests = filterStatus === 'all' 
    ? leaveRequests 
    : filterStatus === 'pending' 
      ? leaveRequests.filter(req => req.currentStatus === 'pending_principal')
      : filterStatus === 'approved'
        ? leaveRequests.filter(req => req.currentStatus === 'principal_approved')
        : leaveRequests.filter(req => req.currentStatus === 'principal_rejected');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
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
              <Shield className="w-6 h-6 text-purple-600" />
              <h1 className="text-xl font-semibold text-gray-800">Principal Dashboard</h1>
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
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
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
                <p className="text-sm text-gray-600">Pending Review</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{approvedRequests}</p>
                <p className="text-sm text-gray-600">Approved</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{rejectedRequests}</p>
                <p className="text-sm text-gray-600">Rejected</p>
              </div>
            </div>
          </div>
        </div>

        {/* Leave Requests Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Leave Requests from HOD</h2>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="all">All Requests</option>
              </select>
            </div>
          </div>

          <div className="p-6">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No leave requests found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Student Details</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Academic Info</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Leave Details</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Duration</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Reason</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((request) => (
                      <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-gray-800">{request.studentName}</p>
                            <p className="text-sm text-gray-600">{request.studentEmail}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div>
                            <p className="text-sm font-medium text-gray-800">{request.branch}</p>
                            <p className="text-sm text-gray-600">{request.year}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200 capitalize">
                            {request.type} Leave
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm">
                            <p className="text-gray-800 font-medium">{new Date(request.startDate).toLocaleDateString()}</p>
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
                              disabled={updating === request.id || request.currentStatus !== 'pending_principal'}
                              className={`px-3 py-1 text-white text-xs rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                                request.currentStatus === 'principal_approved' 
                                  ? 'bg-green-600' 
                                  : 'bg-green-500 hover:bg-green-600'
                              }`}
                            >
                              {updating === request.id ? '...' : request.currentStatus === 'principal_approved' ? 'Approved' : 'Accept'}
                            </button>
                            <button
                              onClick={() => updateLeaveStatus(request.id, 'reject')}
                              disabled={updating === request.id || request.currentStatus !== 'pending_principal'}
                              className={`px-3 py-1 text-white text-xs rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                                request.currentStatus === 'principal_rejected' 
                                  ? 'bg-red-600' 
                                  : 'bg-red-500 hover:bg-red-600'
                              }`}
                            >
                              {updating === request.id ? '...' : request.currentStatus === 'principal_rejected' ? 'Rejected' : 'Reject'}
                            </button>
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

export default PrincipalDashboard;