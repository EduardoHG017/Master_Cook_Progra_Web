import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { workshopService } from '../services/api';
import { Clock, Users, Star, Calendar, ChefHat, AlertCircle } from 'lucide-react';

export default function WorkshopsList() {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadWorkshops();
  }, []);

  const loadWorkshops = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await workshopService.getAll();
      setWorkshops(response);
    } catch (error) {
      console.error('Error al cargar talleres:', error);
      setError('No se pudieron cargar los talleres. Intenta más tarde.');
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
        day: 'numeric'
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
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Talleres Disponibles</h1>
          <p className="mt-2 text-gray-600">Descubre los mejores talleres de cocina</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3 mb-4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-5/6"></div>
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
          onClick={loadWorkshops}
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
        <h1 className="text-3xl font-bold text-gray-900">Talleres Disponibles</h1>
        <p className="mt-2 text-gray-600">
          Descubre los mejores talleres de cocina con chefs expertos
        </p>
      </div>

      {/* Talleres grid */}
      {workshops.length === 0 ? (
        <div className="text-center py-12">
          <ChefHat className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            No hay talleres disponibles
          </h3>
          <p className="mt-2 text-gray-600">
            Próximamente tendremos nuevos talleres disponibles.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workshops.map((workshop) => (
            <div key={workshop.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
              {/* Imagen del taller */}
              {workshop.imageUrl && (
                <img
                  src={workshop.imageUrl}
                  alt={workshop.title}
                  className="w-full h-48 object-cover"
                />
              )}
              
              <div className="p-6">
                {/* Título */}
                <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                  {workshop.title || 'Taller de Cocina'}
                </h3>

                {/* Chef */}
                <p className="text-gray-600 mb-3 flex items-center">
                  <ChefHat className="h-4 w-4 mr-1" />
                  Chef {workshop.chef || workshop.instructor || 'Por definir'}
                </p>

                {/* Descripción */}
                {workshop.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {workshop.description}
                  </p>
                )}

                {/* Detalles del taller */}
                <div className="space-y-2 mb-4">
                  {/* Fecha */}
                  {workshop.date && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      {formatDate(workshop.date)}
                    </div>
                  )}

                  {/* Duración */}
                  {workshop.duration && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-2" />
                      {workshop.duration} horas
                    </div>
                  )}

                  {/* Capacidad */}
                  {workshop.capacity && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      Máximo {workshop.capacity} personas
                    </div>
                  )}
                </div>

                {/* Nivel y precio */}
                <div className="flex items-center justify-between mb-4">
                  {/* Nivel */}
                  {workshop.level && (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(workshop.level)}`}>
                      {workshop.level}
                    </span>
                  )}

                  {/* Rating si está disponible */}
                  {workshop.rating && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      {workshop.rating}
                    </div>
                  )}
                </div>

                {/* Precio */}
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-orange-600">
                    {workshop.price ? formatPrice(workshop.price) : 'Precio por confirmar'}
                  </span>
                </div>

                {/* Botón de acción */}
                <div className="mt-4">
                  <Link
                    to={`/talleres/${workshop.id}`}
                    className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 transition-colors text-center block"
                  >
                    Ver Detalle
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}