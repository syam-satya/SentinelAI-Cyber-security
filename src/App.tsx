import { Routes, Route, Navigate, BrowserRouter } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { EmailSecurity } from './pages/EmailSecurity';
import { IdentityProtection } from './pages/IdentityProtection';
import { EndpointProtection } from './pages/EndpointProtection';
import { Settings } from './pages/Settings';
import { FalsePositives } from './pages/FalsePositives';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SimulatorProvider } from './context/SimulatorContext';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Signup />} />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="email-security" element={<EmailSecurity />} />
                <Route path="adaptive-mfa" element={<IdentityProtection />} />
                <Route path="false-positives" element={<FalsePositives />} />
                <Route path="endpoint" element={<EndpointProtection />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="dashboard" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SimulatorProvider>
          <AppContent />
        </SimulatorProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
