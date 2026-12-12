export interface Me {
  username: string;
  name: string;
  role: string | null;
  xp: number;
  level: {
    key: string;
    label: string;
    threshold: number;
    description: string;
  };
  nextLevel: { label: string; threshold: number } | null;
  remaining: number | null;
  ratio: number;
}

export interface GrantGroup {
  activityId: number;
  title: string;
  createdAt: string;
  grants: { reason: string; xp: number }[];
}

export interface GrantsResponse {
  total: number;
  groups: GrantGroup[];
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = '请求失败，请稍后再试';
    try {
      const body = (await response.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      /* ignore non-JSON responses */
    }
    if (response.status === 401 && path !== '/api/login') unauthorizedHandler?.();
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export interface WorkshopRecord {
  id: number;
  topic: string;
  createdAt: string;
  problem: string;
}

export const api = {
  records: () => request<WorkshopRecord[]>('/api/me/workshops'),
  record: (id: number) => request<{ topic: string; snapshot: unknown }>('/api/me/workshops/' + id),
  saveRecord: (username: string, topic: string, snapshot: unknown) =>
    request<{id: number}>('/api/me/workshops', {
      method: 'POST', body: JSON.stringify({username, topic, snapshot}),
    }),

  login(username: string, password: string): Promise<{ ok: true }> {
    return request('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) });
  },

  logout(): Promise<{ ok: true }> {
    return request('/api/logout', { method: 'POST' });
  },

  me(): Promise<Me> {
    return request('/api/me');
  },

  updateMe(payload: {
    name?: string;
    role?: string | null;
    currentPassword?: string;
    newPassword?: string;
  }): Promise<{ ok: true }> {
    return request('/api/me', { method: 'PATCH', body: JSON.stringify(payload) });
  },

  grants(): Promise<GrantsResponse> {
    return request('/api/me/grants');
  },
};
