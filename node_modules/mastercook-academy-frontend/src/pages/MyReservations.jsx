import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reservationService } from '../services/api';
import { Calendar, Clock, CreditCard, AlertCircle, CheckCircle, XCircle, ChefHat } from 'lucide-react';

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await reservationService.getMyReservations();
      setReservations(response);
    } catch (error) {
      console.error('Error al cargar reservas:', error);
      setError('No se pudieron cargar las reservas. Intenta más tarde.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Fecha no disponible';
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  const getStatusInfo = (status) => {
    switch (status?.toLowerCase()) {
      case 'pendiente':
      case 'pending':
        return {
          icon: Clock,
          color: 'bg-yellow-100 text-yellow-800',
          text: 'Pendiente de Pago'
        };
      case 'pagada':
      case 'paid':
      case 'confirmada':
      case 'confirmed':
        return {
          icon: CheckCircle,
          color: 'bg-green-100 text-green-800',
          text: 'Confirmada'
        };
      case 'cancelada':
      case 'cancelled':
        return {
          icon: XCircle,
          color: 'bg-red-100 text-red-800',
          text: 'Cancelada'
        };
      default:
        return {
          icon: AlertCircle,
          color: 'bg-gray-100 text-gray-800',
          text: status || 'Estado desconocido'
        };
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Mis Reservas</h1>
          <p className="mt-2 text-gray-600">Gestiona tus talleres reservados</p>
        </div>
        
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h1 className="mt-4 text-3xl font-bold text-gray-900">Error</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <button
          onClick={loadReservations}
          className="mt-4 bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Mis Reservas</h1>
        <p className="mt-2 text-gray-600">
          Gestiona tus talleres reservados
        </p>
      </div>

      {/* Lista de reservas */}
      {reservations.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            No tienes reservas
          </h3>
          <p className="mt-2 text-gray-600">
            ¡Explora nuestros talleres y haz tu primera reserva!
          </p>
          <Link
            to="/talleres"
            className="mt-4 inline-block bg-orange-600 text-white px-6 py-3 rounded-md hover:bg-orange-700 transition-colors"
          >
            Ver Talleres Disponibles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => {
            const statusInfo = getStatusInfo(reservation.status);
            const StatusIcon = statusInfo.icon;
            
            return (
              <div key={reservation.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                    {/* Información del taller */}
                    <div className="flex-1 mb-4 md:mb-0">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {reservation.workshop?.title || reservation.workshopTitle || 'Taller de Cocina'}
                      </h3>
                      
                      <div className="space-y-2 text-gray-600">
                        {/* Chef */}
                        <div className="flex items-center">
                          <ChefHat className="h-4 w-4 mr-2" />
                          <span>
                            Chef {reservation.workshop?.chef || reservation.workshop?.instructor || 'Por definir'}
                          </span>
                        </div>
                        
                        {/* Fecha del taller */}
                        {(reservation.workshop?.date || reservation.workshopDate) && (
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span>{formatDate(reservation.workshop?.date || reservation.workshopDate)}</span>
                          </div>
                        )}
                        
                        {/* Fecha de reserva */}
                        {reservation.createdAt && (
                          <div className="flex items-center text-sm">
                            <span className="text-gray-500">Reservado el: </span>
                            <span className="ml-1">{formatDate(reservation.createdAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Estado y precio */}
                    <div className="text-right">
                      {/* Estado */}
                      <div className="flex items-center justify-end mb-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                          <StatusIcon className="h-4 w-4 mr-1" />
                          {statusInfo.text}
                        </span>
                      </div>

                      {/* Precio */}
                      {(reservation.amount || reservation.workshop?.price) && (
                        <div className="text-2xl font-bold text-gray-900 mb-2">
                          {formatPrice(reservation.amount || reservation.workshop?.price)}
                        </div>
                      )}

                      {/* ID de reserva */}
                      {reservation.id && (
                        <div className="text-sm text-gray-500">
                          Reserva #{reservation.id}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Botón para ver detalle del taller */}
                      {reservation.workshopId && (
                        <Link
                          to={`/talleres/${reservation.workshopId}`}
                          className="flex-1 text-center bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors"
                        >
                          Ver Taller
                        </Link>
                      )}
                      
                      {/* Botón de pago si está pendiente */}
                      {(reservation.status?.toLowerCase() === 'pendiente' || 
                        reservation.status?.toLowerCase() === 'pending') && (
                        <Link
                          to={`/pagos/${reservation.id}`}
                          className="flex-1 flex items-center justify-center bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 transition-colors"
                        >
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pagar Ahora
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Enlace a talleres si hay reservas */}
      {reservations.length > 0 && (
        <div className="text-center pt-6">
          <Link
            to="/talleres"
            className="text-orange-600 hover:text-orange-700 font-medium"
          >
            ← Ver más talleres disponibles
          </Link>
        </div>
      )}
    </div>
  );
}