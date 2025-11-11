import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { reservationService, paymentService } from '../services/api';
import { CreditCard, Lock, ArrowLeft, AlertCircle, CheckCircle, Calendar, ChefHat } from 'lucide-react';

export default function Payment() {
  const { reservationId } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolder: ''
  });

  useEffect(() => {
    loadReservation();
  }, [reservationId]);

  const loadReservation = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await reservationService.getById(reservationId);
      setReservation(response);
    } catch (error) {
      console.error('Error al cargar reserva:', error);
      setError('No se pudo cargar la información de la reserva.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    let { name, value } = e.target;
    
    // Formateo automático para número de tarjeta
    if (name === 'cardNumber') {
      value = value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
      if (value.length > 19) value = value.substr(0, 19);
    }
    
    // Formateo para fecha de vencimiento
    if (name === 'expiryDate') {
      value = value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substr(0, 2) + '/' + value.substr(2, 2);
      }
      if (value.length > 5) value = value.substr(0, 5);
    }
    
    // Limitación para CVV
    if (name === 'cvv') {
      value = value.replace(/\D/g, '').substr(0, 3);
    }

    setPaymentData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const { cardNumber, expiryDate, cvv, cardHolder } = paymentData;
    
    if (!cardHolder.trim()) return 'El nombre del titular es obligatorio';
    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) return 'Número de tarjeta inválido';
    if (!expiryDate || expiryDate.length < 5) return 'Fecha de vencimiento inválida';
    if (!cvv || cvv.length < 3) return 'CVV inválido';
    
    return null;
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setProcessing(true);
      setError(null);
      
      // Simular procesamiento de pago
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await paymentService.processPayment(reservationId, {
        cardNumber: paymentData.cardNumber.replace(/\s/g, ''),
        cardHolder: paymentData.cardHolder,
        // No enviamos datos sensibles reales
      });
      
      setPaymentSuccess(true);
      
      // Redireccionar después de un momento
      setTimeout(() => {
        navigate('/mis-reservas');
      }, 3000);
      
    } catch (error) {
      console.error('Error al procesar pago:', error);
      setError('No se pudo procesar el pago. Intenta nuevamente.');
    } finally {
      setProcessing(false);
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

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          onClick={() => navigate('/mis-reservas')}
          className="flex items-center text-orange-600 hover:text-orange-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Volver a mis reservas
        </button>
        
        <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !reservation) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h1 className="mt-4 text-3xl font-bold text-gray-900">Error</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <button
          onClick={() => navigate('/mis-reservas')}
          className="mt-4 bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors"
        >
          Volver a mis reservas
        </button>
      </div>
    );
  }

  if (paymentSuccess) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-4 text-3xl font-bold text-gray-900">¡Pago Exitoso!</h1>
        <p className="mt-2 text-gray-600">
          Tu reserva ha sido confirmada. Recibirás un email con los detalles.
        </p>
        <div className="mt-6 space-y-3">
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <h3 className="text-lg font-semibold text-green-800">
              {reservation?.workshop?.title || 'Taller confirmado'}
            </h3>
            <p className="text-green-700">
              {reservation?.workshop?.date && formatDate(reservation.workshop.date)}
            </p>
          </div>
          <p className="text-sm text-gray-500">
            Serás redirigido a tus reservas en unos segundos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Botón volver */}
      <button
        onClick={() => navigate('/mis-reservas')}
        className="flex items-center text-orange-600 hover:text-orange-700 transition-colors"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Volver a mis reservas
      </button>

      {/* Resumen de la reserva */}
      {reservation && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Resumen de tu reserva
          </h2>
          
          <div className="border-b border-gray-200 pb-4 mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {reservation.workshop?.title || 'Taller de Cocina'}
            </h3>
            
            <div className="mt-2 space-y-2 text-gray-600">
              <div className="flex items-center">
                <ChefHat className="h-4 w-4 mr-2" />
                <span>Chef {reservation.workshop?.chef || reservation.workshop?.instructor || 'Por definir'}</span>
              </div>
              
              {reservation.workshop?.date && (
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>{formatDate(reservation.workshop.date)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center text-lg font-semibold">
            <span>Total a pagar:</span>
            <span className="text-orange-600">
              {formatPrice(reservation.amount || reservation.workshop?.price || 0)}
            </span>
          </div>
        </div>
      )}

      {/* Formulario de pago */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-6">
          <CreditCard className="h-6 w-6 text-orange-600 mr-3" />
          <h2 className="text-xl font-semibold text-gray-900">
            Información de Pago
          </h2>
        </div>

        {/* Nota de seguridad */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
          <div className="flex items-start">
            <Lock className="h-5 w-5 text-blue-500 mr-3 mt-0.5" />
            <div className="text-sm text-blue-800">
              <strong>Pago Seguro:</strong> Esta es una simulación. En un entorno real, 
              la información de pago sería procesada de forma segura a través de 
              proveedores como Stripe o PayPal.
            </div>
          </div>
        </div>

        <form onSubmit={handlePayment} className="space-y-6">
          {/* Titular de la tarjeta */}
          <div>
            <label htmlFor="cardHolder" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del titular
            </label>
            <input
              type="text"
              id="cardHolder"
              name="cardHolder"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
              placeholder="Como aparece en la tarjeta"
              value={paymentData.cardHolder}
              onChange={handleInputChange}
            />
          </div>

          {/* Número de tarjeta */}
          <div>
            <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
              Número de tarjeta
            </label>
            <input
              type="text"
              id="cardNumber"
              name="cardNumber"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
              placeholder="1234 5678 9012 3456"
              value={paymentData.cardNumber}
              onChange={handleInputChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Fecha de vencimiento */}
            <div>
              <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">
                Vencimiento
              </label>
              <input
                type="text"
                id="expiryDate"
                name="expiryDate"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                placeholder="MM/AA"
                value={paymentData.expiryDate}
                onChange={handleInputChange}
              />
            </div>

            {/* CVV */}
            <div>
              <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                CVV
              </label>
              <input
                type="text"
                id="cvv"
                name="cvv"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                placeholder="123"
                value={paymentData.cvv}
                onChange={handleInputChange}
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-red-400 mr-3 mt-0.5" />
                <div className="text-sm text-red-800">{error}</div>
              </div>
            </div>
          )}

          {/* Botón de pago */}
          <button
            type="submit"
            disabled={processing}
            className="w-full bg-orange-600 text-white py-3 px-4 rounded-md hover:bg-orange-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {processing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Procesando pago...
              </>
            ) : (
              <>
                <Lock className="h-5 w-5 mr-2" />
                Pagar {reservation && formatPrice(reservation.amount || reservation.workshop?.price || 0)}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}