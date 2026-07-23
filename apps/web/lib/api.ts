const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

type Role = 'user' | 'merchant' | 'admin';

const roleToken: Record<Role, string> = {
  user: process.env.NEXT_PUBLIC_USER_TOKEN ?? 'user-token',
  merchant: process.env.NEXT_PUBLIC_MERCHANT_TOKEN ?? 'merchant-token',
  admin: process.env.NEXT_PUBLIC_ADMIN_TOKEN ?? 'admin-token',
};

export async function apiRequest<T>(input: {
  path: string;
  method?: 'GET' | 'POST';
  role: Role;
  body?: unknown;
  idempotencyKey?: string;
}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${input.path}`, {
    method: input.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${roleToken[input.role]}`,
      'Content-Type': 'application/json',
      ...(input.idempotencyKey ? { 'Idempotency-Key': input.idempotencyKey } : {}),
    },
    body: input.body ? JSON.stringify(input.body) : null,
    cache: 'no-store',
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? 'Request failed');
  }

  return (await response.json()) as T;
}
