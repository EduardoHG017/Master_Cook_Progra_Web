import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChefHat, LogOut, User, Calendar, Home } from 'lucide-react';

export default function Layout({ children }) {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo y nombre */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-3">
                <ChefHat className="h-8 w-8 text-orange-600" />
                <span className="text-xl font-bold text-gray-900">
                  Mastercook Academy
                </span>
              </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  {/* Links para usuarios autenticados */}
                  <Link
                    to="/talleres"
                    className="flex items-center space-x-1 text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    <Home className="h-4 w-4" />
                    <span>Talleres</span>
                  </Link>
                  
                  <Link
                    to="/mis-reservas"
                    className="flex items-center space-x-1 text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Mis Reservas</span>
                  </Link>

                  {/* Usuario info */}
                  <div className="flex items-center space-x-3 text-gray-700">
                    <User className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      Hola, {user?.name || user?.email || 'Usuario'}
                    </span>
                  </div>

                  {/* Botón logout */}
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 bg-orange-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-700 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Salir</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Links para usuarios no autenticados */}
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Iniciar Sesión
                  </Link>
                  <Link
                    to="/registro"
                    className="bg-orange-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-700 transition-colors"
                  >
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {children}
        </div>
      </main>

      {/* Footer opcional */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="text-center text-gray-500 text-sm">
            © 2025 Mastercook Academy. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}