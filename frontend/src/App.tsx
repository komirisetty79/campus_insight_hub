import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AcademicCore from "./pages/AcademicCore";
import StudentAcademics from "./pages/StudentAcademics";
import DiscussionHub from "./pages/DiscussionHub";
import CareerPlacement from "./pages/CareerPlacement";
import CampusActivities from "./pages/CampusActivities";
import AdminPanel from "./pages/AdminPanel";
import AppLayout from "./components/AppLayout";
import AdminLayout from "./components/AdminLayout";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

export interface StudentData {
  name: string;
  registerNo: string;
  department: string;
  semester: string;
  year: string;
  cgpa: number;
  attendance: number;
  photo: string;
}

interface CurrentUser {
  id: number;
  role: "student" | "admin";
  loginId: string;
  fullName?: string;
  mobile?: string;
  branch?: string;
  year?: number;
  semester?: number;
}

const mockStudent: StudentData = {
  name: "Aravind Krishnan",
  registerNo: "21CS001",
  department: "Computer Science & Engineering",
  semester: "6th Semester",
  year: "3rd Year",
  cgpa: 8.72,
  attendance: 87,
  photo: "",
};

const App = () => {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error("Failed to parse stored user:", error);
      localStorage.removeItem("user");
      return null;
    }
  });

  const isLoggedIn = Boolean(currentUser);

  const handleLogin = (user: CurrentUser) => {
    setCurrentUser(user);
    localStorage.setItem("user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("user");
  };

  const student = currentUser?.role === "student"
    ? {
        name: currentUser.fullName || "Student",
        registerNo: currentUser.loginId,
        department: currentUser.branch ? `${currentUser.branch} Department` : "Department",
        semester: currentUser.semester ? `${currentUser.semester}${currentUser.semester === 1 ? 'st' : currentUser.semester === 2 ? 'nd' : currentUser.semester === 3 ? 'rd' : 'th'} Semester` : "Semester data not available",
        year: currentUser.year ? `${currentUser.year}${currentUser.year === 1 ? 'st' : currentUser.year === 2 ? 'nd' : currentUser.year === 3 ? 'rd' : 'th'} Year` : "Year data not available",
        cgpa: 8.72,
        attendance: 87,
        photo: "",
      }
    : mockStudent;

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                isLoggedIn ? (
                  <Navigate to={currentUser?.role === "admin" ? "/admin" : "/dashboard"} replace />
                ) : (
                  <Login onLogin={handleLogin} />
                )
              }
            />
            <Route
              path="/"
              element={
                isLoggedIn ? (
                  currentUser?.role === "admin" ? (
                    <AdminLayout adminUser={currentUser} onLogout={handleLogout} />
                  ) : (
                    <AppLayout student={student} onLogout={handleLogout} />
                  )
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            >
              <Route
                index
                element={
                  currentUser?.role === "admin" ? (
                    <AdminPanel adminUser={currentUser} />
                  ) : (
                    <Navigate to="/dashboard" replace />
                  )
                }
              />
              <Route path="dashboard" element={<Dashboard user={currentUser} />} />
              <Route path="academic" element={<AcademicCore />} />
              <Route path="academics" element={<StudentAcademics student={currentUser ? { loginId: currentUser.loginId, fullName: currentUser.fullName } : null} />} />
              <Route path="discussion" element={<DiscussionHub currentUser={currentUser} />} />
              <Route path="career" element={<CareerPlacement />} />
              <Route path="activities" element={<CampusActivities />} />
              <Route path="admin" element={<AdminPanel adminUser={currentUser} />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
