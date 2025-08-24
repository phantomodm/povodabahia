
import { sendPasswordReset } from '@/app/actions/auth';
import { auth } from '@/lib/firebase-admin';

// Mock the firebase-admin auth module
jest.mock('@/lib/firebase-admin', () => ({
  auth: {
    generatePasswordResetLink: jest.fn(),
  },
  db: {} // Mock db if needed by other parts of the module
}));

// Mock the logger to prevent errors during tests
jest.mock('@/app/actions/logging', () => ({
  logError: jest.fn(),
}));

describe('Auth Server Actions', () => {
  
  beforeEach(() => {
    // Reset mocks before each test
    (auth.generatePasswordResetLink as jest.Mock).mockClear();
  });

  describe('sendPasswordReset', () => {
    it('should return success if the email is valid', async () => {
      // Arrange
      const formData = new FormData();
      formData.append('email', 'test@example.com');
      (auth.generatePasswordResetLink as jest.Mock).mockResolvedValue('http://reset.link');

      // Act
      const result = await sendPasswordReset(null, formData);

      // Assert
      expect(auth.generatePasswordResetLink).toHaveBeenCalledWith('test@example.com');
      expect(result.success).toBe(true);
      expect(result.message).toContain('link para redefinir a senha foi enviado');
      expect(result.error).toBeUndefined();
    });

    it('should return a validation error for an invalid email', async () => {
      // Arrange
      const formData = new FormData();
      formData.append('email', 'invalid-email');

      // Act
      const result = await sendPasswordReset(null, formData);

      // Assert
      expect(auth.generatePasswordResetLink).not.toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error).toBe('Por favor, insira um email válido.');
    });

    it('should return success even if the user is not found, for security', async () => {
       // Arrange
      const formData = new FormData();
      formData.append('email', 'notfound@example.com');
      
      const error = new Error('User not found') as any;
      error.code = 'auth/user-not-found';
      (auth.generatePasswordResetLink as jest.Mock).mockRejectedValue(error);

      // Act
      const result = await sendPasswordReset(null, formData);

      // Assert
      expect(auth.generatePasswordResetLink).toHaveBeenCalledWith('notfound@example.com');
      expect(result.success).toBe(true);
      expect(result.message).toContain('link para redefinir a senha foi enviado');
    });
  });
});
