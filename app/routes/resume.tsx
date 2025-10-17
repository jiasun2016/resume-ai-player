import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import Navbar from "~/components/navbar";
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
        if (score >= 80) return 'bg-green-100 border-green-300';
        if (score >= 60) return 'bg-yellow-100 border-yellow-300';
        return 'bg-red-100 border-red-300';
    };

    if (loading) {
        return (
            <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
                <div className="main-section py-16">
                    <div className="flex items-center justify-center">
                        <div className="text-center">
                            <img src="/images/resume-scan.gif" className="w-32 mx-auto mb-4" />
                            <h2 className="text-xl font-semibold">Loading your resume analysis...</h2>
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
                        <div className="bg-red-50 border border-red-200 rounded-lg p-8">
                            <h2 className="text-2xl font-bold text-red-800 mb-4">Error</h2>
                            <p className="text-red-600 mb-6">{error}</p>
                            <button
                                onClick={() => navigate('/upload')}
                                className="primary-button"
                            >
                                Try Again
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

                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                            Resume Analysis Results
                        </h1>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <span><strong>Company:</strong> {resumeData?.companyName || 'Not specified'}</span>
                            <span><strong>Position:</strong> {resumeData?.jobTitle || 'Not specified'}</span>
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

                        {/* Detailed Scores */}
                        <div className="space-y-4">
                            {/* ATS Score */}
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">ATS Compatibility</h3>
                                    <span className={`text-lg font-bold ${getScoreColor(resumeData.feedback?.ATS?.score || 0)}`}>
                                        {resumeData.feedback?.ATS?.score || 0}%
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {resumeData.feedback.ATS?.tips?.length > 0 ? (
                                        resumeData.feedback.ATS.tips.map((tip, index) => (
                                            <div key={index} className={`p-2 rounded ${tip?.type === 'good' ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'}`}>
                                                <div className="flex items-start gap-2">
                                                    <span className={`text-sm font-medium ${tip?.type === 'good' ? 'text-green-700' : 'text-blue-700'}`}>
                                                        {tip?.type === 'good' ? '✓' : '→'} {tip?.tip || 'No tip available'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1">{tip?.explanation || 'No explanation available'}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">No ATS tips available</p>
                                    )}
                                </div>
                            </div>

                            {/* Content Score */}
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">Content Quality</h3>
                                    <span className={`text-lg font-bold ${getScoreColor(resumeData.feedback?.content?.score || 0)}`}>
                                        {resumeData.feedback?.content?.score || 0}%
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {resumeData.feedback.content?.tips?.length > 0 ? (
                                        resumeData.feedback.content.tips.map((tip, index) => (
                                            <div key={index} className={`p-2 rounded ${tip?.type === 'good' ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'}`}>
                                                <div className="flex items-start gap-2">
                                                    <span className={`text-sm font-medium ${tip?.type === 'good' ? 'text-green-700' : 'text-blue-700'}`}>
                                                        {tip?.type === 'good' ? '✓' : '→'} {tip?.tip || 'No tip available'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1">{tip?.explanation || 'No explanation available'}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">No content tips available</p>
                                    )}
                                </div>
                            </div>

                            {/* Structure Score */}
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">Structure</h3>
                                    <span className={`text-lg font-bold ${getScoreColor(resumeData.feedback?.structure?.score || 0)}`}>
                                        {resumeData.feedback?.structure?.score || 0}%
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {resumeData.feedback.structure?.tips?.length > 0 ? (
                                        resumeData.feedback.structure.tips.map((tip, index) => (
                                            <div key={index} className={`p-2 rounded ${tip?.type === 'good' ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'}`}>
                                                <div className="flex items-start gap-2">
                                                    <span className={`text-sm font-medium ${tip?.type === 'good' ? 'text-green-700' : 'text-blue-700'}`}>
                                                        {tip?.type === 'good' ? '✓' : '→'} {tip?.tip || 'No tip available'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1">{tip?.explanation || 'No explanation available'}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">No structure tips available</p>
                                    )}
                                </div>
                            </div>

                            {/* Skills Score */}
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">Skills Section</h3>
                                    <span className={`text-lg font-bold ${getScoreColor(resumeData.feedback?.skills?.score || 0)}`}>
                                        {resumeData.feedback?.skills?.score || 0}%
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {resumeData.feedback.skills?.tips?.length > 0 ? (
                                        resumeData.feedback.skills.tips.map((tip, index) => (
                                            <div key={index} className={`p-2 rounded ${tip?.type === 'good' ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'}`}>
                                                <div className="flex items-start gap-2">
                                                    <span className={`text-sm font-medium ${tip?.type === 'good' ? 'text-green-700' : 'text-blue-700'}`}>
                                                        {tip?.type === 'good' ? '✓' : '→'} {tip?.tip || 'No tip available'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1">{tip?.explanation || 'No explanation available'}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">No skills tips available</p>
                                    )}
                                </div>
                            </div>

                            {/* Tone and Style Score */}
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">Tone & Style</h3>
                                    <span className={`text-lg font-bold ${getScoreColor(resumeData.feedback?.toneAndStyle?.score || 0)}`}>
                                        {resumeData.feedback?.toneAndStyle?.score || 0}%
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {resumeData.feedback.toneAndStyle?.tips?.length > 0 ? (
                                        resumeData.feedback.toneAndStyle.tips.map((tip, index) => (
                                            <div key={index} className={`p-2 rounded ${tip?.type === 'good' ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'}`}>
                                                <div className="flex items-start gap-2">
                                                    <span className={`text-sm font-medium ${tip?.type === 'good' ? 'text-green-700' : 'text-blue-700'}`}>
                                                        {tip?.type === 'good' ? '✓' : '→'} {tip?.tip || 'No tip available'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1">{tip?.explanation || 'No explanation available'}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">No tone & style tips available</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={() => navigate('/upload')}
                                className="primary-button"
                            >
                                Analyze Another Resume
                            </button>
                            <button
                                onClick={() => window.print()}
                                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                            >
                                Print Results
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
