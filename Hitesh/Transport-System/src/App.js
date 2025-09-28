import './App.css';

// components
import Loading from '@common/Loading';

// utils
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from 'react-router-dom';
import 'remixicon/fonts/remixicon.css';
import "primereact/resources/themes/lara-light-cyan/theme.css";

// pages
const Login = lazy(() => import("@pages/LoginPage"));
const Signup = lazy(() => import("@pages/SignupPage"));
const DashboardPage = lazy(() => import("@pages/DashboardPage"));
const EForm = lazy(() => import("@components/Report/EForm"));
const ViewReport = lazy(() => import("@components/Report/ViewReport"));
const Pdf = lazy(() => import("@components/Report/Pdf"));

export function PrivateRoute({ children }) {
  const authorization = localStorage.getItem('token');
  return authorization ? children : (<Navigate to="/" />)
}

function App() {
  const theme = localStorage.getItem('theme');
  if (theme === 'dark') {
    document.body.classList.add('dark-theme');
  }

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard/*" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/e-form" element={<PrivateRoute><EForm /></PrivateRoute>} />
        <Route path="/edit-report/:id" element={<PrivateRoute><EForm /></PrivateRoute>} />
        <Route path="/view-report/:id" element={<PrivateRoute><ViewReport /></PrivateRoute>} />
        <Route path="/view-report/pdf/:id" element={<Pdf />} />
      </Routes>
    </Suspense>
  );
}

export default App;
