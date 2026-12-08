import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return <>
    <NavBar />
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/book" element={<BookAppointmentPage />} />
        <Route path="/my-appointments" element={<MyAppointmentsPage />} />
      </Route>
      <Route element={<ProtectedRoute role="doctor" />}>
        <Route path="/doctor" element={<Suspense fallback={<main className="page"><p>Loading doctor tools…</p></main>}><DoctorPanel /></Suspense>} />
      </Route>
      <Route path="*" element={<main className="page"><h1>Page not found</h1></main>} />
    </Routes>
  </>;
}
