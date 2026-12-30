import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';

test('shows the login form', async () => {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <App />
    </MemoryRouter>
  );
  // The page is loaded on demand
  const button = await screen.findByRole('button', { name: /log/i }, { timeout: 4000 });
  expect(button).toBeInTheDocument();
});
