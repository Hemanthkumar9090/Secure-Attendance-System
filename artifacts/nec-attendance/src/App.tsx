import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { initializeApp } from "@/lib/storage";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/layout/Layout";

import LoginPage from "@/pages/login";
import ChangePasswordPage from "@/pages/change-password";
import DashboardPage from "@/pages/dashboard";
import SectionsPage from "@/pages/sections";
import StudentsPage from "@/pages/students";
import AttendancePage from "@/pages/attendance";
import ReportsPage from "@/pages/reports";
import ComplaintsPage from "@/pages/complaints";
import ProfilePage from "@/pages/profile";
import StudentDashboardPage from "@/pages/student-dashboard";

const queryClient = new QueryClient();

// A simple protected route wrapper
function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles?: string[] }) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) {
      setLocation("/login");
    } else if (allowedRoles && !allowedRoles.includes(user.role)) {
      setLocation(user.role === "student" ? "/student-dashboard" : "/dashboard");
    }
  }, [user, allowedRoles, setLocation]);

  if (!user) return null;
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  const { user } = useAuth();
  
  return (
    <Switch>
      <Route path="/">
        {() => {
          if (user) {
            window.location.href = user.role === "student" ? "/student-dashboard" : "/dashboard";
            return null;
          }
          return <LoginPage />;
        }}
      </Route>
      <Route path="/login" component={LoginPage} />
      <Route path="/change-password">
        {() => (user ? <ChangePasswordPage /> : <LoginPage />)}
      </Route>
      
      <Route path="/dashboard">
        {() => <ProtectedRoute component={DashboardPage} allowedRoles={["cr", "lr"]} />}
      </Route>
      <Route path="/sections">
        {() => <ProtectedRoute component={SectionsPage} allowedRoles={["cr", "lr"]} />}
      </Route>
      <Route path="/students">
        {() => <ProtectedRoute component={StudentsPage} allowedRoles={["cr", "lr"]} />}
      </Route>
      <Route path="/attendance">
        {() => <ProtectedRoute component={AttendancePage} allowedRoles={["cr", "lr"]} />}
      </Route>
      <Route path="/reports">
        {() => <ProtectedRoute component={ReportsPage} allowedRoles={["cr", "lr"]} />}
      </Route>
      <Route path="/complaints">
        {() => <ProtectedRoute component={ComplaintsPage} allowedRoles={["cr", "lr"]} />}
      </Route>
      
      <Route path="/student-dashboard">
        {() => <ProtectedRoute component={StudentDashboardPage} allowedRoles={["student"]} />}
      </Route>
      
      <Route path="/profile">
        {() => <ProtectedRoute component={ProfilePage} />}
      </Route>
      
      <Route>
        {() => (
          <Layout>
            <NotFound />
          </Layout>
        )}
      </Route>
    </Switch>
  );
}

function App() {
  useEffect(() => {
    initializeApp();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
