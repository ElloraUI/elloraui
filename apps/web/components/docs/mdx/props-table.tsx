import { cn } from "@/lib/cn";

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
  required?: boolean;
}

export interface PropsTableProps {
  props: PropRow[];
}

/**
 * Data-driven props reference, rendered as a table.
 * Used in component docs via `<PropsTable props={[…]}/>`.
 */
export function PropsTable({ props }: PropsTableProps) {
  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-soft/60">
              {["Prop", "Type", "Default", "Description"].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-faint"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {props.map((prop) => (
              <tr key={prop.name} className="align-top">
                <td className="px-5 py-4">
                  <code className="whitespace-nowrap text-[13px] font-medium text-foreground">
                    {prop.name}
                    {prop.required && (
                      <span className="ml-1.5 text-[11px] text-faint">
                        *
                      </span>
                    )}
                  </code>
                </td>

                <td className="px-5 py-4">
                  <code className="whitespace-pre-wrap break-words text-[13px] text-muted">
                    {prop.type}
                  </code>
                </td>

                <td className="px-5 py-4">
                  {prop.default ? (
                    <code className="whitespace-nowrap text-[13px] text-faint">
                      {prop.default}
                    </code>
                  ) : (
                    <span className="text-[13px] text-faint/70">—</span>
                  )}
                </td>

                <td className={cn("px-5 py-4 text-sm leading-6 text-muted")}>
                  {prop.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}