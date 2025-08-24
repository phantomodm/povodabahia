
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { StripeCheckoutForm } from '@/components/StripeCheckoutForm'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'

// Mock the Stripe hooks and components
jest.mock('@stripe/react-stripe-js', () => ({
  ...jest.requireActual('@stripe/react-stripe-js'),
  useStripe: () => ({
    confirmPayment: jest.fn().mockResolvedValue({
      error: { message: 'Your card was declined.' },
    }),
  }),
  useElements: () => ({
    getElement: jest.fn(),
  }),
  PaymentElement: () => <div>Payment Element Mock</div>,
}));

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_123');

const mockDictionary = {
  checkout: {
    placeOrder: "Place Order",
  },
};

const mockCart = {
    items: [{ id: '1', productId: 'p1', name: 'Test Product', price: 10, quantity: 1, sellerStripeAccountId: 'acct_123', seller: 'Test Seller' }],
    deliveryFee: 5
}

describe('StripeCheckoutForm', () => {
  it('renders the payment element and submit button', () => {
    render(
      <Elements stripe={stripePromise}>
        <StripeCheckoutForm cart={mockCart as any} dictionary={mockDictionary as any} />
      </Elements>
    );

    // Check if the mock PaymentElement is rendered
    expect(screen.getByText('Payment Element Mock')).toBeInTheDocument();

    // Check if the submit button is rendered with the correct text
    // The total is 10 (product) + 5 (delivery) = 15
    expect(screen.getByRole('button', { name: /Place Order - R\$ 15,00/i })).toBeInTheDocument();
  });
});
