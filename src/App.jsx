import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { store } from './app/vendorStore';
import persistor from './app/vendorStore';
import VendorLayout from './components/layout/VendorLayout';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import OverviewPage from './pages/OverviewPage';
import CatalogPage from './pages/CatalogPage';
import TransactionsPage from './pages/TransactionsPage';
import AccountPage from './pages/AccountPage';
import { PersistGate } from 'redux-persist/integration/react';

function PrivateRoute({ children }) {
  const { currentVendor } = useSelector(state => state.vendor);
  return currentVendor ? children : <Navigate to="/signin" replace />;
}

function PublicRoute({ children }) {
  const { currentVendor } = useSelector(state => state.vendor);
  return !currentVendor ? children : <Navigate to="/overview" replace />;
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <BrowserRouter>
          <Routes>
            <Route path="/signin" element={<PublicRoute><SignInPage /></PublicRoute>} />
            <Route path="/signup" element={<PublicRoute><SignUpPage /></PublicRoute>} />
            <Route path="/" element={<PrivateRoute><VendorLayout /></PrivateRoute>}>
              <Route index element={<Navigate to="/overview" replace />} />
              <Route path="overview" element={<OverviewPage />} />
              <Route path="catalog" element={<CatalogPage />} />
              <Route path="transactions" element={<TransactionsPage />} />
              <Route path="account" element={<AccountPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </PersistGate>
    </Provider>
  );
}
