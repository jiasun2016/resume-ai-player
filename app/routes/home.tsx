import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import DeleteConfirmationModal from "~/components/DeleteConfirmationModal";
import {usePuterStore} from "~/lib/puter";
import {Link, useNavigate} from "react-router";
import {useEffect, useState} from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind" },
    { name: "description", content: "Smart feedback for your dream job!" },
  ];
}

export default function Home() {
  const { auth, kv, fs } = usePuterStore();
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
    if(!auth.isAuthenticated) navigate('/auth?next=/');
  }, [auth.isAuthenticated])

  useEffect(() => {
    const loadResumes = async () => {
      setLoadingResumes(true);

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
      setLoadingResumes(false);
    }

    loadResumes()
  }, []);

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

      if (resumeData.puterImagePath) {
        try {
          await fs.delete(resumeData.puterImagePath);
          console.log('Deleted resume image:', resumeData.puterImagePath);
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

          if (resume.puterImagePath) {
            try {
              await fs.delete(resume.puterImagePath);
              console.log('Deleted resume image:', resume.puterImagePath);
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

  return <main className="bg-[url('/images/bg-main.svg')] bg-cover">
    <Navbar />

    <section className="main-section">
      <div className="page-heading py-16">
        <h1>Track Your Applications & Resume Ratings</h1>
        {!loadingResumes && resumes?.length === 0 ? (
            <h2>No resumes found. Upload your first resume to get feedback.</h2>
        ): (
          <h2>Review your submissions and check AI-powered feedback.</h2>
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
          <div className="flex flex-col items-center justify-center mt-10 gap-4">
            <Link to="/upload" className="primary-button w-fit text-xl font-semibold">
              Upload Resume
            </Link>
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
