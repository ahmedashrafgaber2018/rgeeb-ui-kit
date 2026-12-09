import * as React from "react";
import { hasPermission, splitPermission, type PermissionAction } from "./match";

export { hasPermission, type PermissionAction };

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

export interface PermissionSet {
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
  /** true if the user has ANY permission for this resource */
  any: boolean;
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
