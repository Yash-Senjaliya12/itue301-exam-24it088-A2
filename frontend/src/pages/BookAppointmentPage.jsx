import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(slots[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/doctors').then(data => {
      if (active) { setDoctors(data.doctors || []); setDoctorId(data.doctors?.find(d => d.isAvailable)?._id || ''); }
    }).catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find(d => d._id === doctorId);
  const payableFee = useMemo(() => selectedDoctor ? Math.round(visitType === 'video' ? selectedDoctor.consultationFee * 0.8 : selectedDoctor.consultationFee) : 0, [selectedDoctor, visitType]);

  async function submit(e) {
    e.preventDefault(); setError(''); setSuccess(''); setSubmitting(true);
    try {
      const result = await apiRequest('/appointments', { token, method: 'POST', body: JSON.stringify({ doctorId, date, timeSlot, visitType }) });
      setSuccess(`Appointment booked successfully. Appointment number: ${result.appointment.appointmentNo}`);
    } catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  }

  if (loading) return <main className="page"><p>Loading doctors…</p></main>;
  return <main className="page narrow">
    <p className="eyebrow">PATIENT PORTAL</p><h1>Book an appointment</h1>
    <form className="panel form-grid" onSubmit={submit}>
      <label>Doctor
        <select value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
          <option value="">Select doctor</option>
          {doctors.map(d => <option key={d._id} value={d._id} disabled={!d.isAvailable}>{d.name} — {d.specialization} — ₹{d.consultationFee}{d.isAvailable ? '' : ' (Unavailable)'}</option>)}
        </select>
      </label>
      <label>Date<input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={e => setDate(e.target.value)} required /></label>
      <label>Time slot<select value={timeSlot} onChange={e => setTimeSlot(e.target.value)}>{slots.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Visit type<select value={visitType} onChange={e => setVisitType(e.target.value)}><option value="in-person">In-person</option><option value="video">Video</option></select></label>
      <div className="fee">Payable fee: ₹{payableFee}</div>
      {error && <p className="error">{error}</p>}{success && <p className="success">{success}</p>}
      <button disabled={submitting || !selectedDoctor}>{submitting ? 'Booking…' : 'Confirm appointment'}</button>
    </form>
  </main>;
}
