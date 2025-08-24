
import { updateUserProfile } from '@/app/actions/users';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { db } from '@/lib/firebase-admin';

// Mock dependencies
jest.mock('@/lib/get-authenticated-user');
jest.mock('@/lib/firebase-admin', () => ({
  db: {
    collection: jest.fn().mockReturnThis(),
    doc: jest.fn(() => ({
      set: jest.fn().mockResolvedValue(true),
    })),
  },
}));

// Mock other flows that might be called
jest.mock('@/ai/flows/infer-psychological-profile', () => ({
    inferPsychologicalProfileFlow: jest.fn(),
}));

describe('User Server Actions', () => {
  const mockUser = { uid: 'provider123', email: 'provider@test.com' };
  
  beforeEach(() => {
    // Reset mocks before each test
    (getAuthenticatedUser as jest.Mock).mockClear();
    (db.collection as jest.Mock).mockClear();
    (db.doc as jest.Mock)().set.mockClear();
  });

  describe('updateUserProfile for Service Provider Onboarding', () => {
    it('should update the user profile with a list of services and set the main service', async () => {
      // Arrange
      (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockUser);
      
      const formData = new FormData();
      // Simulate the ranked list of services from the onboarding component
      formData.append('services', 'Encanador'); // Main service
      formData.append('services', 'Eletricista');

      // Act
      const result = await updateUserProfile(formData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();

      // Check that the database `set` method was called with the correct data
      const userDocRef = db.collection('users').doc(mockUser.uid);
      expect(userDocRef.set).toHaveBeenCalledWith(
        {
          services: ['Encanador', 'Eletricista'],
          mainService: 'Encanador', // The first item in the list should be the main service
        },
        { merge: true }
      );
    });

    it('should not update if no services are provided', async () => {
       // Arrange
      (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockUser);
      
      const formData = new FormData();
      formData.append('name', 'Test Name'); // Add some other data to ensure it runs

      // Act
      const result = await updateUserProfile(formData);
      
      // Assert
      expect(result.success).toBe(true);
      const userDocRef = db.collection('users').doc(mockUser.uid);
      
      // Check that set was called, but not with service data
      expect(userDocRef.set).toHaveBeenCalledWith({ name: 'Test Name'}, { merge: true });
      // Ensure mainService was not set
      expect((userDocRef.set as jest.Mock).mock.calls[0][0].mainService).toBeUndefined();
    });
  });
});
