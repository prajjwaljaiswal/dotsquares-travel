import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import ExplorePage from './ExplorePage';
import { destinations } from '../data/destinations/index';

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location-search">{location.search}</output>;
}

function renderExplore(initialPath = '/explore') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/explore"
          element={
            <>
              <ExplorePage />
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ExplorePage', () => {
  it('renders every destination by default', () => {
    renderExplore();

    expect(
      screen.getByRole('heading', { level: 2, name: `${destinations.length} results` })
    ).toBeInTheDocument();
    destinations.forEach((destination) => {
      expect(screen.getByRole('heading', { level: 3, name: destination.name })).toBeInTheDocument();
    });
  });

  it('filters destinations by country as the user types and writes the query to the URL', () => {
    renderExplore();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search destinations' }), {
      target: { value: 'indonesia' },
    });

    expect(screen.getByRole('heading', { level: 2, name: '1 result' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /bali/i })).toHaveAttribute('href', '/destinations/bali');
    expect(screen.queryByRole('heading', { level: 3, name: 'Paris' })).not.toBeInTheDocument();
    expect(screen.getByTestId('location-search')).toHaveTextContent('?q=indonesia');
  });

  it('reads the initial query from the ?q= URL param', () => {
    renderExplore('/explore?q=Paris');

    expect(screen.getByDisplayValue('Paris')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Paris' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Bali' })).not.toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', () => {
    renderExplore('/explore?q=atlantis');

    expect(screen.getByText('No destinations match your search.')).toBeInTheDocument();
  });
});
