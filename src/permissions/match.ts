/**
 * Pure permission matching (no React) — safe on the server.
 *
 * Convention: permission strings are "<resource>.<action>" (e.g. "tickets.read", "branches.delete").
 * Supported wildcards: "*" (everything), "<resource>.*", "*.<action>".
 * Laravel-style actions are normalised: index/show → read, store → create, edit → update, destroy → delete.
 * A bare "<resource>" grants every action on that resource.
 */

export type PermissionAction = "read" | "create" | "update" | "delete";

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

export function splitPermission(p: string): { resource: string; action: string } {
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

