import {Link, useLocation} from "react-router";

const Navbar = () => {
    const location = useLocation();

    const handleUploadClick = () => {
        // Always navigate to /upload to reset all state
        window.location.href = '/upload';
    };

    return (
        <nav className="navbar">
            <Link to="/">
                <p className="text-2xl font-bold text-gradient">RESUMIND</p>
            </Link>
            <button
                onClick={handleUploadClick}
                className="primary-button w-fit"
            >
                Upload Resume
            </button>
        </nav>
    )
}
export default Navbar
