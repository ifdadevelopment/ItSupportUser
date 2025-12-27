import { Route, Routes } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage/LoginPage';
import "./index.css";
import HomePage from './pages/HomePage/HomePage';
import TicketDetailsScreen from './pages/ticketManagement/TicketDetails/TicketDetails';
import Navbar from './Component/Navbar/Navbar';
import InventoryDisplayScreen from './pages/InventoryManagement/DisplayInventory/InventoryDisplay';
import { DataContext } from './context';
import { useContext, useEffect } from 'react';
import ProtectedRoute from './Component/ProtectedRoutes';
import DisplayPurchaseEntry from './pages/PurchaseItemEntry/DisplayPurchaseEntry/DisplayPurchaseEntry';
import TicketMain from './pages/ticketManagement/TicketMain';
import { ToastContainer } from 'react-toastify';
import GetTicketByStatus from './Component/GetTicketByStatus';
import InventoryDetails from './Component/InventoryDetails';

function App() {
  const { token, user } = useContext(DataContext);

  return (
    <>
      <ToastContainer />

      {token && user && (
        <>
          <Navbar user={user} />
          <div className="mt-20"></div>
        </>
      )}

      <div>
        <Routes>

          {/* PUBLIC */}
          <Route path="/login" Component={LoginPage} />

          {/* HOME */}
          <Route path="/" element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          } />

          <Route path="/home" element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          } />
          <Route path="/inventory/search" element={
            <ProtectedRoute>
              <InventoryDisplayScreen />
            </ProtectedRoute>
          } />

          <Route path="/purchase-inventory-details" element={
            <ProtectedRoute>
              <DisplayPurchaseEntry />
            </ProtectedRoute>
          } />

          <Route path="/purchase-inventory-details/:itemKeyId" element={
            <ProtectedRoute>
              <DisplayPurchaseEntry />
            </ProtectedRoute>
          } />
          <Route path="/ticket-management" element={
            <ProtectedRoute>
              <TicketMain />
            </ProtectedRoute>
          } />

          <Route path="/ticket-management/:id" element={
            <ProtectedRoute>
              <TicketMain />
            </ProtectedRoute>
          } />
          <Route path="/ticket-history/:id" element={
            <ProtectedRoute>
              <TicketDetailsScreen />
            </ProtectedRoute>
          } />
          <Route path="/ticket-status" element={
            <ProtectedRoute>
              <GetTicketByStatus />
            </ProtectedRoute>
          } />
          <Route path="/inventory/:id" element={
            <ProtectedRoute>
              <InventoryDetails />
            </ProtectedRoute>
          } />

        </Routes>
      </div>
    </>
  );
}

export default App;
