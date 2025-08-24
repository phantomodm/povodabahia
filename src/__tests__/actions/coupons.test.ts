
import { createCoupon, deleteCoupon } from '@/app/actions/coupons';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { logError } from '@/app/actions/logging';

// Mock dependencies
jest.mock('@/lib/get-authenticated-user');
jest.mock('@/lib/firebase-admin', () => ({
  db: {
    collection: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    get: jest.fn(),
    add: jest.fn(),
    doc: jest.fn().mockReturnThis(),
    delete: jest.fn(),
  },
}));
jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}));
jest.mock('@/app/actions/logging', () => ({
  logError: jest.fn(),
}));


describe('Coupon Server Actions', () => {
  const mockUser = { uid: 'seller123', email: 'seller@test.com' };
  
  beforeEach(() => {
    // Reset mocks before each test
    (getAuthenticatedUser as jest.Mock).mockClear();
    (db.collection as jest.Mock).mockClear();
    (db.where as jest.Mock).mockClear();
    (db.limit as jest.Mock).mockClear();
    (db.get as jest.Mock).mockClear();
    (db.add as jest.Mock).mockClear();
    (db.doc as jest.Mock).mockClear();
    (db.delete as jest.Mock).mockClear();
    (revalidatePath as jest.Mock).mockClear();
  });

  describe('createCoupon', () => {
    it('should create a coupon successfully with valid data', async () => {
      // Arrange
      (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockUser);
      (db.get as jest.Mock).mockResolvedValue({ empty: true }); // No existing coupon
      (db.add as jest.Mock).mockResolvedValue({ id: 'newCouponId' });

      const formData = new FormData();
      formData.append('code', 'SUMMER10');
      formData.append('discountType', 'percentage');
      formData.append('discountValue', '10');

      // Act
      const result = await createCoupon(formData);

      // Assert
      expect(result.success).toBe(true);
      expect(db.add).toHaveBeenCalledWith(expect.objectContaining({
        code: 'SUMMER10',
        discountType: 'percentage',
        discountValue: 10,
        sellerId: mockUser.uid,
      }));
      expect(revalidatePath).toHaveBeenCalledWith('/[lang]/seller/coupons');
    });

    it('should return a validation error for invalid data', async () => {
      // Arrange
      (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockUser);
      
      const formData = new FormData();
      formData.append('code', 'SUMMER200'); // Valid
      formData.append('discountType', 'percentage');
      formData.append('discountValue', '150'); // Invalid percentage

      // Act
      const result = await createCoupon(formData);

      // Assert
      expect(result.error).toBe("A porcentagem de desconto deve ser entre 1 e 100.");
      expect(db.add).not.toHaveBeenCalled();
    });

    it('should return an error if the coupon code already exists', async () => {
      // Arrange
      (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockUser);
      (db.get as jest.Mock).mockResolvedValue({ empty: false }); // Coupon exists

      const formData = new FormData();
      formData.append('code', 'EXISTING');
      formData.append('discountType', 'fixed_amount');
      formData.append('discountValue', '5');

      // Act
      const result = await createCoupon(formData);

      // Assert
      expect(result.error).toBe('Este código de cupom já está em uso.');
      expect(db.add).not.toHaveBeenCalled();
    });

     it('should return an error for unauthenticated users', async () => {
        // Arrange
        (getAuthenticatedUser as jest.Mock).mockResolvedValue(null);
        const formData = new FormData();
        formData.append('code', 'ANYCODE');
        formData.append('discountType', 'percentage');
        formData.append('discountValue', '10');

        // Act
        const result = await createCoupon(formData);

        // Assert
        expect(result.error).toBe('Usuário não autenticado.');
    });
  });

  describe('deleteCoupon', () => {
     it('should not allow a user to delete a coupon they do not own', async () => {
        // Arrange
        (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockUser);
        
        // Mock that the document exists, but has a different sellerId
        (db.get as jest.Mock).mockResolvedValue({ 
            exists: true, 
            data: () => ({ sellerId: 'anotherSeller456' }) 
        });

        const couponIdToDelete = 'couponOwnedByAnother';

        // Act
        const result = await deleteCoupon(couponIdToDelete);

        // Assert
        expect(result.error).toContain('você não tem permissão para deletá-lo');
        expect(db.delete).not.toHaveBeenCalled();
    });
  });

});
