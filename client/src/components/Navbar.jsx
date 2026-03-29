import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import WaslaLogo from './WaslaLogo.jsx';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={styles.navbar} role="navigation" aria-label="Main navigation">
      <div className={styles.inner}>
        <Link to="/" className={styles.logoLink} aria-label="Wasla home">
          <WaslaLogo />
        </Link>
        <div className={styles.nav}>
          {user ? (
            <>
              <Link to="/dashboard" className={styles.link}>
                Dashboard
              </Link>
              <button
                type="button"
                className={styles.btnGhost}
                onClick={handleLogout}
                aria-label="Log out"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.link}>
                Login
              </Link>
              <Link to="/signup" className={styles.btnPrimary}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
