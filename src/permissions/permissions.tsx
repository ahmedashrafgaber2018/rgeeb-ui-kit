import * as React from "react";

/**
 * Generic, product-agnostic permissions.
 *
 * Convention: permission strings are "<resource>.<action>" (e.g. "tickets.read", "branches.delete").
 * Supported wildcards: "*" (everything), "<resource>.*", "*.<action>".
 * Laravel-style actions are normalised: index/show → read, store → create, edit → update, destroy → delete.
 * A bare "<resource>" grants every action on that resource.
 *
 * The product loads permissions from its own `/me` endpoint and passes them to <PermissionProvider>.
 */

export type PermissionAction = "read" | "create" | "update" | "delete";

export interface PermissionSet {
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
  /** true if the user has ANY permission for this resource */
  any: boolean;
}

const ACTION_ALIASES: Record<string, PermissionAction> = {
  index: "read",
  show: "read",
  view: "read",
  list: "read",
  read: "read",
  store: "create",
  add: "create",
  create: "create",
  edit: "update",
  update: "update",
  destroy: "delete",
  remove: "delete",
  delete: "delete",
};

function normalize(p: string): string {
  return p.trim().toLowerCase().replace(/[_:/]/g, ".");
}

function splitPermission(p: string): { resource: string; action: string } {
  const n = normalize(p);
  const i = n.lastIndexOf(".");
  if (i < 0) return { resource: n, action: "*" };
  const action = n.slice(i + 1);
  // "<resource>.*" grants every action on the resource and on its sub-resources.
  if (action === "*") return { resource: `${n.slice(0, i)}.*`, action: "*" };
  const mapped = ACTION_ALIASES[action];
  if (mapped) return { resource: n.slice(0, i), action: mapped };
  // Last segment is not an action (e.g. "admin.countries") → resource-level grant.
  return { resource: n, action: "*" };
}

/** True when `granted` (a list of permission strings) allows `action` on `resource`. */
export function hasPermission(granted: readonly string[], resource: string, action: PermissionAction = "read"): boolean {
  const res = normalize(resource);
  return granted.some((g) => {
    const { resource: r, action: a } = splitPermission(g);
    const base = r.endsWith(".*") ? r.slice(0, -2) : null;
    const resourceOk =
      r === "*" || r === res || (base !== null && (base === "*" || res === base || res.startsWith(`${base}.`)));
    const actionOk = a === "*" || a === action;
    return resourceOk && actionOk;
  });
}

interface PermissionContextValue {
  permissions: readonly string[];
  isSuperAdmin: boolean;
}

const PermissionContext = React.createContext<PermissionContextValue | null>(null);

export interface PermissionProviderProps {
  permissions: readonly string[];
  /** Owner / super admin: every check passes. */
  isSuperAdmin?: boolean;
  children: React.ReactNode;
}

export function PermissionProvider({ permissions, isSuperAdmin = false, children }: PermissionProviderProps) {
  const value = React.useMemo(() => ({ permissions, isSuperAdmin }), [permissions, isSuperAdmin]);
  return <PermissionContext.Provider value={value}>{children}</PermissionContext.Provider>;
}

function usePermissionContext(): PermissionContextValue {
  // Without a provider nothing is restricted, so kit components still work in isolation (Storybook, tests).
  return React.useContext(PermissionContext) ?? { permissions: ["*"], isSuperAdmin: true };
}

/** CRUD permissions for a resource: `const can = usePermission("branches"); can.create && <AddButton/>` */
export function usePermission(resource: string): PermissionSet {
  const { permissions, isSuperAdmin } = usePermissionContext();
  return React.useMemo(() => {
    if (isSuperAdmin) return { read: true, create: true, update: true, delete: true, any: true };
    const set = {
      read: hasPermission(permissions, resource, "read"),
      create: hasPermission(permissions, resource, "create"),
      update: hasPermission(permissions, resource, "update"),
      delete: hasPermission(permissions, resource, "delete"),
      any: false,
    };
    set.any = set.read || set.create || set.update || set.delete;
    return set;
  }, [permissions, isSuperAdmin, resource]);
}

/** Checks one permission string, e.g. `useCan("tickets.delete")`. Undefined/empty means "no restriction". */
export function useCan(permission?: string): boolean {
  const { permissions, isSuperAdmin } = usePermissionContext();
  if (!permission || isSuperAdmin) return true;
  const { resource, action } = splitPermission(permission);
  return action === "*"
    ? (["read", "create", "update", "delete"] as const).some((a) => hasPermission(permissions, resource, a))
    : hasPermission(permissions, resource, action as PermissionAction);
}

/** Returns a checker function for filtering lists (e.g. nav items) inside render. */
export function useCanFn(): (permission?: string) => boolean {
  const { permissions, isSuperAdmin } = usePermissionContext();
  return React.useCallback(
    (permission?: string) => {
      if (!permission || isSuperAdmin) return true;
      const { resource, action } = splitPermission(permission);
      return action === "*"
        ? (["read", "create", "update", "delete"] as const).some((a) => hasPermission(permissions, resource, a))
        : hasPermission(permissions, resource, action as PermissionAction);
    },
    [permissions, isSuperAdmin],
  );
}

export function Can({
  permission,
  fallback = null,
  children,
}: {
  permission: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  return <>{useCan(permission) ? children : fallback}</>;
}
