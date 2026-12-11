export interface RoleInfo {
  key: string;
  label: string;
  blurb: string;
  avatar: string;
}

export const ROLES: readonly RoleInfo[] = [
  {
    key: 'leader',
    label: '领导者',
    blurb: '定方向，带大家往前走',
    avatar: '/avatars/leader.svg',
  },
  {
    key: 'researcher',
    label: '研究者',
    blurb: '深挖问题，用事实说话',
    avatar: '/avatars/researcher.svg',
  },
  {
    key: 'connector',
    label: '联络者',
    blurb: '把人与资源连在一起',
    avatar: '/avatars/connector.svg',
  },
  {
    key: 'planner',
    label: '策划者',
    blurb: '把想法拆成执行方案',
    avatar: '/avatars/planner.svg',
  },
  {
    key: 'writer',
    label: '撰稿者',
    blurb: '把故事讲清楚',
    avatar: '/avatars/writer.svg',
  },
];

export function roleInfo(key: string | null): RoleInfo | undefined {
  return ROLES.find((role) => role.key === key);
}
