import type { Role, Workspace } from './api'

const ROLE_RANK: Record<Role, number> = { viewer: 0, reviewer: 1, admin: 2, owner: 3 }

export function can(workspace: Workspace | null, minimum: Role): boolean {
  return !!workspace && ROLE_RANK[workspace.role] >= ROLE_RANK[minimum]
}
