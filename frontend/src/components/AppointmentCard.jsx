const statusColors = {
  booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange',
  completed: 'green', cancelled: 'grey'
};
function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}
export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
}) {
  return <article className="appointment-card">
    <div className="card-top">
      <strong>{appointmentNo}</strong>
      <span className={`badge ${statusColors[status] || 'grey'}`}>{status}</span>
    </div>
    <h3>{doctorName || 'Doctor'}</h3>
    <p><b>Date:</b> {formatDate(date)} &nbsp; <b>Time:</b> {timeSlot}</p>
    <p><b>Visit:</b> {visitType} {visitType === 'video' && <span className="video-tag">VIDEO</span>}</p>
    <p><b>Fee:</b> ₹{fee}</p>
    {status === 'booked' && <button className="danger" onClick={() => onCancel?.(appointmentNo)}>Cancel</button>}
  </article>;
}
