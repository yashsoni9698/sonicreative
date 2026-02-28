import { cookies } from 'next/headers';

export function getAuthToken(): string | undefined {
  const cookieStore = cookies();
  return cookieStore.get('auth_token')?.value;
}

export function isAuthenticated(): boolean {
  const token = getAuthToken();
  return token === process.env.ADMIN_PASSWORD;
}
