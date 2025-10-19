import type { Route } from "./+types/home";
import Navbar from "~/components/navbar";
import ResumeCard from "~/components/resumeCard";
import DeleteConfirmationModal from "~/components/DeleteConfirmationModal";
import {usePuterStore} from "~/lib/puter";
import {Link, useNavigate} from "react-router";
import {useEffect, useState} from "react";

// Resume interface definition
interface Resume {
    id: string;
    resumePath: string;
    imagePath: string;
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    feedback: any;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind" },
    { name: "description", content: "Smart feedback for your dream job!" },
  ];
}

export default function Home() {
  const { auth, kv, fs, isLoading } = usePuterStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: 'single' | 'all';
    resumeId?: string;
    resumeTitle?: string;
  }>({
    isOpen: false,
    type: 'single'
  });
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  useEffect(() => {
    if(!auth.isAuthenticated) {
      // Check if user is actually signed out (not just loading)
      if (!isLoading) {
        navigate('/auth?next=/');
      }
    }
  }, [auth.isAuthenticated, isLoading, navigate])

  useEffect(() => {
    const loadResumes = async () => {
      // Only load resumes if user is authenticated
      if (!auth.isAuthenticated) {
        console.log('User not authenticated, skipping resume load');
        setResumes([]);
        setLoadingResumes(false);
        return;
      }

      setLoadingResumes(true);

      try {
        const resumes = (await kv.list('resume:*', true)) as KVItem[];

        const parsedResumes = resumes?.map((resume) => {
            try {
                // Skip empty or invalid entries
                if (!resume.value || resume.value.trim() === '') {
                    console.warn('Skipping empty resume entry:', resume.key);
                    return null;
                }
                return JSON.parse(resume.value) as Resume;
            } catch (parseError) {
                console.warn('Failed to parse resume data for key:', resume.key, parseError);
                return null;
            }
        }).filter((resume): resume is Resume => resume !== null) || [];

        setResumes(parsedResumes);
      } catch (error) {
        console.error('Error loading resumes:', error);
        setResumes([]);
      }

      setLoadingResumes(false);
    }

    loadResumes()
  }, [auth.isAuthenticated, kv]);

  const handleDeleteResume = (id: string) => {
    const resumeData = resumes.find(r => r.id === id);
    if (!resumeData) {
      console.error('Resume not found for deletion');
      return;
    }

    setDeleteModal({
      isOpen: true,
      type: 'single',
      resumeId: id,
      resumeTitle: `${resumeData.companyName} - ${resumeData.jobTitle}`
    });
  };

  const handleConfirmDelete = async () => {
    if (deleteModal.type === 'single' && deleteModal.resumeId) {
      await performSingleDelete(deleteModal.resumeId);
    } else if (deleteModal.type === 'all') {
      await performBulkDelete();
    }
    setDeleteModal({ isOpen: false, type: 'single' });
  };
  const performSingleDelete = async (id: string) => {
    try {
      setDeletingId(id);

      // Get resume data for file paths
      const resumeData = resumes.find(r => r.id === id);
      if (!resumeData) {
        throw new Error('Resume not found for deletion');
      }

      // Delete files using Puter store (client-side)
      if (resumeData.resumePath) {
        try {
          await fs.delete(resumeData.resumePath);
          console.log('Deleted resume file:', resumeData.resumePath);
        } catch (fileError) {
          console.warn('Failed to delete resume file:', fileError);
        }
      }

      if (resumeData.imagePath) {
        try {
          await fs.delete(resumeData.imagePath);
          console.log('Deleted resume image:', resumeData.imagePath);
        } catch (imageError) {
          console.warn('Failed to delete resume image:', imageError);
        }
      }

      // Delete metadata from KV storage
      try {
        // Try the delete method first
        if (typeof kv.delete === 'function') {
          await kv.delete(`resume:${id}`);
          console.log('Deleted resume metadata from KV storage');
        } else {
          // Fallback: set to empty string to clear the data
          await kv.set(`resume:${id}`, '');
          console.log('Cleared resume metadata from KV storage (delete not available)');
        }
      } catch (kvError) {
        console.warn('KV operation failed, trying alternative:', kvError);
        // Final fallback: set to empty string
        try {
          await kv.set(`resume:${id}`, '');
          console.log('Cleared resume metadata from KV storage as final fallback');
        } catch (setError) {
          console.warn('All KV operations failed:', setError);
        }
      }

      // Remove from local state
      setResumes(prev => prev.filter(resume => resume.id !== id));

      // Show success state
      setDeleteSuccess(true);

      console.log(`Successfully deleted resume: ${id}`);

    } catch (error) {
      console.error('Error during resume deletion:', error);
      alert(`Failed to delete resume: ${error instanceof Error ? error.message : 'Please try again.'}`);
    } finally {
      setDeletingId(null);
    }
  };

  const performBulkDelete = async () => {
    try {
      setDeletingId('all');

      // Delete all resumes using direct client-side approach (same as single delete)
      const deletePromises = resumes.map(async (resume) => {
        try {
          // Delete files using Puter store (same logic as single delete)
          if (resume.resumePath) {
            try {
              await fs.delete(resume.resumePath);
              console.log('Deleted resume file:', resume.resumePath);
            } catch (fileError) {
              console.warn('Failed to delete resume file:', fileError);
            }
          }

          if (resume.imagePath) {
            try {
              await fs.delete(resume.imagePath);
              console.log('Deleted resume image:', resume.imagePath);
            } catch (imageError) {
              console.warn('Failed to delete resume image:', imageError);
            }
          }

          // Delete metadata from KV storage
          try {
            if (typeof kv.delete === 'function') {
              await kv.delete(`resume:${resume.id}`);
            } else {
              await kv.set(`resume:${resume.id}`, '');
            }
            console.log('Deleted resume metadata from KV storage');
          } catch (kvError) {
            console.warn('Failed to delete from KV storage:', kvError);
            try {
              await kv.set(`resume:${resume.id}`, '');
              console.log('Cleared resume metadata from KV storage as fallback');
            } catch (setError) {
              console.warn('Failed to clear KV storage as fallback:', setError);
            }
          }

          console.log(`Successfully deleted resume: ${resume.id}`);
          return { success: true, id: resume.id };

        } catch (error) {
          console.error(`Error deleting resume ${resume.id}:`, error);
          return { success: false, id: resume.id, error };
        }
      });

      const results = await Promise.all(deletePromises);
      const failedDeletions = results.filter(r => !r.success);

      if (failedDeletions.length > 0) {
        console.warn(`${failedDeletions.length} deletions failed`);
        // Still clear local state but show partial success
        setDeleteSuccess(true);
      } else {
        // Show full success
        setDeleteSuccess(true);
      }

      // Clear local state
      setResumes([]);

    } catch (error) {
      console.error('Error during bulk resume deletion:', error);
      alert('Failed to delete all resumes. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen relative">
    <Navbar />

    <section className="main-section">
      <div className="page-heading py-16">
        <h1 className="text-5xl font-bold mb-6 animate-pulse">
          🚀 Transform Your Career Journey
        </h1>
        {!loadingResumes && resumes?.length === 0 ? (
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                Ready to Land Your Dream Job? ✨
              </h2>
              <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                Get AI-powered insights that will skyrocket your resume to the top of the pile!
                Our advanced analysis helps you stand out from the competition.
              </p>
            </div>
        ): (
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Your Path to Success Starts Here! 🌟
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Track your progress, get personalized feedback, and watch your career soar!
            </p>
          </div>
        )}
      </div>
      {loadingResumes && (
          <div className="flex flex-col items-center justify-center">
            <img src="/images/resume-scan-2.gif" className="w-[200px]" />
          </div>
      )}

      {!loadingResumes && resumes.length > 0 && (
        <>
          <div className="resumes-section">
            {resumes.map((resume) => (
                <ResumeCard
                  key={resume.id}
                  resume={resume}
                  onDelete={handleDeleteResume}
                  isDeleting={deletingId === resume.id}
                />
            ))}
          </div>

          {/* Delete All Button - Moved to bottom */}
          <div className="flex justify-center mt-8">
            <button
              onClick={() => {
                setDeleteModal({
                  isOpen: true,
                  type: 'all'
                });
              }}
              className="px-6 py-3 bg-gray-600 hover:bg-gray-800 text-white rounded-lg transition-colors flex items-center gap-2 font-medium"
              disabled={deletingId !== null}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete All Resumes ({resumes.length})
            </button>
          </div>
        </>
      )}
    {!loadingResumes && resumes?.length === 0 && (
          <div className="flex flex-col items-center justify-center mt-10 gap-6">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4 animate-bounce">🎯</div>
              <p className="text-xl text-gray-700 font-medium">
                Your journey to career success begins now!
              </p>
            </div>

            <Link
                to="/upload"
                className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-lg rounded-full shadow-2xl hover:shadow-purple-500/25 transform hover:scale-105 transition-all duration-300 animate-pulse hover:animate-none inline-block text-center">
              <span className="flex items-center gap-3 justify-center">
                <span className="group-hover:animate-spin">🚀</span>
                <span>Start Your Success Story</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </span>
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 max-w-4xl mx-auto">
              <div className="text-center p-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="text-3xl mb-3">🎨</div>
                <h3 className="font-bold text-gray-800 mb-2">AI-Powered Analysis</h3>
                <p className="text-sm text-gray-600">Get intelligent feedback that identifies your resume's strengths and improvement areas</p>
              </div>
              <div className="text-center p-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="text-3xl mb-3">⚡</div>
                <h3 className="font-bold text-gray-800 mb-2">Instant Results</h3>
                <p className="text-sm text-gray-600">Receive comprehensive feedback in seconds, not hours</p>
              </div>
              <div className="text-center p-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="text-3xl mb-3">🏆</div>
                <h3 className="font-bold text-gray-800 mb-2">Career Growth</h3>
                <p className="text-sm text-gray-600">Transform your resume into a powerful career advancement tool</p>
              </div>
            </div>
          </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen || deleteSuccess}
        onClose={() => {
          setDeleteModal({ isOpen: false, type: 'single' });
          setDeleteSuccess(false);
        }}
        onConfirm={handleConfirmDelete}
        title={deleteSuccess ? 'Success!' : (deleteModal.type === 'all' ? 'Delete All Resumes' : 'Delete Resume')}
        message={
          deleteSuccess
            ? 'Resume deleted successfully!'
            : deleteModal.type === 'all'
            ? `Are you sure you want to delete all ${resumes.length} resume analyses? This action cannot be undone.`
            : `Are you sure you want to delete the resume "${deleteModal.resumeTitle}"? This action cannot be undone.`
        }
        isDeleting={deletingId !== null}
        showSuccess={deleteSuccess}
      />
    </section>
  </main>
}
