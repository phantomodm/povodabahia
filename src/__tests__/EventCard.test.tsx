
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { EventCard } from '@/components/EventCard'

describe('EventCard', () => {
  const mockEvent = {
    title: "Samba de Roda no Pelourinho",
    date: "25 de Julho, 2024",
    location: "Largo do Pelourinho",
    image: "https://placehold.co/600x400",
    hint: "samba music brazil"
  };

  it('renders event details correctly', () => {
    render(<EventCard event={mockEvent} />);

    // Check if the title, date, and location are in the document
    expect(screen.getByText(mockEvent.title)).toBeInTheDocument();
    expect(screen.getByText(mockEvent.date)).toBeInTheDocument();
    expect(screen.getByText(mockEvent.location)).toBeInTheDocument();

    // Check if the image is rendered with the correct alt text
    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('alt', mockEvent.title);
  });

  it('renders the action button', () => {
    render(<EventCard event={mockEvent} />);
    
    // Check for the call-to-action button
    expect(screen.getByRole('button', { name: /Ver Detalhes/i })).toBeInTheDocument();
  });
});
