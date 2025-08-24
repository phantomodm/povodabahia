
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import HomePage from '@/app/[lang]/page'
import { LocationProvider } from '@/hooks/use-location';

// Mock the use-location hook
jest.mock('@/hooks/use-location', () => ({
  useLocation: () => ({
    city: 'Salvador',
    displayMode: 'local',
    loading: false,
  }),
  LocationProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

// Mock the next/navigation module
jest.mock('next/navigation', () => ({
  useParams: () => ({
    lang: 'pt',
  }),
  useRouter: () => ({
    push: jest.fn(),
  }),
  usePathname: jest.fn(() => '/pt'),
}));

// Mock the dictionary
jest.mock('@/lib/get-dictionary', () => ({
    getDictionary: jest.fn(() => Promise.resolve({
        home: {
            welcome: "Olá, bem-vindo(a)!",
            whatAreYouLookingFor: "O que você procura hoje em"
        }
    })),
}));

describe('HomePage', () => {
  it('renders a heading', async () => {
    // Since HomePage is now a client component that fetches data, we need to handle its async nature
    // However, as our mocks are synchronous, we can treat it simply.
    // We need to wrap it in the provider it depends on.
    render(
        <LocationProvider>
            <HomePage />
        </LocationProvider>
    );

    const heading = await screen.findByRole('heading', {
      name: /Olá, bem-vindo\(a\)!/i,
    })

    expect(heading).toBeInTheDocument()
  })
})
