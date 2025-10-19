import {Link, useLocation, useNavigate} from "react-router";
import { usePuterStore } from "~/lib/puter";

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { auth } = usePuterStore();

    const handleUploadClick = () => {
        // Always navigate to /upload to reset all state
        window.location.href = '/upload';
    };

    const handleLogout = async () => {
        try {
            await auth.signOut();
            navigate('/auth');
        } catch (error) {
            console.error('Logout failed:', error);
            // Force navigation even if logout fails
            navigate('/auth');
        }
    };

    return (
        <nav className="navbar">
            <Link to="/">
                <p className="text-2xl font-bold text-gradient">RESUMIND</p>
            </Link>
            <div className="navbar-actions">
                <button
                    onClick={handleUploadClick}
                    className="primary-button w-fit"
                >
                    Upload Resume
                </button>
                <button
                    onClick={handleLogout}
                    className="secondary-button w-fit"
                >
                    Sign Out
                </button>
            </div>
        </nav>
    )
}
export default Navbar
