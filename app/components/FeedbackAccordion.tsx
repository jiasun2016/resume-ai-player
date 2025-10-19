import React, { useState } from 'react';
import type { Feedback } from "../../types";
import FixSuggestionsModal from './FixSuggestionsModal';
import { categories, getCategoryGradientBg, getFixSuggestions, getScoreBgColor, getScoreColor, getTipBgColor, getTipColor, getTipIcon } from '~/modules/FeedbackAccordion';

interface FeedbackAccordionProps {
  feedback: Feedback;
  className?: string;
}

const FeedbackAccordion: React.FC<FeedbackAccordionProps> = ({ feedback, className = '' }) => {
  const [expandedPanels, setExpandedPanels] = useState<Set<string>>(new Set());
  const [showFixModal, setShowFixModal] = useState(false);
  const [currentFixTip, setCurrentFixTip] = useState<{ tip: string; explanation?: string } | null>(null);

  const togglePanel = (panelKey: string) => {
    const newExpanded = new Set(expandedPanels);
    if (newExpanded.has(panelKey)) {
      newExpanded.delete(panelKey);
    } else {
      newExpanded.add(panelKey);
    }
    setExpandedPanels(newExpanded);
  };

const handleShowFix = (tip: { tip: string; explanation?: string }) => {
    setCurrentFixTip(tip);
    setShowFixModal(true);
  };

  return (
    <div className={`feedback-accordion ${className}`} style={{ background: 'rgba(255, 255, 255, 0.95)' }}>
      <div className="space-y-3">
        {categories(feedback).map((category) => {
          const isExpanded = expandedPanels.has(category.key);
          const scoreColor = getScoreColor(category.score);

          return (
            <div key={category.key} className={`${getCategoryGradientBg(category.score)} border rounded-lg overflow-hidden`}>
              {/* Accordion Header */}
              <button
                onClick={() => togglePanel(category.key)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all duration-300 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" style={{ color: scoreColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={category.icon} />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-gray-800">{category.label}</h3>
                    <p className="text-sm text-gray-500">{category.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full text-sm font-bold ${getScoreBgColor(category.score)}`}
                       style={{ color: scoreColor, borderColor: scoreColor }}>
                    {category.score}%
                  </div>
                  <svg
                    className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Accordion Content */}
              {isExpanded && (
                <div className="px-6 pb-6 border-t border-gray-100">
                  {category.tips && category.tips.length > 0 ? (
                    <div className="space-y-3 mt-4">
                      {category.tips.map((tip, index) => (
                        <div key={index} className={`p-3 rounded-lg border ${getTipBgColor(tip.type)}`}>
                          <div className="flex items-start gap-3">
                            <span
                              className="text-sm font-bold mt-0.5"
                              style={{ color: getTipColor(tip.type) }}
                            >
                              {getTipIcon(tip.type)}
                            </span>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-800 mb-1">
                                {tip.tip}
                              </p>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                {tip.explanation}
                              </p>
                              {tip.type === 'improve' && (
                                <button
                                  onClick={() => handleShowFix(tip)}
                                  className="mt-2 text-xs px-3 py-1 rounded-md transition-colors hover:opacity-90"
                                  style={{
                                    backgroundColor: 'var(--color-resume-blue)',
                                    color: 'dark'
                                  }}
                                >
                                  Show how to improve →
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <p className="text-sm text-gray-500">No specific feedback available for this category</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Fix Suggestions Modal */}
      <FixSuggestionsModal
        isOpen={showFixModal}
        onClose={() => setShowFixModal(false)}
        tip={currentFixTip}
        getFixSuggestions={getFixSuggestions}
      />
    </div>
  );
};

export default FeedbackAccordion;
