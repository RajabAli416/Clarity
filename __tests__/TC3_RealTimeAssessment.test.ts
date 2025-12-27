import { aiService } from '../services/aiService';

// Mock global fetch
global.fetch = jest.fn();

describe('TC3: Real-time Assessment', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should assess user response using AI service', async () => {
        // Arrange
        const mockAssessment = {
            assessment: { accuracy: 0.9 },
            feedback: 'Great job!',
            score: 90
        };

        (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                success: true,
                ...mockAssessment
            })
        });

        const userResponse = { answer: 'My helpful thought' };
        const originalContent = { negativeThought: 'Bad thought' };

        // Act
        const result = await aiService.assessGameResponse('thought-reframer', userResponse, originalContent);

        // Assert
        expect(result.success).toBe(true);
        expect(result.score).toBe(90);
        expect(result.feedback).toBe('Great job!');
        expect(global.fetch).toHaveBeenCalledWith(
            expect.stringContaining('/assess-game-response'),
            expect.objectContaining({
                method: 'POST',
                body: expect.stringContaining('My helpful thought')
            })
        );
    });

    it('should provide fallback assessment when AI service fails', async () => {
        // Arrange
        (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Service unavailable'));

        // Act
        const result = await aiService.assessGameResponse('thought-reframer', {}, {});

        // Assert
        expect(result.success).toBe(true);
        expect(result.score).toBeDefined();
        expect(result.feedback).toBeDefined();
    });
});
