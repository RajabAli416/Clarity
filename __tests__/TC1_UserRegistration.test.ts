import { DatabaseService } from '../services/databaseService';
import { setDoc, doc, Timestamp } from 'firebase/firestore';

// Mock the firebase/firestore module which is used by DatabaseService
jest.mock('firebase/firestore');

describe('TC1: User Registration (Database Service)', () => {
    const mockUserData = {
        id: 'test-user-id',
        email: 'test@example.com',
        displayName: 'Test User',
        preferences: {
            notifications: true,
            difficulty: 'medium'
        }
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should create a new user document in Firestore', async () => {
        // Arrange
        const mockSetDoc = setDoc as jest.Mock;
        mockSetDoc.mockResolvedValueOnce(undefined);

        // Act
        await DatabaseService.createUser(mockUserData);

        // Assert
        expect(doc).toHaveBeenCalledWith(expect.anything(), 'users', mockUserData.id);
        expect(setDoc).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
                ...mockUserData,
                createdAt: expect.any(Object), // Timestamp.now() result
                lastLogin: expect.any(Object)
            })
        );
    });

    it('should throw an error if user ID is missing', async () => {
        const invalidUserData = { ...mockUserData, id: undefined };

        // Act & Assert
        await expect(DatabaseService.createUser(invalidUserData as any))
            .rejects
            .toThrow('User ID is required');
    });
});
