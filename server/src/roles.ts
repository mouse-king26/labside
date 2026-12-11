export interface Role {
  key: string;
  label: string;
}

export const ROLES: readonly Role[] = [
  { key: 'leader', label: '领导者' },
  { key: 'researcher', label: '研究者' },
  { key: 'connector', label: '联络者' },
  { key: 'planner', label: '策划者' },
  { key: 'writer', label: '撰稿者' },
];

export function isRoleKey(value: unknown): value is string {
  return typeof value === 'string' && ROLES.some((role) => role.key === value);
}

export function roleLabel(key: string | null): string | null {
  return ROLES.find((role) => role.key === key)?.label ?? null;
}
