import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { strings } from '../lib/strings';
import { App } from './App';

const fake = vi.hoisted(() => {
  type Session = { user: { id: string } } | null;
  const state = {
    session: null as Session,
    redirect: null as 'recovery' | 'expired' | null,
    profiles: [] as { id: string; display_name: string }[],
    signInError: null as { code: string; message: string } | null,
    listener: null as ((event: string, session: Session) => void) | null,
  };
  const emit = (event: string, session: Session) => {
    state.session = session;
    state.listener?.(event, session);
  };
  return { state, emit };
});

vi.mock('../lib/supabase', () => ({
  get initialAuthRedirect() {
    return fake.state.redirect;
  },
  supabase: {
    auth: {
      onAuthStateChange: (listener: NonNullable<typeof fake.state.listener>) => {
        fake.state.listener = listener;
        queueMicrotask(() => listener('INITIAL_SESSION', fake.state.session));
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
      signInWithPassword: () => {
        if (!fake.state.signInError) fake.emit('SIGNED_IN', { user: { id: 'a' } });
        return Promise.resolve({ error: fake.state.signInError });
      },
      signOut: () => {
        fake.emit('SIGNED_OUT', null);
        return Promise.resolve({ error: null });
      },
      updateUser: () => Promise.resolve({ error: null }),
      resetPasswordForEmail: () => Promise.resolve({ error: null }),
    },
    from: () => ({ select: () => Promise.resolve({ data: fake.state.profiles, error: null }) }),
  },
}));

beforeEach(() => {
  Object.assign(fake.state, {
    session: null,
    redirect: null,
    signInError: null,
    profiles: [
      { id: 'a', display_name: 'An' },
      { id: 'b', display_name: 'Bình' },
    ],
  });
  window.location.hash = '';
});
afterEach(cleanup);

async function signIn() {
  await userEvent.type(await screen.findByLabelText(strings.auth.email), 'an@example.com');
  await userEvent.type(screen.getByLabelText(strings.auth.password), 'secret');
  await userEvent.click(screen.getByRole('button', { name: strings.auth.signIn }));
}

test('F0: đăng nhập xong vào màn Lịch', async () => {
  render(<App />);
  await signIn();
  expect(await screen.findByRole('heading', { name: strings.nav.calendar })).toBeInTheDocument();
  expect(window.location.hash).toBe('#/lich');
});

test('F0: mở link từ mail thì đăng nhập xong quay về đúng link', async () => {
  window.location.hash = '#/de-xuat/123?x=1';
  render(<App />);
  await signIn();
  await waitFor(() => expect(window.location.hash).toBe('#/de-xuat/123?x=1'));
});

test('F0: sai thì báo chung, không nói sai email hay mật khẩu', async () => {
  fake.state.signInError = { code: 'invalid_credentials', message: 'Invalid login credentials' };
  render(<App />);
  await signIn();
  expect(await screen.findByRole('alert')).toHaveTextContent('Email hoặc mật khẩu chưa đúng');
});

test('F0: thiếu email hoặc mật khẩu thì nhắc ở từng ô', async () => {
  render(<App />);
  await userEvent.click(await screen.findByRole('button', { name: strings.auth.signIn }));
  expect(await screen.findByText(strings.auth.emailInvalid)).toBeInTheDocument();
  expect(screen.getByText(strings.auth.passwordRequired)).toBeInTheDocument();
});

test('F0: đăng xuất được từ màn Thêm', async () => {
  fake.state.session = { user: { id: 'a' } };
  window.location.hash = '#/them';
  render(<App />);
  expect(await screen.findByDisplayValue('An')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: strings.nav.signOut }));
  expect(await screen.findByLabelText(strings.auth.email)).toBeInTheDocument();
});

test('BM-02: tài khoản không có profile không vào được app', async () => {
  fake.state.session = { user: { id: 'stranger' } };
  fake.state.profiles = [];
  render(<App />);
  expect(await screen.findByText(strings.errors.NOT_MEMBER)).toBeInTheDocument();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
});

test('F0: link đặt lại mật khẩu mở form mật khẩu mới rồi vào app', async () => {
  fake.state.session = { user: { id: 'a' } };
  fake.state.redirect = 'recovery';
  render(<App />);
  await userEvent.type(await screen.findByLabelText(strings.auth.newPassword), 'mat-khau-moi');
  await userEvent.click(screen.getByRole('button', { name: strings.auth.savePassword }));
  expect(await screen.findByRole('navigation')).toBeInTheDocument();
});

test('F0: link đặt lại mật khẩu hết hạn thì báo ở màn đăng nhập', async () => {
  fake.state.redirect = 'expired';
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(strings.auth.linkExpired);
});
