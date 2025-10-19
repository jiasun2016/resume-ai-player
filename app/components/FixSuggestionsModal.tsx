import React from 'react';

interface FixSuggestion {
  title: string;
  steps: string[];
  example?: string;
}

interface FixSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tip: { tip: string; explanation?: string } | null;
  getFixSuggestions: (tip: string) => FixSuggestion;
}

const FixSuggestionsModal: React.FC<FixSuggestionsModalProps> = ({
  isOpen,
  onClose,
  tip,
  getFixSuggestions
}) => {
  if (!isOpen || !tip) return null;

  const suggestion = getFixSuggestions(tip.tip);

  return (
    <div className="fixed inset-0 bg-[url('/images/bg-main.svg')] bg-cover flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              How to Fix: {suggestion.title}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h4 className="font-medium text-gray-800 mb-2">Issue:</h4>
            <p className="text-gray-600 text-sm">{tip.tip}</p>
            {tip.explanation && (
              <p className="text-gray-500 text-xs mt-1">{tip.explanation}</p>
            )}
          </div>

          <div className="mb-6">
            <h4 className="font-medium text-gray-800 mb-3">Action Steps:</h4>
            <ol className="space-y-2">
              {suggestion.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <span className="bg-blue-100 text-blue-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5">
                    {index + 1}
                  </span>
                  <span className="text-gray-700">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {suggestion.example && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">Example:</h4>
              <p className="text-blue-700 text-sm">{suggestion.example}</p>
            </div>
          )}

          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FixSuggestionsModal;
