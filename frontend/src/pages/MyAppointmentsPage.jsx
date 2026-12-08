import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await apiRequest('/appointments/my', { token });
        if (active) setAppointments(data.appointments || []);
      } catch (err) {
        if (err.status === 401) { logout(); setRedirect(true); }
        else if (active) setError('Unable to load your appointments. Please try again.');
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [token]);

  const filtered = useMemo(() => appointments.filter(a =>
    (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  ), [appointments, status, type]);

  async function cancel(appointmentNo) {
    const target = appointments.find(a => a.appointmentNo === appointmentNo);
    if (!target) return;
    try {
      const data = await apiRequest(`/appointments/${target._id}/cancel`, { token, method: 'PATCH' });
      setAppointments(current => current.map(a => a._id === target._id ? data.appointment : a));
    } catch (err) { setError(err.message); }
  }

  if (redirect) return <Navigate to="/" replace />;
  return <main className="page">
    <p className="eyebrow">PATIENT PORTAL</p><h1>My appointments</h1>
    <div className="filters">
      <label>Status<select value={status} onChange={e => setStatus(e.target.value)}>{['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Visit type<select value={type} onChange={e => setType(e.target.value)}><option>All</option><option value="in-person">in-person</option><option>video</option></select></label>
    </div>
    {loading && <p>Loading your appointments…</p>}
    {error && <p className="error">{error}</p>}
    {!loading && !error && filtered.length === 0 && <p className="muted">No appointments match these filters.</p>}
    <div className="card-grid">{filtered.map(a => <AppointmentCard key={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={cancel} />)}</div>
  </main>;
}
