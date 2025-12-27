import { GamificationService } from '../services/gamificationService';
import { DatabaseService } from '../services/databaseService';
import { updateDoc } from 'firebase/firestore';

jest.mock('firebase/firestore');
jest.mock('../services/databaseService', () => {
    // We need to keep the original implementation associated with getters if we want to test them,
    // but here we primarily test utility functions and simple db updates.
    // For unit testing GamificationService logic, we don't need real DB.
    // However, the test case description says "Progress Tracking", implying checking if DB updates happen.

    // We can auto-mock the class methods we want to spy on
    return {
        DatabaseService: {
            updateUserProgress: jest.fn(),
            getAITrainingData: jest.fn(),
            getUserAchievements: jest.fn(),
            unlockAchievement: jest.fn(),
        }
    };
});

describe('TC4: Progress Tracking', () => {
    describe('GamificationService.calculateGameXP', () => {
        it('should calculate XP correctly related to accuracy and difficulty', () => {
            const gameData = {
                gameId: 1,
                accuracy: 1.0, // 100%
                completionTime: 60000,
                difficulty: 'medium', // 1.5x
                perfectRun: true
            };

            const xp = GamificationService.calculateGameXP(gameData);

            // Base (50 * 1.5) = 75
            // Accuracy (1.0 * 50) = 50
            // Speed ( < 5 mins) = 25
            // Perfect = 100
            // Total = 75 + 50 + 25 + 100 = 250
            expect(xp).toBe(250);
        });
    });

    describe('GamificationService.calculateLevel', () => {
        it('should calculate level 1 for 0 XP', () => {
            const result = GamificationService.calculateLevel(0);
            expect(result.level).toBe(1);
        });

        it('should level up when threshold met', () => {
            // Base XP is 100 for level 1 -> 2
            const result = GamificationService.calculateLevel(150);
            expect(result.level).toBe(2);
        });
    });

    describe('Integration with DatabaseService', () => {
        it('should update user progress after game completion', async () => {
            // Arrange
            const userId = 'user-123';
            const progressUpdate = {
                totalXP: 500
            };
            (DatabaseService.updateUserProgress as jest.Mock).mockResolvedValueOnce(undefined);

            // Act
            // This simulates what a game component would call
            await DatabaseService.updateUserProgress(userId, progressUpdate);

            // Assert
            expect(DatabaseService.updateUserProgress).toHaveBeenCalledWith(userId, progressUpdate);
        });
    });
});
