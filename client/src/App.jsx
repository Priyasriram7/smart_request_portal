import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Layout & Security
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Auth Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Superadmin Pages
import SuperadminDashboard from './pages/Superadmin/Dashboard';
import Teams from './pages/Superadmin/Teams';
import AcademicDepartments from './pages/Superadmin/AcademicDepartments';
import Categories from './pages/Superadmin/Categories';
import Users from './pages/Superadmin/Users';

// Staff Pages
import StaffDashboard from './pages/Staff/Dashboard';
import StaffRequestDetail from './pages/Staff/RequestDetail';
import StaffAnalytics from './pages/Staff/Analytics';

// Student Pages
import StudentDashboard from './pages/Student/Dashboard';
import NewRequest from './pages/Student/NewRequest';
import MyRequests from './pages/Student/MyRequests';
import StudentRequestDetail from './pages/Student/RequestDetail';
import NotificationsHistory from './pages/Student/Notifications';

const App = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/superadmin" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes Wrapper */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              
              {/* Superadmin Routes */}
              <Route element={<RoleRoute allowedRoles={['superadmin']} />}>
                <Route path="/superadmin/dashboard" element={<SuperadminDashboard />} />
                <Route path="/superadmin/teams" element={<Teams />} />
                <Route path="/superadmin/academic-departments" element={<AcademicDepartments />} />
                <Route path="/superadmin/categories" element={<Categories />} />
                <Route path="/superadmin/users" element={<Users />} />
              </Route>

              {/* Staff Routes */}
              <Route element={<RoleRoute allowedRoles={['staff', 'superadmin']} />}>
                <Route path="/staff/dashboard" element={<Navigate to="/staff/dashboard/pending" replace />} />
                <Route path="/staff/dashboard/:status" element={<StaffDashboard />} />
                <Route path="/staff/requests/:id" element={<StaffRequestDetail />} />
                <Route path="/staff/analytics" element={<StaffAnalytics />} />
              </Route>

              {/* Student Routes */}
              <Route element={<RoleRoute allowedRoles={['student']} />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/requests/new/:categoryId" element={<NewRequest />} />
                <Route path="/student/requests" element={<Navigate to="/student/requests/all" replace />} />
                <Route path="/student/requests/:status" element={<MyRequests />} />
                <Route path="/student/requests/:id" element={<StudentRequestDetail />} />
                <Route path="/student/notifications" element={<NotificationsHistory />} />
              </Route>

            </Route>
          </Route>

          {/* 404 Route */}
          <Route path="*" element={
            <div className="flex w-full h-screen items-center justify-center bg-gray-50 flex-col">
              <h1 className="text-blue-600 text-6xl font-bold mb-4">404</h1>
              <p className="text-gray-600 text-xl font-medium">Page Not Found</p>
              <a href="/login" className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Go Home</a>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
