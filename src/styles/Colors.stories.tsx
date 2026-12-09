import type { Meta, StoryObj } from "@storybook/react-vite";

const SWATCHES: Array<{ group: string; tokens: string[] }> = [
  { group: "Brand", tokens: ["brand-orange", "brand-orange-dark", "brand-navy", "brand-navy-light", "product-accent"] },
  {
    group: "Surfaces",
    tokens: ["background", "foreground", "card", "popover", "muted", "secondary", "accent", "border"],
  },
  { group: "Actions", tokens: ["primary", "destructive", "ring"] },
  { group: "Status", tokens: ["status-success", "status-warning", "status-danger", "status-info"] },
  { group: "Charts", tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] },
  { group: "Sidebar", tokens: ["sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-accent"] },
];

function Colors() {
  return (
    <div className="space-y-8">
      {SWATCHES.map(({ group, tokens }) => (
        <section key={group}>
          <h2 className="text-foreground mb-3 text-lg font-semibold">{group}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {tokens.map((token) => (
              <div key={token} className="bg-card overflow-hidden rounded-lg border">
                <div className="h-16 border-b" style={{ background: `var(--${token})` }} />
                <code className="text-muted-foreground block px-3 py-2 text-xs">--{token}</code>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section>
        <h2 className="text-foreground mb-3 text-lg font-semibold">Radius & type</h2>
        <div className="flex flex-wrap items-end gap-4">
          {["rounded-sm", "rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl"].map((r) => (
            <div key={r} className={`bg-primary text-primary-foreground grid size-20 place-items-center text-xs ${r}`}>
              {r}
            </div>
          ))}
          <p className="text-2xl font-bold">Rgeeb رقيب — Inter + Cairo</p>
        </div>
      </section>
    </div>
  );
}

const meta: Meta<typeof Colors> = {
  title: "Foundations/Colors",
  component: Colors,
};
export default meta;

export const Tokens: StoryObj<typeof Colors> = {};
