import React, { useState, useEffect } from 'react';
import { Users, DollarSign, Bell, Plus, Edit, Trash2, Eye, CheckCircle, Send, LogOut, CreditCard, FileText, AlertTriangle } from 'lucide-react';

// Mock data for demonstration - this will be our main users array
const initialUsers = [
  { id: 'admin1', name: 'Admin User', role: 'admin', password: 'admin123' },
  { id: 'stud001', name: 'John Doe', role: 'student', password: 'john123' },
  { id: 'stud002', name: 'Jane Smith', role: 'student', password: 'jane123' },
  { id: 'stud003', name: 'Mike Johnson', role: 'student', password: 'mike123' }
];

const mockSavings = [
  { studentId: 'stud001', balance: 450000, transactions: [
    { id: 1, date: '2024-01-15', amount: 200000, type: 'deposit', notes: 'Weekly allowance' },
    { id: 2, date: '2024-01-20', amount: -120000, type: 'withdrawal', notes: 'School supplies' },
    { id: 3, date: '2024-01-25', amount: 200000, type: 'deposit', notes: 'New savings goal unlocked!' }
  ], loans: []},
  { studentId: 'stud002', balance: 320000, transactions: [
    { id: 1, date: '2024-01-10', amount: 400000, type: 'deposit', notes: 'Initial deposit' },
    { id: 2, date: '2024-01-18', amount: -80000, type: 'withdrawal', notes: 'Snacks' }
  ], loans: [
    { id: 1, amount: 150000, interestRate: 5, status: 'approved', requestedDate: '2024-01-12', approvedDate: '2024-01-13', notes: 'For textbooks' }
  ]},
  { studentId: 'stud003', balance: 800000, transactions: [
    { id: 1, date: '2024-01-05', amount: 800000, type: 'deposit', notes: 'Birthday gift' }
  ], loans: []}
];

