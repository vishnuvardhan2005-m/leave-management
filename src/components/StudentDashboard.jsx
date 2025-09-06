import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, collection, addDoc, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { 
  LogOut, 
  Calendar, 
  User, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Plus, 
  ArrowRight,
  Phone,
  MapPin,
  GraduationCap,
  Mail,
  FileText,
  Printer,
  Download,
  Eye,
  Activity,
  TrendingUp,
  BookOpen
} from 'lucide-react';

const StudentDashboard = () => {
  const [studentData, setStudentData] = useState(null);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    reason: '',
    startDate: '',
    endDate: '',
    type: 'sick'
  });
  const [loading, setLoading] = useState(true);

  const { currentUser, logout } = useAuth();

  useEffect(() => {
    fetchStudentData();
    setupLeaveRequestsListener();
  }, [currentUser]);

  const fetchStudentData = async () => {
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setStudentData(docSnap.data());
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  const setupLeaveRequestsListener = () => {
    try {
      const q = query(
        collection(db, 'leaveRequests'),
        where('studentId', '==', currentUser.uid)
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
      console.error('Error fetching leave requests:', error);
      setLoading(false);
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'leaveRequests'), {
        ...leaveForm,
        studentId: currentUser.uid,
        studentName: studentData?.fullName,
        studentEmail: studentData?.email,
        branch: studentData?.branch,
        year: studentData?.year,
        currentStatus: 'pending_warden',
        statusHistory: [{
          role: 'student',
          action: 'submitted',
          timestamp: new Date().toISOString(),
          message: 'Leave request submitted'
        }],
        createdAt: new Date().toISOString()
      });
      
      setLeaveForm({ reason: '', startDate: '', endDate: '', type: 'sick' });
      setShowLeaveForm(false);
    } catch (error) {
      console.error('Error submitting leave request:', error);
    }
  };

  const getStatusIcon = (currentStatus) => {
    switch (currentStatus) {
      case 'principal_approved':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warden_rejected':
      case 'hod_rejected':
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
      case 'warden_rejected':
      case 'hod_rejected':
      case 'principal_rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusMessage = (currentStatus) => {
    switch (currentStatus) {
      case 'pending_warden':
        return 'Pending Warden Review';
      case 'warden_accepted':
        return 'Accepted by Warden - Ready for HOD';
      case 'warden_rejected':
        return 'Rejected by Warden';
      case 'pending_hod':
        return 'Pending HOD Review';
      case 'hod_accepted':
        return 'Accepted by HOD - Ready for Principal';
      case 'hod_rejected':
        return 'Rejected by HOD';
      case 'pending_principal':
        return 'Pending Principal Review';
      case 'principal_approved':
        return 'Approved by Principal - Leave Granted';
      case 'principal_rejected':
        return 'Rejected by Principal';
      default:
        return 'Unknown Status';
    }
  };

  const getLeaveTypeIcon = (type) => {
    switch (type) {
      case 'sick':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'personal':
        return <User className="w-5 h-5 text-blue-500" />;
      case 'emergency':
        return <AlertCircle className="w-5 h-5 text-orange-500" />;
      case 'vacation':
        return <Calendar className="w-5 h-5 text-purple-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const getLeaveTypeColor = (type) => {
    switch (type) {
      case 'sick':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'personal':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'emergency':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'vacation':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const calculateLeaveDays = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const renderApprovalChain = (currentStatus, statusHistory) => {
    const stages = [
      { name: 'Warden', key: 'warden', icon: <User className="w-4 h-4" /> },
      { name: 'HOD', key: 'hod', icon: <BookOpen className="w-4 h-4" /> },
      { name: 'Principal', key: 'principal', icon: <GraduationCap className="w-4 h-4" /> }
    ];

    const getStageStatus = (stageKey) => {
      if (currentStatus.includes(`${stageKey}_accepted`)) return 'accepted';
      if (currentStatus.includes(`${stageKey}_rejected`)) return 'rejected';
      if (currentStatus.includes(`${stageKey}_approved`)) return 'approved';
      if (currentStatus === `pending_${stageKey}`) return 'pending';
      
      const stageIndex = stages.findIndex(s => s.key === stageKey);
      const currentStageIndex = stages.findIndex(s => currentStatus.includes(s.key));
      
      if (currentStageIndex > stageIndex) return 'completed';
      if (currentStageIndex < stageIndex) return 'waiting';
      
      return 'waiting';
    };

    return (
      <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
        <h5 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Approval Progress
        </h5>
        <div className="flex items-center justify-between">
          {stages.map((stage, index) => {
            const status = getStageStatus(stage.key);
            return (
              <div key={stage.key} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-all duration-300 ${
                    status === 'accepted' || status === 'approved' || status === 'completed'
                      ? 'bg-green-500 text-white border-green-500 shadow-lg'
                      : status === 'rejected'
                        ? 'bg-red-500 text-white border-red-500 shadow-lg'
                        : status === 'pending'
                          ? 'bg-yellow-500 text-white border-yellow-500 shadow-lg animate-pulse'
                          : 'bg-gray-200 text-gray-500 border-gray-300'
                  }`}>
                    {status === 'accepted' || status === 'approved' || status === 'completed' ? 
                      <CheckCircle className="w-5 h-5" /> : 
                     status === 'rejected' ? 
                      <XCircle className="w-5 h-5" /> : 
                     status === 'pending' ? 
                      <Clock className="w-5 h-5" /> : 
                      stage.icon}
                  </div>
                  <span className="text-xs mt-2 font-medium text-gray-700">{stage.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full mt-1 font-medium ${
                    status === 'completed' || status === 'accepted' || status === 'approved'
                      ? 'bg-green-100 text-green-700'
                      : status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-500'
                  }`}>
                    {status === 'completed' ? 'Done' : 
                     status === 'accepted' ? 'Accepted' :
                     status === 'approved' ? 'Approved' :
                     status === 'rejected' ? 'Rejected' :
                     status === 'pending' ? 'Reviewing' : 'Waiting'}
                  </span>
                </div>
                {index < stages.length - 1 && (
                  <div className={`w-16 h-1 mx-3 rounded-full transition-all duration-500 ${
                    getStageStatus(stages[index + 1].key) === 'completed' || 
                    getStageStatus(stages[index + 1].key) === 'accepted' ||
                    getStageStatus(stages[index + 1].key) === 'approved' ||
                    getStageStatus(stages[index + 1].key) === 'pending'
                      ? 'bg-gradient-to-r from-green-400 to-blue-400' 
                      : 'bg-gray-300'
                  }`}></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderStatusHistory = (statusHistory) => {
    if (!statusHistory || statusHistory.length === 0) return null;

    return (
      <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <h5 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Status Timeline
        </h5>
        <div className="space-y-3">
          {statusHistory.map((status, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-100">
              <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${
                status.action === 'approve' || status.action === 'forward' || status.message.includes('Accepted') 
                  ? 'bg-green-500' 
                  : status.action === 'reject' || status.message.includes('Rejected')
                    ? 'bg-red-500'
                    : 'bg-blue-500'
              }`}></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-800 capitalize text-sm">{status.role}</span>
                  <span className="text-gray-400 text-xs">•</span>
                  <span className="text-gray-500 text-xs">
                    {new Date(status.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-700 text-sm">{status.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const handlePrintLeave = (request) => {
    setSelectedRequest(request);
    setShowPrintModal(true);
  };

  const printLeaveCard = () => {
    const printWindow = window.open('', '_blank');
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Leave Request - ${selectedRequest.id}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              line-height: 1.6;
              color: #333;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px solid #333; 
              padding-bottom: 20px; 
              margin-bottom: 30px;
            }
            .logo { 
              font-size: 24px; 
              font-weight: bold; 
              color: #2563eb;
              margin-bottom: 10px;
            }
            .title { 
              font-size: 20px; 
              font-weight: bold; 
              margin-bottom: 10px;
            }
            .section { 
              margin-bottom: 25px; 
              padding: 15px;
              border: 1px solid #ddd;
              border-radius: 8px;
            }
            .section-title { 
              font-weight: bold; 
              font-size: 16px; 
              margin-bottom: 10px;
              color: #1f2937;
              border-bottom: 1px solid #e5e7eb;
              padding-bottom: 5px;
            }
            .info-row { 
              display: flex; 
              margin-bottom: 8px; 
            }
            .info-label { 
              font-weight: bold; 
              width: 150px; 
              color: #374151;
            }
            .info-value { 
              flex: 1; 
            }
            .status-approved { 
              color: #059669; 
              font-weight: bold; 
            }
            .status-rejected { 
              color: #dc2626; 
              font-weight: bold; 
            }
            .status-pending { 
              color: #d97706; 
              font-weight: bold; 
            }
            .timeline-item {
              margin-bottom: 10px;
              padding: 8px;
              background-color: #f9fafb;
              border-left: 3px solid #3b82f6;
              border-radius: 4px;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 12px;
              color: #6b7280;
              border-top: 1px solid #e5e7eb;
              padding-top: 20px;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">NRI Institute of Technology</div>
            <div class="title">Student Leave Request</div>
            <div>Request ID: ${selectedRequest.id}</div>
          </div>

          <div class="section">
            <div class="section-title">Student Information</div>
            <div class="info-row">
              <div class="info-label">Name:</div>
              <div class="info-value">${selectedRequest.studentName}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Email:</div>
              <div class="info-value">${selectedRequest.studentEmail}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Branch:</div>
              <div class="info-value">${selectedRequest.branch}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Year:</div>
              <div class="info-value">${selectedRequest.year}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Leave Details</div>
            <div class="info-row">
              <div class="info-label">Leave Type:</div>
              <div class="info-value">${selectedRequest.type.charAt(0).toUpperCase() + selectedRequest.type.slice(1)} Leave</div>
            </div>
            <div class="info-row">
              <div class="info-label">Start Date:</div>
              <div class="info-value">${new Date(selectedRequest.startDate).toLocaleDateString()}</div>
            </div>
            <div class="info-row">
              <div class="info-label">End Date:</div>
              <div class="info-value">${new Date(selectedRequest.endDate).toLocaleDateString()}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Duration:</div>
              <div class="info-value">${calculateLeaveDays(selectedRequest.startDate, selectedRequest.endDate)} day(s)</div>
            </div>
            <div class="info-row">
              <div class="info-label">Reason:</div>
              <div class="info-value">${selectedRequest.reason}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Current Status:</div>
              <div class="info-value ${
                selectedRequest.currentStatus.includes('approved') ? 'status-approved' :
                selectedRequest.currentStatus.includes('rejected') ? 'status-rejected' : 'status-pending'
              }">${getStatusMessage(selectedRequest.currentStatus)}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Submitted On:</div>
              <div class="info-value">${new Date(selectedRequest.createdAt).toLocaleString()}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Approval Timeline</div>
            ${selectedRequest.statusHistory?.map(status => `
              <div class="timeline-item">
                <strong>${status.role.charAt(0).toUpperCase() + status.role.slice(1)}:</strong> 
                ${status.message} 
                <br><small>${new Date(status.timestamp).toLocaleString()}</small>
              </div>
            `).join('') || '<div>No status history available</div>'}
          </div>

          <div class="footer">
            <p>This is an official document generated from the Student Leave Management System</p>
            <p>Generated on: ${new Date().toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
    setShowPrintModal(false);
  };

  // Statistics calculations
  const totalRequests = leaveRequests.length;
  const approvedRequests = leaveRequests.filter(req => req.currentStatus === 'principal_approved').length;
  const pendingRequests = leaveRequests.filter(req => !req.currentStatus.includes('rejected') && req.currentStatus !== 'principal_approved').length;
  const rejectedRequests = leaveRequests.filter(req => req.currentStatus.includes('rejected')).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Banner Image */}
      <div className="w-full h-24 md:h-32 lg:h-40 overflow-hidden shadow-lg">
        <img
          src="https://nriit.edu.in/wp-content/uploads/2020/05/nr.jpeg"
          alt="NRI Institute of Technology"
          className="w-full h-full object-cover object-center"
        />
      </div>
      
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-800">Student Dashboard</h1>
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
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome back, {studentData?.fullName?.split(' ')[0]}! 👋
          </h2>
          <p className="text-gray-600">Manage your leave requests and track their approval status</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{totalRequests}</p>
                <p className="text-sm text-gray-600">Total Requests</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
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

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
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

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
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

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white">
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden bg-white/20 backdrop-blur-sm border-2 border-white/30">
                    {studentData?.photoURL ? (
                      <img
                        src={studentData.photoURL}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-10 h-10 text-white" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold mb-1">
                    {studentData?.fullName}
                  </h3>
                  <p className="text-green-100 text-sm">{studentData?.email}</p>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Phone</p>
                    <p className="text-sm text-gray-800">{studentData?.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <GraduationCap className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Branch</p>
                    <p className="text-sm text-gray-800">{studentData?.branch}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <BookOpen className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Year</p>
                    <p className="text-sm text-gray-800">{studentData?.year}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Address</p>
                    <p className="text-sm text-gray-800">{studentData?.address}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Leave Requests */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-1">Leave Requests</h2>
                    <p className="text-gray-600 text-sm">Track and manage your leave applications</p>
                  </div>
                  <button
                    onClick={() => setShowLeaveForm(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  >
                    <Plus className="w-5 h-5" />
                    Apply Leave
                  </button>
                </div>
              </div>

              <div className="p-6">
                {leaveRequests.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                      <Calendar className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No leave requests yet</h3>
                    <p className="text-gray-600 mb-6">Start by creating your first leave request</p>
                    <button
                      onClick={() => setShowLeaveForm(true)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 transform hover:scale-105"
                    >
                      <Plus className="w-5 h-5" />
                      Apply for Leave
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {leaveRequests.map((request) => (
                      <div key={request.id} className="border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-white to-gray-50">
                        {/* Request Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            {getLeaveTypeIcon(request.type)}
                            <div>
                              <h4 className="font-bold text-gray-800 text-lg capitalize">
                                {request.type} Leave
                              </h4>
                              <p className="text-sm text-gray-500">
                                Submitted on {new Date(request.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getLeaveTypeColor(request.type)}`}>
                              {request.type.charAt(0).toUpperCase() + request.type.slice(1)}
                            </span>
                            <button
                              onClick={() => handlePrintLeave(request)}
                              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 text-sm"
                            >
                              <Printer className="w-4 h-4" />
                              Print
                            </button>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center gap-2 mb-4">
                          {getStatusIcon(request.currentStatus)}
                          <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(request.currentStatus)}`}>
                            {getStatusMessage(request.currentStatus)}
                          </span>
                        </div>

                        {/* Leave Details */}
                        <div className="grid md:grid-cols-2 gap-6 mb-6">
                          <div className="space-y-3">
                            <div className="flex items-center gap-3">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <div>
                                <p className="text-xs text-gray-500 font-medium">Duration</p>
                                <p className="text-sm text-gray-800">
                                  {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                                </p>
                                <p className="text-xs text-gray-600">
                                  ({calculateLeaveDays(request.startDate, request.endDate)} day{calculateLeaveDays(request.startDate, request.endDate) > 1 ? 's' : ''})
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-start gap-3">
                              <FileText className="w-4 h-4 text-gray-500 mt-0.5" />
                              <div>
                                <p className="text-xs text-gray-500 font-medium">Reason</p>
                                <p className="text-sm text-gray-800">{request.reason}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Approval Chain */}
                        {renderApprovalChain(request.currentStatus, request.statusHistory)}

                        {/* Status History */}
                        {renderStatusHistory(request.statusHistory)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Application Modal */}
      {showLeaveForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-800">Apply for Leave</h3>
                <p className="text-gray-600 text-sm">Fill out the form to submit your leave request</p>
              </div>
              <button
                onClick={() => setShowLeaveForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleLeaveSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Leave Type
                </label>
                <select
                  value={leaveForm.type}
                  onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                  required
                >
                  <option value="sick">🤒 Sick Leave</option>
                  <option value="personal">👤 Personal Leave</option>
                  <option value="emergency">🚨 Emergency Leave</option>
                  <option value="vacation">🏖️ Vacation Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Reason for Leave
                </label>
                <textarea
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 resize-none"
                  placeholder="Please provide a detailed reason for your leave request..."
                  required
                />
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setShowLeaveForm(false)}
                  className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 transform hover:scale-105 font-medium shadow-lg"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Print Modal */}
      {showPrintModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                <Printer className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Print Leave Request</h3>
              <p className="text-gray-600 text-sm">Generate a printable version of your leave request</p>
            </div>

            <div className="space-y-4 mb-8">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Request Type</p>
                <p className="font-semibold text-gray-800 capitalize">{selectedRequest.type} Leave</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Duration</p>
                <p className="font-semibold text-gray-800">
                  {new Date(selectedRequest.startDate).toLocaleDateString()} - {new Date(selectedRequest.endDate).toLocaleDateString()}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Status</p>
                <p className="font-semibold text-gray-800">{getStatusMessage(selectedRequest.currentStatus)}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowPrintModal(false)}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={printLeaveCard}
                className="flex-1 py-3 px-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors duration-200 font-medium flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;