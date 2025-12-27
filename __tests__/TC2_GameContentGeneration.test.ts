import { aiService } from '../services/aiService';

// Mock global fetch
global.fetch = jest.fn();

describe('TC2: Game Content Generation', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should generate content using AI service when available', async () => {
        // Arrange
        const mockContent = [{ id: 1, text: 'Test content' }];
        (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                success: true,
                content: mockContent,
                metadata: { generated_at: '2023-01-01' }
            })
        });

        // Act
        const result = await aiService.generateGameContent('thought-sorter', 'user-123', 'medium');

        // Assert
        expect(result.success).toBe(true);
        expect(result.content).toEqual(mockContent);
        expect(global.fetch).toHaveBeenCalledWith(
            expect.stringContaining('/generate-game-content'),
            expect.objectContaining({
                method: 'POST',
                body: expect.stringContaining('thought-sorter')
            })
        );
    });

    it('should return fallback content when AI service fails', async () => {
        // Arrange
        (global.fetch as jest.Mock).mockRejectedValueOnce(new TypeError('Network request failed'));

        // Act
        const result = await aiService.generateGameContent('thought-sorter', 'user-123', 'medium');

        // Assert
        expect(result.success).toBe(true);
        expect(result.content).toBeDefined();
        expect(result.content.length).toBeGreaterThan(0);
        expect(result.metadata.fallback).toBe(true);
    });
});