const mockNotifications = [
  { id: 1, recipientId: 'stud001', title: 'New savings goal unlocked!', message: 'Congratulations! You\'ve reached your weekly savings target.', timestamp: '2024-01-25 14:30', isRead: false },
  { id: 2, recipientId: 'all', title: 'School Savings Program Update', message: 'New rewards program launching next month!', timestamp: '2024-01-24 09:15', isRead: false },
  { id: 3, recipientId: 'stud002', title: 'Balance Alert', message: 'Your balance is below UGX 400,000. Keep saving!', timestamp: '2024-01-23 16:45', isRead: true },
  { id: 4, recipientId: 'stud001', title: 'Thanks for joining our Savings Club!', message: 'Welcome to Ebenezer Students\' Savings Club! Start saving today and watch your money grow.', timestamp: '2024-01-10 10:00', isRead: true },
  { id: 5, recipientId: 'stud002', title: 'Thanks for joining our Savings Club!', message: 'Welcome to Ebenezer Students\' Savings Club! Start saving today and watch your money grow.', timestamp: '2024-01-08 10:00', isRead: true },
  { id: 6, recipientId: 'stud003', title: 'Thanks for joining our Savings Club!', message: 'Welcome to Ebenezer Students\' Savings Club! Start saving today and watch your money grow.', timestamp: '2024-01-03 10:00', isRead: true }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(initialUsers); // Main users array for authentication
  const [students, setStudents] = useState(initialUsers.filter(user => user.role === 'student'));
  const [savings, setSavings] = useState(mockSavings);
  const [notifications, setNotifications] = useState(mockNotifications);
  const [showLoginForm, setShowLoginForm] = useState(true);
  const [loginCredentials, setLoginCredentials] = useState({ username: '', password: '' });
  const [activeTab, setActiveTab] = useState('students');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showNotificationForm, setShowNotificationForm] = useState(false);
  const [showLoanRequestForm, setShowLoanRequestForm] = useState(false);
  const [showLoanApprovalForm, setShowLoanApprovalForm] = useState(false);
  const [transactionData, setTransactionData] = useState({ amount: '', type: 'deposit', notes: '' });
  const [notificationData, setNotificationData] = useState({ title: '', message: '', recipient: 'all' });
  const [loanRequestData, setLoanRequestData] = useState({ amount: '', notes: '' });
  const [loanApprovalData, setLoanApprovalData] = useState({ amount: '', interestRate: '5', notes: '' });
  const [loanError, setLoanError] = useState('');

  // Login handler - now checks against the main users array
  const handleLogin = (e) => {
    e.preventDefault();
    const user = users.find(u => u.id === loginCredentials.username && u.password === loginCredentials.password);
    if (user) {
      setCurrentUser(user);
      setShowLoginForm(false);
      setLoginCredentials({ username: '', password: '' });
    } else {
      alert('Invalid credentials');
    }
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
    setShowLoginForm(true);
  };

  // Get student savings
  const getStudentSavings = (studentId) => {
    return savings.find(s => s.studentId === studentId) || { studentId, balance: 0, transactions: [], loans: [] };
  };

  // Get unread notifications count
  const getUnreadNotificationsCount = () => {
    if (currentUser.role === 'admin') {
      return notifications.filter(n => !n.isRead).length;
    }
    return notifications.filter(n => (n.recipientId === currentUser.id || n.recipientId === 'all') && !n.isRead).length;
  };

  // Mark notification as read
  const markNotificationAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    ));
  };

  // Clear all notifications
  const clearNotifications = () => {
    if (currentUser.role === 'admin') {
      setNotifications([]);
    } else {
      setNotifications(notifications.filter(n => 
        n.recipientId !== currentUser.id && n.recipientId !== 'all'
      ));
    }
  };

  // Generate next student ID
  const generateNextStudentId = () => {
    const existingIds = users.filter(u => u.role === 'student').map(s => s.id);
    let nextNumber = 1;
    
    // Find the highest existing number
    existingIds.forEach(id => {
      if (id.startsWith('stud')) {
        const num = parseInt(id.replace('stud', ''));
        if (num >= nextNumber) {
          nextNumber = num + 1;
        }
      }
    });
    
    return `stud${nextNumber.toString().padStart(3, '0')}`;
  };

  // Add/edit student - now updates the main users array
  const handleStudentSubmit = (studentData) => {
    if (studentData.id) {
      // Edit existing student - update both users and students arrays
      const updatedUsers = users.map(u => u.id === studentData.id ? studentData : u);
      setUsers(updatedUsers);
      setStudents(updatedUsers.filter(user => user.role === 'student'));
    } else {
      // Add new student with generated ID to main users array
      const newStudentId = generateNextStudentId();
      const newStudent = {
        id: newStudentId,
        name: studentData.name,
        role: 'student',
        password: studentData.password
      };
      
      // Add to main users array (for authentication)
      const updatedUsers = [...users, newStudent];
      setUsers(updatedUsers);
      
      // Update students array
      setStudents(updatedUsers.filter(user => user.role === 'student'));
      
      // Initialize savings for new student
      setSavings([...savings, { studentId: newStudentId, balance: 0, transactions: [], loans: [] }]);
      
      // Send automatic welcome notification
      const welcomeNotification = {
        id: Date.now(),
        recipientId: newStudentId,
        title: "Thanks for joining our Savings Club!",
        message: "Welcome to Ebenezer Students' Savings Club! Start saving today and watch your money grow.",
        timestamp: new Date().toLocaleString(),
        isRead: false
      };
      setNotifications([...notifications, welcomeNotification]);
    }
    setShowAddStudent(false);
    setLoanError('');
  };

  // Handle transaction
  const handleTransactionSubmit = () => {
    if (!selectedStudent || !transactionData.amount) return;
    
    const amount = parseFloat(transactionData.amount);
    const studentSavings = getStudentSavings(selectedStudent.id);
    const newBalance = transactionData.type === 'deposit' 
      ? studentSavings.balance + amount 
      : studentSavings.balance - amount;
    
    const newTransaction = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      amount: transactionData.type === 'deposit' ? amount : -amount,
      type: transactionData.type,
      notes: transactionData.notes
    };
    
    const updatedSavings = savings.map(s => {
      if (s.studentId === selectedStudent.id) {
        return {
          ...s,
          balance: newBalance,
          transactions: [...s.transactions, newTransaction]
        };
      }
      return s;
    });
    
    setSavings(updatedSavings);
    setShowTransactionForm(false);
    setTransactionData({ amount: '', type: 'deposit', notes: '' });
  };

  // Handle notification send
  const handleNotificationSubmit = () => {
    if (!notificationData.title || !notificationData.message) return;
    
    const newNotification = {
      id: Date.now(),
      recipientId: notificationData.recipient,
      title: notificationData.title,
      message: notificationData.message,
      timestamp: new Date().toLocaleString(),
      isRead: false
    };
    
    setNotifications([...notifications, newNotification]);
    setShowNotificationForm(false);
    setNotificationData({ title: '', message: '', recipient: 'all' });
  };

  // Handle loan request with 80% limit validation
  const handleLoanRequestSubmit = () => {
    if (!loanRequestData.amount || !currentUser) return;
    
    const amount = parseFloat(loanRequestData.amount);
    const studentSavings = getStudentSavings(currentUser.id);
    const maxLoanAmount = studentSavings.balance * 0.8;
    
    if (amount > maxLoanAmount) {
      setLoanError(`Loan amount cannot exceed 80% of your savings (Max: ${formatUGX(maxLoanAmount)})`);
      return;
    }
    
    if (amount <= 0) {
      setLoanError('Loan amount must be greater than zero');
      return;
    }
    
    const newLoan = {
      id: Date.now(),
      amount: amount,
      interestRate: 0, // Will be set by admin
      status: 'pending',
      requestedDate: new Date().toISOString().split('T')[0],
      approvedDate: null,
      notes: loanRequestData.notes
    };
    
    const updatedSavings = savings.map(s => {
      if (s.studentId === currentUser.id) {
        return {
          ...s,
          loans: [...s.loans, newLoan]
        };
      }
      return s;
    });
    
    setSavings(updatedSavings);
    setShowLoanRequestForm(false);
    setLoanRequestData({ amount: '', notes: '' });
    setLoanError('');
  };

  // Handle loan approval
  const handleLoanApprovalSubmit = () => {
    if (!selectedStudent || !loanApprovalData.amount) return;
    
    const amount = parseFloat(loanApprovalData.amount);
    const interestRate = parseFloat(loanApprovalData.interestRate);
    const totalAmount = amount + (amount * interestRate / 100);
    
    const studentSavings = getStudentSavings(selectedStudent.id);
    const updatedLoans = studentSavings.loans.map(loan => {
      if (loan.amount === amount && loan.status === 'pending') {
        return {
          ...loan,
          interestRate: interestRate,
          status: 'approved',
          approvedDate: new Date().toISOString().split('T')[0]
        };
      }
      return loan;
    });
    
    // Add the loan amount to student's balance
    const updatedSavings = savings.map(s => {
      if (s.studentId === selectedStudent.id) {
        return {
          ...s,
          balance: s.balance + totalAmount,
          loans: updatedLoans,
          transactions: [...s.transactions, {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            amount: totalAmount,
            type: 'loan_disbursement',
            notes: `Loan approved: ${formatUGX(amount)} + ${interestRate}% interest`
          }]
        };
      }
      return s;
    });
    
    setSavings(updatedSavings);
    setShowLoanApprovalForm(false);
    setLoanApprovalData({ amount: '', interestRate: '5', notes: '' });
  };

  // Delete student with confirmation - now removes from main users array
  const handleDeleteStudent = (studentId, studentName) => {
    if (window.confirm(`Are you sure you want to delete student "${studentName}"? This action cannot be undone.`)) {
      // Remove from main users array (affects authentication)
      const updatedUsers = users.filter(u => u.id !== studentId);
      setUsers(updatedUsers);
      
      // Update students array
      setStudents(updatedUsers.filter(user => user.role === 'student'));
      
      // Remove savings records
      setSavings(savings.filter(s => s.studentId !== studentId));
      
      // Remove notifications for this student
      setNotifications(notifications.filter(n => n.recipientId !== studentId));
    }
  };

  // Reject loan
  const handleRejectLoan = (studentId, loanId) => {
    const updatedSavings = savings.map(s => {
      if (s.studentId === studentId) {
        return {
          ...s,
          loans: s.loans.map(loan => 
            loan.id === loanId ? { ...loan, status: 'rejected' } : loan
          )
        };
      }
      return s;
    });
    setSavings(updatedSavings);
  };

  // Format UGX currency
  const formatUGX = (amount) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Render login form
  if (showLoginForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Ebenezer Students' Savings Club</h1>
            <p className="text-gray-600 mt-2">Secure login for school savings program</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                type="text"
                value={loginCredentials.username}
                onChange={(e) => setLoginCredentials({...loginCredentials, username: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your username"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={loginCredentials.password}
                onChange={(e) => setLoginCredentials({...loginCredentials, password: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your password"
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  if (currentUser.role === 'admin') {
    const studentSavingsMap = new Map(savings.map(s => [s.studentId, s]));
    
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <div className="bg-blue-600 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                  <DollarSign className="text-white w-6 h-6" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">Ebenezer Students' Savings Club</h1>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <button
                    onClick={() => setActiveTab('notifications')}
                    className="p-2 text-gray-600 hover:text-gray-900 relative"
                  >
                    <Bell className="w-6 h-6" />
                    {getUnreadNotificationsCount() > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {getUnreadNotificationsCount()}
                      </span>
                    )}
                  </button>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{currentUser.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-600 hover:text-gray-900"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Navigation Tabs */}
          <div className="border-b border-gray-200 mb-8">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('students')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'students'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Students
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab('loans')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'loans'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Loan Requests
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab('notifications')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'notifications'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                  {getUnreadNotificationsCount() > 0 && (
                    <span className="ml-2 bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full">
                      {getUnreadNotificationsCount()}
                    </span>
                  )}
                </div>
              </button>
            </nav>
          </div>

          {/* Students Tab */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Student Management</h2>
                <button
                  onClick={() => setShowAddStudent(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Student
                </button>
              </div>

              {/* Students Table */}
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {students.map((student) => {
                        const studentSavings = studentSavingsMap.get(student.id) || { balance: 0 };
                        return (
                          <tr key={student.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.id}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatUGX(studentSavings.balance)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setShowTransactionForm(true);
                                }}
                                className="text-blue-600 hover:text-blue-900 mr-3"
                                title="Record Transaction"
                              >
                                <DollarSign className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setShowAddStudent(true);
                                }}
                                className="text-green-600 hover:text-green-900 mr-3"
                                title="Edit Student"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteStudent(student.id, student.name)}
                                className="text-red-600 hover:text-red-900"
                                title="Delete Student"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Loans Tab */}
          {activeTab === 'loans' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">Loan Requests</h2>
              
              <div className="space-y-4">
                {students.map(student => {
                  const studentSavings = studentSavingsMap.get(student.id) || { loans: [] };
                  const pendingLoans = studentSavings.loans.filter(loan => loan.status === 'pending');
                  
                  return pendingLoans.map(loan => (
                    <div key={loan.id} className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{student.name} ({student.id})</h3>
                          <p className="text-gray-600 mt-1">Requested: {formatUGX(loan.amount)}</p>
                          <p className="text-gray-600">Notes: {loan.notes}</p>
                          <p className="text-xs text-gray-500 mt-2">Requested on: {loan.requestedDate}</p>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => {
                              setSelectedStudent(student);
                              setLoanApprovalData({
                                amount: loan.amount.toString(),
                                interestRate: '5',
                                notes: loan.notes
                              });
                              setShowLoanApprovalForm(true);
                            }}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectLoan(student.id, loan.id)}
                            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ));
                })}
                
                {students.every(student => {
                  const studentSavings = studentSavingsMap.get(student.id) || { loans: [] };
                  return studentSavings.loans.filter(loan => loan.status === 'pending').length === 0;
                }) && (
                  <div className="text-center py-8 text-gray-500">
                    No pending loan requests
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
                <button
                  onClick={() => setShowNotificationForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send Notification
                </button>
              </div>

              {/* Notifications List */}
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div key={notification.id} className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                        <p className="text-gray-600 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {notification.timestamp} • Recipient: {notification.recipientId === 'all' ? 'All Students' : notification.recipientId}
                        </p>
                      </div>
                      {!notification.isRead && (
                        <button
                          onClick={() => markNotificationAsRead(notification.id)}
                          className="ml-4 text-green-600 hover:text-green-800"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                
                {notifications.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No notifications yet
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Add/Edit Student Modal */}
        {showAddStudent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {selectedStudent ? 'Edit Student' : 'Add New Student'}
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target);
                  handleStudentSubmit({
                    id: selectedStudent?.id,
                    name: formData.get('name'),
                    password: formData.get('password') || 'student123'
                  });
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={selectedStudent?.name || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                {!selectedStudent && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input
                      type="password"
                      name="password"
                      defaultValue="student123"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                )}
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddStudent(false);
                      setSelectedStudent(null);
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    {selectedStudent ? 'Update' : 'Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Transaction Modal */}
        {showTransactionForm && selectedStudent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                Record Transaction for {selectedStudent.name}
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTransactionSubmit();
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (UGX)</label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    value={transactionData.amount}
                    onChange={(e) => setTransactionData({...transactionData, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={transactionData.type}
                    onChange={(e) => setTransactionData({...transactionData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="deposit">Deposit</option>
                    <option value="withdrawal">Withdrawal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    value={transactionData.notes}
                    onChange={(e) => setTransactionData({...transactionData, notes: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows="3"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTransactionForm(false);
                      setTransactionData({ amount: '', type: 'deposit', notes: '' });
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Record Transaction
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Notification Modal */}
        {showNotificationForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Send Notification</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleNotificationSubmit();
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Recipient</label>
                  <select
                    value={notificationData.recipient}
                    onChange={(e) => setNotificationData({...notificationData, recipient: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="all">All Students</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>{student.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={notificationData.title}
                    onChange={(e) => setNotificationData({...notificationData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea
                    value={notificationData.message}
                    onChange={(e) => setNotificationData({...notificationData, message: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows="4"
                    required
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotificationForm(false);
                      setNotificationData({ title: '', message: '', recipient: 'all' });
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Send Notification
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Loan Approval Modal */}
        {showLoanApprovalForm && selectedStudent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                Approve Loan for {selectedStudent.name}
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLoanApprovalSubmit();
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount (UGX)</label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    value={loanApprovalData.amount}
                    onChange={(e) => setLoanApprovalData({...loanApprovalData, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={loanApprovalData.interestRate}
                    onChange={(e) => setLoanApprovalData({...loanApprovalData, interestRate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    value={loanApprovalData.notes}
                    onChange={(e) => setLoanApprovalData({...loanApprovalData, notes: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows="3"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLoanApprovalForm(false);
                      setLoanApprovalData({ amount: '', interestRate: '5', notes: '' });
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Approve Loan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Student Dashboard
  const studentSavings = getStudentSavings(currentUser.id);
  const studentNotifications = notifications.filter(n => 
    n.recipientId === currentUser.id || n.recipientId === 'all'
  );
  const maxLoanAmount = studentSavings.balance * 0.8;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="bg-blue-600 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                <DollarSign className="text-white w-6 h-6" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Ebenezer Students' Savings Club</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button
                  onClick={() => setActiveTab('notifications')}
                  className="p-2 text-gray-600 hover:text-gray-900 relative"
                >
                  <Bell className="w-6 h-6" />
                  {studentNotifications.filter(n => !n.isRead).length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {studentNotifications.filter(n => !n.isRead).length}
                    </span>
                  )}
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{currentUser.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-600 hover:text-gray-900"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Balance Card */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-white text-lg font-medium">Current Balance</h2>
              <p className="text-3xl font-bold text-white mt-2">{formatUGX(studentSavings.balance)}</p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-full">
              <DollarSign className="text-white w-8 h-8" />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('transactions')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'transactions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center">
                <DollarSign className="w-4 h-4 mr-2" />
                Transactions
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('loans')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'loans'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center">
                <CreditCard className="w-4 h-4 mr-2" />
                Loans
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('notifications')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'notifications'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center">
                <Bell className="w-4 h-4 mr-2" />
                Notifications
                {studentNotifications.filter(n => !n.isRead).length > 0 && (
                  <span className="ml-2 bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full">
                    {studentNotifications.filter(n => !n.isRead).length}
                  </span>
                )}
              </div>
            </button>
          </nav>
        </div>

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {studentSavings.transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <span className={transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {transaction.amount >= 0 ? '+' : ''}{formatUGX(Math.abs(transaction.amount))}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                        {transaction.type === 'loan_disbursement' ? 'Loan Disbursement' : transaction.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{transaction.notes}</td>
                    </tr>
                  ))}
                  {studentSavings.transactions.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                        No transactions yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Loans Tab */}
        {activeTab === 'loans' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">My Loans</h3>
              <button
                onClick={() => setShowLoanRequestForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Request Loan
              </button>
            </div>
            
            {/* Loan Limit Info */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3" />
                <div>
                  <h4 className="font-medium text-yellow-800">Loan Limit Information</h4>
                  <p className="text-yellow-700 text-sm mt-1">
                    You can request a loan up to <strong>80% of your current savings</strong>.
                    Maximum loan amount: <strong>{formatUGX(maxLoanAmount)}</strong>
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              {studentSavings.loans.map((loan) => (
                <div key={loan.id} className={`p-4 rounded-lg border ${
                  loan.status === 'pending' ? 'bg-yellow-50 border-yellow-200' :
                  loan.status === 'approved' ? 'bg-green-50 border-green-200' :
                  'bg-red-50 border-red-200'
                }`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">Loan Request</h4>
                      <p className="text-gray-600 mt-1">Amount: {formatUGX(loan.amount)}</p>
                      {loan.status === 'approved' && (
                        <p className="text-gray-600">Interest Rate: {loan.interestRate}%</p>
                      )}
                      <p className="text-gray-600">Status: <span className="font-medium capitalize">{loan.status}</span></p>
                      <p className="text-gray-600">Notes: {loan.notes}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        Requested: {loan.requestedDate}
                        {loan.approvedDate && ` • Approved: ${loan.approvedDate}`}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              
              {studentSavings.loans.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No loan requests yet
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
              <button
                onClick={clearNotifications}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Clear All
              </button>
            </div>
            
            {studentNotifications.map((notification) => (
              <div key={notification.id} className={`p-4 rounded-lg border ${
                notification.isRead ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{notification.title}</h4>
                    <p className="text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-2">{notification.timestamp}</p>
                  </div>
                  {!notification.isRead && (
                    <button
                      onClick={() => markNotificationAsRead(notification.id)}
                      className="ml-4 text-green-600 hover:text-green-800"
                    >
                      <CheckCircle className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            
            {studentNotifications.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No notifications yet
              </div>
            )}
          </div>
        )}
      </div>

      {/* Loan Request Modal */}
      {showLoanRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Request Loan</h3>
            
            {/* Loan Limit Info in Modal */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-blue-800 text-sm">
                Maximum loan amount: <strong>{formatUGX(maxLoanAmount)}</strong> (80% of your savings)
              </p>
            </div>
            
            {loanError && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 flex items-start">
                <AlertTriangle className="w-5 h-5 mr-2 mt-0.5" />
                <span>{loanError}</span>
              </div>
            )}
            
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLoanRequestSubmit();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount (UGX)</label>
                <input
                  type="number"
                  step="1000"
                  min="0"
                  max={maxLoanAmount}
                  value={loanRequestData.amount}
                  onChange={(e) => {
                    setLoanRequestData({...loanRequestData, amount: e.target.value});
                    setLoanError('');
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Must be ≤ {formatUGX(maxLoanAmount)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Purpose/Notes</label>
                <textarea
                  value={loanRequestData.notes}
                  onChange={(e) => setLoanRequestData({...loanRequestData, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows="3"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowLoanRequestForm(false);
                    setLoanRequestData({ amount: '', notes: '' });
                    setLoanError('');
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}