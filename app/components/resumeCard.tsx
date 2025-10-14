import { useState, useEffect } from "react";
import { Link } from "react-router";
import ScoreCircle from "./scoreCircle";

interface ResumeCardProps {
    resume: Resume;
    onDelete?: (id: string) => void;
    isDeleting?: boolean;
}

const ResumeCard = ({ resume, onDelete, isDeleting = false }: ResumeCardProps) => {
    const [showMenu, setShowMenu] = useState(false);
    const [imageUrl, setImageUrl] = useState<string>('');

    useEffect(() => {
        if (resume?.imagePath) {
            // If it's already a blob URL, use it directly
            if (resume.imagePath.startsWith('blob:')) {
                setImageUrl(resume.imagePath);
            } else {
                // Try to load from Puter storage (similar to resume.tsx)
                loadImageFromPuter();
            }
        }
    }, [resume?.imagePath]);

    const loadImageFromPuter = async () => {
        try {
            const puter = (window as any).puter;
            if (puter && resume?.imagePath) {
                const imageBlob = await puter.fs.read(resume.imagePath);
                const url = URL.createObjectURL(imageBlob);
                setImageUrl(url);
            }
        } catch (error) {
            console.warn('Could not load resume image from Puter:', error);
        }
    };

    const handleMenuToggle = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setShowMenu(!showMenu);
    };

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setShowMenu(false);
        // Call onDelete directly - parent component handles the modal
        if (onDelete) {
            onDelete(resume.id);
        }
    };

    const handleMenuClose = () => {
        setShowMenu(false);
    };

    return (
        <div
            className={`relative resume-card transition-all duration-500 ease-in-out ${
                isDeleting
                    ? 'opacity-0 scale-95 transform'
                    : 'animate-in fade-in duration-1000 opacity-100 scale-100'
            }`}
            onClick={handleMenuClose}
        >
            <Link to={`/resume/${resume?.id}`} className="block">
                <div className="resume-card-header">
                    <div className="flex flex-col gap-2" style={{ flex: 1 }}>
                        <h2 className=" !text-black font-bold break-words">{resume.companyName}</h2>
                        <h3 className="text-lg break-words text-gray-500">{resume.jobTitle}</h3>
                    </div>
                    <div className="flex-shrink-0">
                        <ScoreCircle score={resume.feedback.overallScore} />
                    </div>
                </div>

                {(resume?.imagePath && imageUrl) && (
                    <div className="gradient-border animate-in fade-in duration-1000">
                        <div className="w-full h-full">
                            <img
                                src={imageUrl}
                                alt={`Resume for ${resume.companyName} - ${resume.jobTitle}`}
                                className="w-full h-[350px] max-sm:h-[200px] object-cover object-top"
                                onError={(e) => {
                                    console.error('Image failed to load:', imageUrl);
                                    e.currentTarget.style.display = 'none';
                                }}
                                loading="lazy"
                            />
                        </div>
                    </div>
                )}
            </Link>

            {/* Menu Button - Shows "..." */}
            {onDelete && (
                <div className="absolute bottom-2 right-2">
                    <button
                        onClick={handleMenuToggle}
                        className="bg-transparent hover:bg-gray-100 text-gray-600 hover:text-gray-800 rounded-full w-8 h-8 flex items-center justify-center transition-colors z-10"
                        title="More options"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm8 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm8 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                    </button>

                    {/* Dropdown Menu */}
                    {showMenu && (
                        <div className="absolute bottom-10 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[120px]">
                            <button
                                onClick={handleDeleteClick}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ResumeCard;
