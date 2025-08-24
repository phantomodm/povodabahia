
import '@testing-library/jest-dom'
import { render, screen, fireEvent } from '@testing-library/react'
import { DatingCard } from '@/components/DatingCard'
import { vi } from 'jest';

describe('DatingCard', () => {
  const mockUser = {
    id: 'user123',
    datingUsername: 'BahiaLover',
    age: 29,
    datingBio: 'Amante da praia e do acarajé.',
    interests: ['Praia', 'Culinária'],
    photos: ['https://placehold.co/600x800'],
  };

  const onLike = jest.fn();
  const onDislike = jest.fn();
  const onRewind = jest.fn();

  beforeEach(() => {
    // Reset mocks before each test
    onLike.mockClear();
    onDislike.mockClear();
    onRewind.mockClear();
  });

  it('renders user information correctly', () => {
    render(<DatingCard user={mockUser} onLike={onLike} onDislike={onDislike} />);

    // Check for name and age
    expect(screen.getByText('BahiaLover, 29')).toBeInTheDocument();

    // Check for bio
    expect(screen.getByText('Amante da praia e do acarajé.')).toBeInTheDocument();

    // Check for interests
    expect(screen.getByText('Praia')).toBeInTheDocument();
    expect(screen.getByText('Culinária')).toBeInTheDocument();

    // Check for photo
    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('alt', 'BahiaLover');
  });

  it('calls onLike when the like button is clicked', () => {
    render(<DatingCard user={mockUser} onLike={onLike} onDislike={onDislike} />);
    
    // The like button is the one with the Heart icon. Since there's no text, we find it by its role and associated icon.
    // This is a bit more complex, but we can target the button within the footer.
    const likeButton = screen.getByRole('button', { name: /like/i }); // Assuming an aria-label could be added for accessibility
    fireEvent.click(likeButton);

    expect(onLike).toHaveBeenCalledWith(mockUser.id);
    expect(onDislike).not.toHaveBeenCalled();
  });

  it('calls onDislike when the dislike button is clicked', () => {
    render(<DatingCard user={mockUser} onLike={onLike} onDislike={onDislike} />);

    const dislikeButton = screen.getByRole('button', { name: /dislike/i });
    fireEvent.click(dislikeButton);

    expect(onDislike).toHaveBeenCalledWith(mockUser.id);
    expect(onLike).not.toHaveBeenCalled();
  });

  it('disables the rewind button when not rewindable', () => {
    render(<DatingCard user={mockUser} onLike={onLike} onDislike={onDislike} onRewind={onRewind} isRewindable={false} />);
    
    const rewindButton = screen.getByRole('button', { name: /rewind/i });
    expect(rewindButton).toBeDisabled();
  });

  it('enables the rewind button when rewindable and calls onRewind on click', () => {
    render(<DatingCard user={mockUser} onLike={onLike} onDislike={onDislike} onRewind={onRewind} isRewindable={true} />);
    
    const rewindButton = screen.getByRole('button', { name: /rewind/i });
    expect(rewindButton).not.toBeDisabled();

    fireEvent.click(rewindButton);
    expect(onRewind).toHaveBeenCalledTimes(1);
  });
});
