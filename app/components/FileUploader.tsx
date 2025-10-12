import { useState } from "react";
import { formatSize } from "~/lib/utils";

interface FileUploaderProps {
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

export default function FileUploader({ onFileChange, disabled = false }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const maxFileSize = 20 * 1024 * 1024; // 20MB in bytes
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      setFile(selectedFile);
      onFileChange(selectedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      onFileChange(selectedFile);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    onFileChange(null);
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      <div
        className={`uplader-drag-area ${dragActive && !file
            ? "border-blue-400 bg-blue-50"
            : "border-gray-300 hover:border-gray-400"
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        onDragEnter={!file ? handleDrag : undefined}
        onDragLeave={!file ? handleDrag : undefined}
        onDragOver={!file ? handleDrag : undefined}
        onDrop={!file ? handleDrop : undefined}
      >
        <input
          type="file"
          name="resume"
          required
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          disabled={disabled || !!file}
          className={`absolute inset-0 w-full h-full opacity-0 cursor-pointer ${file ? 'pointer-events-none' : ''}`}
        />
        <div className="space-y-2">
          <div className="text-gray-600">
            {file ? (
                <div className="flex items-center gap-2">
                    <p className="text-sm text-green-600 font-medium">
                        Selected: {file.name}
                    </p>
                    <p className="text-sm text-gray-500">
                     {formatSize(file.size)}
                    </p>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="text-sm text-red-500 hover:text-red-700 underline ml-2"
                      disabled={disabled}
                    >
                      Remove
                    </button>
              </div>
            ) : (
              <>
                <p className="text-sm">
                  Drag and drop your resume here, or click to select
                </p>
                <p className="text-xs text-gray-500">
                  Supports PDF, DOC, DOCX files
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
