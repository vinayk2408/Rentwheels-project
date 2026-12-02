import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import VehicleListingPage from './pages/VehicleListingPage';
import VehicleDetailPage from './pages/VehicleDetailPage';
import AuthPages from './pages/AuthPages';
import BookingCheckoutPage from './pages/BookingCheckoutPage';
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import MyBookingsPage from './pages/MyBookingsPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminVehiclesPage from './pages/AdminVehiclesPage';
import AdminBookingsPage from './pages/AdminBookingsPage';
import AdminCustomersPage from './pages/AdminCustomersPage';
import AdminMaintenancePage from './pages/AdminMaintenancePage';

// Modals
import PrintableReceiptModal from './components/PrintableReceiptModal';

function AppContent() {
  const { isAuthenticated, isAdmin } = useAuth();
  
  // Navigation State
  const [activePage, setActivePage] = useState('landing');
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [checkoutData, setCheckoutData] = useState(null);
  const [receiptBookingId, setReceiptBookingId] = useState(null);

  const handleSelectVehicle = (id) => {
    setSelectedVehicleId(id);
    setActivePage('vehicle-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookNow = (id) => {
    setSelectedVehicleId(id);
    setActivePage('vehicle-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToCheckout = (data) => {
    setCheckoutData(data);
    setActivePage('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewReceipt = (bookingId) => {
    setReceiptBookingId(bookingId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      
      {/* Top Navigation */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        setSelectedVehicleId={setSelectedVehicleId}
        setReceiptBookingId={setReceiptBookingId}
      />

      {/* Main Page Routing */}
      <main className="flex-1">
        {activePage === 'landing' && (
          <LandingPage
            setActivePage={setActivePage}
            setSelectedVehicleId={handleSelectVehicle}
            onBookNow={handleBookNow}
          />
        )}

        {activePage === 'vehicles' && (
          <VehicleListingPage
            onSelectVehicle={handleSelectVehicle}
            onBookNow={handleBookNow}
          />
        )}

        {activePage === 'vehicle-detail' && (
          <VehicleDetailPage
            vehicleId={selectedVehicleId}
            onBack={() => setActivePage('vehicles')}
            onProceedToCheckout={handleProceedToCheckout}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'login' && (
          <AuthPages
            initialMode="login"
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'register' && (
          <AuthPages
            initialMode="register"
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'checkout' && (
          <BookingCheckoutPage
            checkoutData={checkoutData}
            onBack={() => setActivePage('vehicle-detail')}
            onViewReceipt={handleViewReceipt}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'customer-dashboard' && (
          <CustomerDashboardPage
            setActivePage={setActivePage}
            onViewReceipt={handleViewReceipt}
          />
        )}

        {activePage === 'my-bookings' && (
          <MyBookingsPage
            onViewReceipt={handleViewReceipt}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'profile' && (
          <ProfilePage />
        )}

        {/* Admin Pages (Protected with UI and Backend Guards) */}
        {activePage === 'admin-dashboard' && (
          <AdminDashboardPage setActivePage={setActivePage} />
        )}

        {activePage === 'admin-vehicles' && (
          <AdminVehiclesPage />
        )}

        {activePage === 'admin-bookings' && (
          <AdminBookingsPage onViewReceipt={handleViewReceipt} />
        )}

        {activePage === 'admin-customers' && (
          <AdminCustomersPage />
        )}

        {activePage === 'admin-maintenance' && (
          <AdminMaintenancePage />
        )}
      </main>

      {/* Footer */}
      <Footer setActivePage={setActivePage} />

      {/* Printable Receipt & Tax Invoice Modal */}
      {receiptBookingId && (
        <PrintableReceiptModal
          bookingId={receiptBookingId}
          onClose={() => setReceiptBookingId(null)}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}
