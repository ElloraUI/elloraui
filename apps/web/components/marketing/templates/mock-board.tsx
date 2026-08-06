export function MockBoard() {
  const columns = [
    {
      title: "Backlog",
      count: 4,
      accent: "bg-faint",
      cards: [
        { title: "Redesign empty states", tag: "Design" },
        { title: "Add billing exports", tag: "API" },
      ],
    },
    {
      title: "In progress",
      count: 3,
      accent: "bg-foreground",
      cards: [
        { title: "Ship keyboard shortcuts", tag: "DX" },
        { title: "Unify focus rings", tag: "A11y" },
      ],
    },
    {
      title: "Done",
      count: 8,
      accent: "bg-success",
      cards: [
        { title: "Dark mode tokens", tag: "Design" },
        { title: "Component registry", tag: "Core" },
      ],
    },
  ];

  return (
    <div className="grid h-full grid-cols-1 gap-3 bg-surface p-5 sm:grid-cols-3 sm:p-6">
      {columns.map((column) => (
        <div
          key={column.title}
          className="flex min-h-[220px] flex-col rounded-xl bg-soft p-2.5"
        >
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="flex items-center gap-2 text-xs font-medium text-foreground">
              <span className={`h-1.5 w-1.5 rounded-full ${column.accent}`} />
              {column.title}
            </span>

            <span className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[11px] text-faint">
              {column.count}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {column.cards.map((card, index) => (
              <div
                key={card.title}
                className="rounded-lg border border-line bg-surface p-3 transition-colors hover:border-line-strong"
              >
                <p className="text-[13px] font-medium leading-5 text-foreground">
                  {card.title}
                </p>

                <div className="mt-2.5 flex items-center justify-between">
                  <span
                    className={`rounded-md bg-foreground/5 px-1.5 py-0.5 text-[10px] font-medium text-muted ${
                      index % 2 === 0 ? "" : "bg-foreground/10"
                    }`}
                  >
                    {card.tag}
                  </span>

                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground/10 text-[9px] font-medium text-foreground ring-2 ring-surface">
                    {["JM", "AR", "KL", "SN"][index % 4]}
                  </span>
                </div>
              </div>
            ))}

            <button
              type="button"
              className="rounded-lg border border-dashed border-line-strong px-3 py-2 text-xs text-faint transition-colors hover:border-foreground hover:text-foreground"
            >
              + Add card
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}