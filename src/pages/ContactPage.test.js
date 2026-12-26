import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ContactPage from './ContactPage';

jest.mock('axios', () => ({ post: jest.fn() }));

test('shows a fallback instead of rendering reCAPTCHA without its site key', () => {
  render(<MemoryRouter><ContactPage /></MemoryRouter>);

  expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent(/temporarily unavailable/i);
  expect(screen.getByRole('link', { name: 'estrelloapps@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:estrelloapps@gmail.com',
  );
});
