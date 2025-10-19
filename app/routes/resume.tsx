import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import Navbar from "~/components/navbar";
import FeedbackAccordion from "~/components/FeedbackAccordion";
import { usePuterStore } from "~/lib/puter";

export interface ResumeData {
    id: string;
    resumePath: string;
    imagePath: string;
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    feedback: {
        overallScore: number;
        ATS: {
            score: number;
            tips: Array<{
                type: "good" | "improve";
                tip: string;
                explanation: string;
            }>;
        };
        toneAndStyle: {
            score: number;
            tips: Array<{
                type: "good" | "improve";
                tip: string;
                explanation: string;
            }>;
        };
        content: {
            score: number;
            tips: Array<{
                type: "good" | "improve";
                tip: string;
                explanation: string;
            }>;
        };
        structure: {
            score: number;
            tips: Array<{
                type: "good" | "improve";
                tip: string;
                explanation: string;
            }>;
        };
        skills: {
            score: number;
            tips: Array<{
                type: "good" | "improve";
                tip: string;
                explanation: string;
            }>;
        };
    };
}

export default function Resume() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { kv, fs } = usePuterStore();
    const [resumeData, setResumeData] = useState<ResumeData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [resumeImageUrl, setResumeImageUrl] = useState<string>('');

    useEffect(() => {
        if (!id) {
            setError("No resume ID provided");
            setLoading(false);
            return;
        }

        loadResumeData();
    }, [id]);

    const loadResumeData = async () => {
        try {
            setLoading(true);

            // Get resume data from KV storage
            const data = await kv.get(`resume:${id}`);

            if (!data) {
                setError("Resume analysis not found. Please try analyzing your resume again.");
                setLoading(false);
                return;
            }

            const parsedData: ResumeData = JSON.parse(data);
            setResumeData(parsedData);

        // Load resume image if available
        if (parsedData.imagePath) {
            try {
                console.log('Attempting to load image from path:', parsedData.imagePath);
                console.log('Image path type:', typeof parsedData.imagePath);

                // Use Zustand store instead of direct window access
                const imageBlob = await fs.read(parsedData.imagePath);
                if (imageBlob) {
                    const imageUrl = URL.createObjectURL(imageBlob);
                    setResumeImageUrl(imageUrl);
                    console.log('Successfully loaded image');
                }
            } catch (imageError) {
                console.error('Could not load resume image:', imageError);
                console.error('Image path that failed:', parsedData.imagePath);
            }
        }

        } catch (err) {
            console.error('Error loading resume data:', err);
            setError("Failed to load resume analysis. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600'; 
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

      const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-50 via-emerald-20 to-teal-0 border-green-100';
    if (score >= 60) return 'bg-orange-50 via-amber-20 to-yellow-0 border-orange-100';
    return 'bg-red-50 via-rose-20 to-pink-0 border-red-100';
  };

    if (loading) {
        return (
            <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
                <div className="main-section py-16">
                    <div className="flex items-center justify-center">
                        <div className="text-center">
                            <div className="relative mb-8">
                                <img src="/images/resume-scan-2.gif" className="w-48 mx-auto animate-pulse" />
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full animate-ping"></div>
                            </div>
                            <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                                🔍 Analyzing Your Resume...
                            </h2>
                            <p className="text-lg text-gray-600 mb-6">
                                Our AI is working its magic to provide you with personalized insights! ✨
                            </p>
                            <div className="flex justify-center space-x-2">
                                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
                                <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    if (error || !resumeData) {
        return (
            <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
                <div className="main-section py-16">
                    <div className="max-w-4xl mx-auto text-center">
                        <div className="bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl p-12 shadow-xl">
                            <div className="text-6xl mb-6 animate-bounce">😔</div>
                            <h2 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-600">
                                Oops! Something went wrong
                            </h2>
                            <p className="text-lg text-gray-700 mb-8 max-w-md mx-auto">
                                {error}
                            </p>
                            <div className="bg-white/80 rounded-xl p-6 mb-8">
                                <h3 className="font-bold text-gray-800 mb-3">💡 Need help?</h3>
                                <ul className="text-sm text-gray-600 space-y-2 text-left max-w-sm mx-auto">
                                    <li className="flex items-center gap-2">
                                        <span className="text-blue-500">📄</span>
                                        Make sure your resume is in PDF format
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="text-green-500">📏</span>
                                        Keep file size under 10MB
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="text-purple-500">🔄</span>
                                        Try uploading again in a few moments
                                    </li>
                                </ul>
                            </div>
                            <button
                                onClick={() => navigate('/upload')}
                                className="group relative px-8 py-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold text-lg rounded-full shadow-2xl hover:shadow-red-500/25 transform hover:scale-105 transition-all duration-300"
                            >
                                <span className="flex items-center gap-3">
                                    <span className="group-hover:animate-spin">🔄</span>
                                    <span>Try Again</span>
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
            <div className="max-w-6xl mx-auto mb-8">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 text-left"
                    >
                        ← Back to Home
                    </button>
            </div>
            <div className="main-section py-16">
                {/* Header */}
                <div className="max-w-6xl mx-auto mb-8">
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-blue-600">
                            🎉 Your Resume Analysis is Ready!
                        </h1>
                        <p className="text-xl text-gray-600 mb-6">
                            Discover powerful insights to supercharge your job application success! 🚀
                        </p>
                    </div>

                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-8 border-2 border-blue-100">
                        <div className="flex flex-wrap gap-6 text-sm items-center justify-center">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">🏢</span>
                                <span><strong>Company:</strong> {resumeData?.companyName || 'Not specified'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">🎯</span>
                                <span><strong>Position:</strong> {resumeData?.jobTitle || 'Not specified'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">⭐</span>
                                <span><strong>Overall Score:</strong>
                                    <span className={`ml-2 px-3 py-1 rounded-full text-sm font-bold ${
                                        (resumeData.feedback?.overallScore || 0) >= 80 ? 'bg-green-100 text-green-800' :
                                        (resumeData.feedback?.overallScore || 0) >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {resumeData.feedback?.overallScore || 0}%
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Resume Image */}
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Resume Preview</h2>
                        {resumeImageUrl ? (
                            <img
                                src={resumeImageUrl}
                                alt="Resume preview"
                                className="w-full h-auto border rounded-lg"
                            />
                        ) : (
                            <div className="w-full h-96 bg-gray-100 border rounded-lg flex items-center justify-center">
                                <p className="text-gray-500">Resume preview not available</p>
                            </div>
                        )}
                    </div>

                    {/* AI Feedback */}
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">AI Analysis Results</h2>

                        {/* Overall Score */}
                        <div className={`p-4 rounded-lg border-2 mb-6 ${getScoreBgColor(resumeData.feedback?.overallScore || 0)}`}>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-lg font-semibold">Overall Score</h3>
                                <span className={`text-2xl font-bold ${getScoreColor(resumeData.feedback?.overallScore || 0)}`}>
                                    {resumeData.feedback?.overallScore || 0}%
                                </span>
                            </div>
                            <p className="text-sm text-gray-600">
                                {(resumeData.feedback?.overallScore || 0) >= 80
                                    ? "Excellent! Your resume is well-optimized for ATS systems."
                                    : (resumeData.feedback?.overallScore || 0) >= 60
                                    ? "Good foundation. Some improvements will help."
                                    : "Needs significant improvement for better ATS compatibility."
                                }
                            </p>
                        </div>

                        {/* Feedback Accordion */}
                        <FeedbackAccordion feedback={resumeData.feedback} />

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 mt-8">
                            <button
                                onClick={() => navigate('/upload')}
                                className="group relative px-8 py-4 primary-gradient hover:primary-gradient-hover text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                            >
                                <span className="flex items-center gap-3">
                                    <span className="group-hover:animate-bounce">📊</span>
                                    <span>Analyze Another Resume</span>
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </span>
                            </button>
                            <button
                                onClick={() => window.print()}
                                className="group relative px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-bold rounded-full shadow-xl hover:shadow-gray-500/25 transform hover:scale-105 transition-all duration-300"
                            >
                                <span className="flex items-center gap-3">
                                    <span className="group-hover:animate-spin">🖨️</span>
                                    <span>Print Results</span>
                                    <span className="group-hover:rotate-12 transition-transform">📄</span>
                                </span>
                            </button>
                        </div>

                        {/* Motivational Footer */}
                        <div className="mt-12 text-center">
                            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-8 border-2 border-yellow-100">
                                <h3 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                                    🚀 Ready to Take Action?
                                </h3>
                                <p className="text-lg text-gray-700 mb-6 max-w-2xl mx-auto">
                                    Great insights deserve great action! Use these recommendations to transform your resume
                                    and land that interview you've been dreaming about.
                                </p>
                                <div className="flex flex-wrap justify-center gap-4 text-sm">
                                    <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full">
                                        <span className="text-green-600">✅</span>
                                        <span className="font-medium">Personalized feedback</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full">
                                        <span className="text-blue-600">🎯</span>
                                        <span className="font-medium">Actionable steps</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full">
                                        <span className="text-purple-600">🏆</span>
                                        <span className="font-medium">Career advancement</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
