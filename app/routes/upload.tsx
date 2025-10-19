import { useState } from "react";
import { Form, useNavigate } from "react-router";
import Navbar from "~/components/navbar";
import FileUploader from "~/components/FileUploader";
import { usePuterStore } from "~/lib/puter";
import { convertPdfToImage } from "~/lib/pdf2img";
import { generateUUID } from "~/lib/utils";
import { prepareInstructions } from "constance";

// Add Resume interface for TypeScript
interface Resume {
    id: string;
    resumePath: string;
    imagePath: string;
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    feedback: any;
}

export default function Upload() {
  const { auth, isLoading, fs, ai, kv } = usePuterStore();
    const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState('');
      const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File  }) => {
        setIsProcessing(true);

        setStatusText('Uploading the file...');
        const uploadedFile = await fs.upload([file]);
        console.log('Upload result:', uploadedFile);
        if(!uploadedFile) return setStatusText('Error: Failed to upload file');

        // Debug: Log all properties of uploadedFile to understand its structure
        console.log('UploadedFile properties:', {
            name: uploadedFile.name,
            path: uploadedFile.path,
            id: uploadedFile.id,
            uid: uploadedFile.uid,
            is_dir: uploadedFile.is_dir,
            size: uploadedFile.size
        });
        console.log('UploadedFile full details:', JSON.stringify(uploadedFile, null, 2));
        setStatusText('Converting to image...');
        const imageFile = await convertPdfToImage(file);
        if(!imageFile?.file || !imageFile.imageUrl) {
            const errorMessage = imageFile?.error || 'Failed to convert PDF to image';
            console.error('PDF conversion error:', errorMessage);
            return setStatusText(`Error: ${errorMessage}`);
        }

        setStatusText('Uploading the image...');
        const uploadedImage = await fs.upload([imageFile.file]);
        if(!uploadedImage) return setStatusText('Error: Failed to upload image');

        setStatusText('Preparing data...');
        const uuid = generateUUID();
        const data = {
            id: uuid,
            resumePath: uploadedFile.path,
            imagePath: uploadedImage.path, // Use Puter file path, not blob URL
            companyName, jobTitle, jobDescription,
            feedback: '',
        }


        await kv.set(`resume:${uuid}`, JSON.stringify(data));

        setStatusText('Analyzing...');

        console.log('About to call feedback with path:', uploadedFile.path);
        console.log('Uploaded file object:', uploadedFile);

        let feedback;
        try {
            feedback = await ai.feedback(
                uploadedFile.path,
                prepareInstructions({ jobTitle, jobDescription })
            )
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'AI analysis failed';
            console.error('Feedback API error:', error);
            setIsProcessing(true);
            return setStatusText(`Analyzing failed due to Error:  ${errorMessage}`);
        }
        console.log('Feedback result:', feedback);
        if (!feedback) {
            console.error('Feedback returned undefined/null');
            return setStatusText('Error: Failed to analyze resume');
        }
        // Handle feedback content format consistently with ai-resume-analyzer
        const feedbackText = typeof feedback.message.content === 'string'
            ? feedback.message.content
            : feedback.message.content[0].text;

        data.feedback = JSON.parse(feedbackText);
        await kv.set(`resume:${uuid}`, JSON.stringify(data));
        setStatusText('Analysis complete, redirecting...');
        navigate(`/resume/${uuid}`);
    }
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!file) {
      console.error('No file selected');
      return;
    }
    const formData = new FormData(e.currentTarget);
    formData.append('resume', file);
    // Extract individual form fields
    const companyName = formData.get('companyName') as string;
    const jobTitle = formData.get('jobTitle') as string;
    const jobDescription = formData.get('jobDescription') as string;
    const resumeFile = formData.get('resume') as File;

    // Console log all form data
    console.log('=== Form Submission Data ===');
    console.log('Company Name:', companyName);
    console.log('Job Title:', jobTitle);
    console.log('Job Description:', jobDescription);
    console.log('Resume File:', resumeFile ? {
      name: resumeFile.name,
      size: resumeFile.size,
      type: resumeFile.type
    } : 'No file selected');
    console.log('===========================');
    handleAnalyze({ companyName, jobTitle, jobDescription, file });
    // You can add your actual form submission logic here
    // For now, just log the data as requested
  };

  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      <Navbar />
      <div className="main-section">
        <div className="page-heading py-16">
          <h1>Smart feedback for your dream job</h1>
        </div>
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="flex flex-col items-start gap-8 w-full">
          {/* Job Information Section */}
          <div className="flex flex-col gap-8 w-full">
            {isProcessing ? (
              <>
                <h2>{statusText}</h2>
                {statusText.includes('Error:') ? null : (
                  <img src="/images/resume-scan.gif" className="w-full" />
                )}
              </>
            ) : (
              <h2>Drop your resume for an ATS score and improvement tips</h2>
            )}
            {!isProcessing && (
              <div id="upload-form" className="flex flex-col gap-4 mt-8 w-full">

                <div className="form-div">
                  <label htmlFor="companyName" className="text-dark-200">
                    Company Name
                  </label>
                  <input
                    type="text"
                    id="companyName"
                    name="companyName"
                    required
                    className="w-full p-4 inset-shadow rounded-2xl focus:outline-none bg-white"
                    placeholder="Enter company name"
                  />
                </div>

                <div className="form-div">
                  <label htmlFor="jobTitle" className="text-dark-200">
                    Job Title
                  </label>
                  <input
                    type="text"
                    id="jobTitle"
                    name="jobTitle"
                    required
                    className="w-full p-4 inset-shadow rounded-2xl focus:outline-none bg-white"
                    placeholder="Enter job title"
                  />
                </div>

                <div className="form-div">
                  <label htmlFor="jobDescription" className="text-dark-200">
                    Job Description
                  </label>
                  <textarea
                    id="jobDescription"
                    name="jobDescription"
                    rows={4}
                    required
                    className="w-full p-4 inset-shadow rounded-2xl focus:outline-none bg-white"
                    placeholder="Paste the job description here"
                  />
                </div>

                <div className="form-div">
                  <label htmlFor="uploader">Upload Resume</label>
                  <FileUploader onFileChange={setFile} disabled={isProcessing} />
                </div>

              </div>
            )}

          </div>

          <button
            type="submit"
            disabled={!file || isProcessing}
            className={`primary-button ${(!file || isProcessing) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Analyze Resume
          </button>
        </form>
      </div>
    </main>
  );
}
