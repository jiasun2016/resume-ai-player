export async function action({ request }: { request: Request }) {
    try {
        const body = await request.json();
        const { messages, model = 'gpt-3.5-turbo', max_tokens = 1000, temperature = 0.7 } = body;

        console.log('Chat API called with model:', model, 'messages count:', messages?.length || 0);

        // Check if this is a feedback request (contains resume analysis prompt)
        const firstMessage = messages?.[0]?.content || '';
        console.log('First message content (first 200 chars):', firstMessage.substring(0, 200));
        const isFeedbackRequest = firstMessage.includes('RESUME CONTENT:') ||
                                 firstMessage.includes('You are an expert in ATS') ||
                                 firstMessage.includes('prepareInstructions') ||
                                 firstMessage.includes('overallScore') ||
                                 firstMessage.length > 1000; // Feedback requests are typically longer

        if (isFeedbackRequest) {
            // Return structured JSON response for resume feedback using prepareInstructions format
            const mockFeedbackResponse = {
                content: JSON.stringify({
                    overallScore: 78,
                    ATS: {
                        score: 85,
                        tips: [
                            {
                                type: "good",
                                tip: "Good keyword optimization",
                                explanation: "The resume includes relevant technical keywords that match the job description"
                            },
                            {
                                type: "improve",
                                tip: "Add more job-specific keywords",
                                explanation: "Include more keywords from the specific job description to improve ATS matching"
                            },
                            {
                                type: "improve",
                                tip: "Standardize section headings",
                                explanation: "Use conventional section headings like 'Professional Experience' instead of creative alternatives"
                            }
                        ]
                    },
                    toneAndStyle: {
                        score: 82,
                        tips: [
                            {
                                type: "good",
                                tip: "Professional tone maintained",
                                explanation: "The language used is professional and appropriate for the industry"
                            },
                            {
                                type: "good",
                                tip: "Consistent formatting",
                                explanation: "Good consistency in bullet points and formatting throughout"
                            },
                            {
                                type: "improve",
                                tip: "Vary sentence structure",
                                explanation: "Some bullet points start with similar words - vary the beginning of sentences"
                            }
                        ]
                    },
                    content: {
                        score: 75,
                        tips: [
                            {
                                type: "good",
                                tip: "Relevant experience highlighted",
                                explanation: "Work experience is relevant to the target position"
                            },
                            {
                                type: "improve",
                                tip: "Add quantifiable achievements",
                                explanation: "Include specific numbers, percentages, or metrics to strengthen impact"
                            },
                            {
                                type: "improve",
                                tip: "Expand on leadership experience",
                                explanation: "Provide more details about team management and leadership responsibilities"
                            }
                        ]
                    },
                    structure: {
                        score: 88,
                        tips: [
                            {
                                type: "good",
                                tip: "Logical flow",
                                explanation: "Information is presented in a logical, easy-to-follow order"
                            },
                            {
                                type: "good",
                                tip: "Clear section separation",
                                explanation: "Each section is clearly defined and easy to navigate"
                            },
                            {
                                type: "improve",
                                tip: "Add professional summary",
                                explanation: "Consider adding a 3-4 sentence professional summary at the top"
                            }
                        ]
                    },
                    skills: {
                        score: 80,
                        tips: [
                            {
                                type: "good",
                                tip: "Relevant technical skills",
                                explanation: "Skills section includes technologies relevant to the position"
                            },
                            {
                                type: "good",
                                tip: "Well-organized categories",
                                explanation: "Skills are grouped logically by category"
                            },
                            {
                                type: "improve",
                                tip: "Add soft skills",
                                explanation: "Include relevant soft skills like communication, leadership, problem-solving"
                            }
                        ]
                    }
                }),
                usage: {
                    total_tokens: 650,
                    prompt_tokens: 400,
                    completion_tokens: 250,
                },
            };

            console.log('Returning structured feedback response using prepareInstructions format');
            return Response.json(mockFeedbackResponse);
        }

        // For regular chat requests, return simple text response
        const mockResponse = {
            content: `This is a mock response from the free AI model (${model}). This is a general chat response for non-feedback requests.`,
            usage: {
                total_tokens: 150,
                prompt_tokens: 100,
                completion_tokens: 50,
            },
        };

        console.log('Returning regular chat response');
        return Response.json(mockResponse);

    } catch (error) {
        console.error('Chat API error:', error);
        return Response.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
