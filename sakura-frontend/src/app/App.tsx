import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import StartPage from "../features/interview/pages/StartPage";
import InterviewPage from "../features/interview/pages/InterviewPage";
import ReportPage from "../features/reports/pages/ReportPage";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import { clearAccessToken } from "../features/auth/api/authApi";

function AppRoutes() {
  const [isStarting, setIsStarting] = useState(true);

  useEffect(() => {
    clearAccessToken();
    setIsStarting(false);
  }, []);

  if (isStarting) return <Navigate to="/login" replace />;

  return (
    <Routes>
      <Route path="/" element={<StartPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/interview/:interviewId" element={<InterviewPage />} />
      <Route path="/report/:interviewId" element={<ReportPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
