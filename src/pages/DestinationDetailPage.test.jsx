import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import DestinationDetailPage from './DestinationDetailPage.jsx';
import { getDestinationBySlug } from '../data/destinations/index';

function renderWithRoute(slug) {
  return render(
    <MemoryRouter initialEntries={[`/destinations/${slug}`]}>
      <Routes>
        <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('DestinationDetailPage', () => {
  it('renders hero, overview and packages for a known destination', () => {
    const bali = getDestinationBySlug('bali');
    renderWithRoute('bali');

    expect(screen.getByRole('heading', { level: 1, name: bali.name })).toBeInTheDocument();
    expect(screen.getByText(bali.tagline)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /overview/i })).toBeInTheDocument();
    expect(screen.getByText(bali.description)).toBeInTheDocument();
    expect(screen.getByText(bali.bestTimeToVisit)).toBeInTheDocument();

    const firstPackage = bali.packages[0];
    expect(screen.getByRole('link', { name: new RegExp(firstPackage.name) })).toHaveAttribute(
      'href',
      `/destinations/bali/packages/${firstPackage.slug}`
    );
  });

  it('renders different data when the route param changes', () => {
    const kashmir = getDestinationBySlug('kashmir');
    renderWithRoute('kashmir');

    expect(screen.getByRole('heading', { level: 1, name: kashmir.name })).toBeInTheDocument();
    expect(screen.getByText(kashmir.tagline)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1, name: 'Bali' })).not.toBeInTheDocument();
  });

  it('shows a not found message for an unknown slug', () => {
    renderWithRoute('atlantis');

    expect(
      screen.getByRole('heading', { name: /destination not found/i })
    ).toBeInTheDocument();
  });
});
