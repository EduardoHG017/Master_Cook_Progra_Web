import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { workshopService, reservationService } from '../services/api';
import { 
  Clock, 
  Users, 
  Calendar, 
  ChefHat, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle,
  Star,
  MapPin
} from 'lucide-react';

export default function WorkshopDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reserving, setReserving] = useState(false);
  const [reservationSuccess, setReservationSuccess] = useState(false);

  useEffect(() => {
    loadWorkshop();
  }, [id]);

  const loadWorkshop = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await workshopService.getById(id);
      setWorkshop(response);
    } catch (error) {
      console.error('Error al cargar taller:', error);
      setError('No se pudo cargar el taller. Intenta más tarde.');
    } finally {
      setLoading(false);
    }
  };

  const handleReservation = async () => {
    try {
      setReserving(true);
      await reservationService.create(id);
      setReservationSuccess(true);
      setTimeout(() => {
        navigate('/mis-reservas');
      }, 2000);
    } catch (error) {
      console.error('Error al hacer reserva:', error);
      setError('No se pudo completar la reserva. Intenta más tarde.');
    } finally {
      setReserving(false);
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

  const getDifficultyColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'principiante':
        return 'bg-green-100 text-green-800';
      case 'intermedio':
        return 'bg-yellow-100 text-yellow-800';
      case 'avanzado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          onClick={() => navigate('/talleres')}
          className="flex items-center text-orange-600 hover:text-orange-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Volver a talleres
        </button>
        
        <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
          <div className="h-64 bg-gray-200"></div>
          <div className="p-6 space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/5"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !workshop) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h1 className="mt-4 text-3xl font-bold text-gray-900">Error</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <div className="mt-4 space-x-4">
          <button
            onClick={() => navigate('/talleres')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Volver a talleres
          </button>
          <button
            onClick={loadWorkshop}
            className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Botón volver */}
      <button
        onClick={() => navigate('/talleres')}
        className="flex items-center text-orange-600 hover:text-orange-700 transition-colors"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Volver a talleres
      </button>

      {/* Mensaje de éxito */}
      {reservationSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-400 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-green-800">
                ¡Reserva realizada con éxito!
              </h3>
              <div className="mt-2 text-sm text-green-700">
                Serás redirigido a tus reservas en unos segundos...
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error en reserva */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">
                Error
              </h3>
              <div className="mt-2 text-sm text-red-700">
                {error}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detalle del taller */}
      {workshop && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Imagen del taller */}
          {workshop.imageUrl && (
            <img
              src={workshop.imageUrl}
              alt={workshop.title}
              className="w-full h-64 md:h-96 object-cover"
            />
          )}

          <div className="p-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {workshop.title || 'Taller de Cocina'}
                </h1>
                
                <div className="flex items-center text-gray-600 mb-4">
                  <ChefHat className="h-5 w-5 mr-2" />
                  <span className="text-lg">
                    Chef {workshop.chef || workshop.instructor || 'Por definir'}
                  </span>
                </div>

                {/* Rating si está disponible */}
                {workshop.rating && (
                  <div className="flex items-center mb-4">
                    <Star className="h-5 w-5 text-yellow-400 mr-1" />
                    <span className="text-lg font-medium">{workshop.rating}</span>
                    <span className="text-gray-500 ml-2">
                      ({workshop.reviewsCount || 0} reseñas)
                    </span>
                  </div>
                )}
              </div>

              {/* Precio */}
              <div className="text-right">
                <div className="text-3xl font-bold text-orange-600">
                  {workshop.price ? formatPrice(workshop.price) : 'Precio por confirmar'}
                </div>
                {workshop.level && (
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(workshop.level)}`}>
                    {workshop.level}
                  </span>
                )}
              </div>
            </div>

            {/* Información del taller */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {workshop.date && (
                <div className="flex items-center">
                  <Calendar className="h-6 w-6 text-orange-600 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Fecha</div>
                    <div className="font-medium">{formatDate(workshop.date)}</div>
                  </div>
                </div>
              )}

              {workshop.duration && (
                <div className="flex items-center">
                  <Clock className="h-6 w-6 text-orange-600 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Duración</div>
                    <div className="font-medium">{workshop.duration} horas</div>
                  </div>
                </div>
              )}

              {workshop.capacity && (
                <div className="flex items-center">
                  <Users className="h-6 w-6 text-orange-600 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Capacidad</div>
                    <div className="font-medium">Máximo {workshop.capacity} personas</div>
                  </div>
                </div>
              )}

              {workshop.location && (
                <div className="flex items-center">
                  <MapPin className="h-6 w-6 text-orange-600 mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Ubicación</div>
                    <div className="font-medium">{workshop.location}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Descripción */}
            {workshop.description && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">
                  Descripción
                </h2>
                <div className="text-gray-600 whitespace-pre-line">
                  {workshop.description}
                </div>
              </div>
            )}

            {/* Lo que aprenderás */}
            {workshop.learningObjectives && workshop.learningObjectives.length > 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">
                  Lo que aprenderás
                </h2>
                <ul className="space-y-2">
                  {workshop.learningObjectives.map((objective, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                      <span className="text-gray-600">{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Ingredientes/materiales */}
            {workshop.materials && workshop.materials.length > 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">
                  Materiales incluidos
                </h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {workshop.materials.map((material, index) => (
                    <li key={index} className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-gray-600">{material}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Botón de reserva */}
            <div className="border-t pt-6">
              <button
                onClick={handleReservation}
                disabled={reserving || reservationSuccess}
                className="w-full md:w-auto bg-orange-600 text-white py-3 px-8 rounded-md hover:bg-orange-700 transition-colors text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {reserving ? 'Reservando...' : reservationSuccess ? '¡Reservado!' : 'Reservar Taller'}
              </button>
              
              {!reservationSuccess && (
                <p className="mt-2 text-sm text-gray-600">
                  Al reservar aceptas nuestros términos y condiciones
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}