import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import WorkshopsList from './pages/WorkshopsList';
import WorkshopDetail from './pages/WorkshopDetail';
import MyReservations from './pages/MyReservations';
import Payment from './pages/Payment';

// Componente para proteger rutas que requieren autenticación
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-600"></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Componente para rutas que solo deben ser accesibles sin autenticación
function PublicRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-600"></div>
      </div>
    );
  }
  
  return !isAuthenticated ? children : <Navigate to="/talleres" replace />;
}

function App() {
  return (
    <Routes>
      {/* Rutas públicas (solo para usuarios no autenticados) */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/registro"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Rutas protegidas (requieren autenticación) */}
      <Route
        path="/talleres"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkshopsList />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/talleres/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkshopDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/mis-reservas"
        element={
          <ProtectedRoute>
            <Layout>
              <MyReservations />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pagos/:reservationId"
        element={
          <ProtectedRoute>
            <Layout>
              <Payment />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Redirecciones */}
      <Route path="/" element={<Navigate to="/talleres" replace />} />
      <Route path="*" element={<Navigate to="/talleres" replace />} />
    </Routes>
  );
}

export default App;
