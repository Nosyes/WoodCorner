import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { strings } from '../lib/strings';
import { App } from './App';

test('hiện trang tạm khi mở app', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: strings.comingSoon.title })).toBeInTheDocument();
});
