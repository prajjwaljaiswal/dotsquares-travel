import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import App from './App.jsx';
import { destinations } from './data/destinations/index';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('wraps every route in the shared header and footer', () => {
    renderAt('/');

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it.each([
    ['/', 'Discover Your Next Adventure'],
    ['/explore', 'Explore Destinations'],
    ['/packages', 'All Travel Packages'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
  ])('renders the page for %s', (path, heading) => {
    renderAt(path);

    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('renders the destination detail page for a known slug', () => {
    const destination = destinations[0];
    renderAt(`/destinations/${destination.slug}`);

    expect(screen.getByRole('heading', { level: 1, name: destination.name })).toBeInTheDocument();
  });

  it('renders the package detail page for a known package', () => {
    const destination = destinations[0];
    const pkg = destination.packages[0];
    renderAt(`/destinations/${destination.slug}/packages/${pkg.slug}`);

    expect(screen.getByRole('heading', { level: 1, name: pkg.name })).toBeInTheDocument();
  });

  it('renders the not-found page for an unmatched route', () => {
    renderAt('/some/unknown/route');

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });
});
