import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';

test('shows the login form on the start page', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  // The page is loaded on demand
  const button = await screen.findByRole('button', { name: 'Log In' }, { timeout: 4000 });
  expect(button).toBeInTheDocument();
});
