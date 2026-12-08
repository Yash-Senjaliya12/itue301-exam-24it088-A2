import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() { logout(); navigate('/'); }
  return <nav className="navbar">
    <Link className="brand" to="/">MediSlot</Link>
    <div className="navlinks">
      {token && <><Link to="/book">Book appointment</Link><Link to="/my-appointments">My appointments</Link>
        {role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
        <button className="link-button" onClick={handleLogout}>Logout</button></>}
    </div>
  </nav>;
}
