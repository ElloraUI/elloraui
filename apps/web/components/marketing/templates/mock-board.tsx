export function MockBoard() {
  const columns = [
    {
      title: "Backlog",
      count: 4,
      accent: "text-neutral-400",
      cards: [
        { title: "Redesign empty states", tag: "Design", tagColor: "bg-violet-100 text-violet-700" },
        { title: "Add billing exports", tag: "API", tagColor: "bg-sky-100 text-sky-700" },
      ],
    },
    {
      title: "In progress",
      count: 3,
      accent: "text-orange-500",
      cards: [
        { title: "Ship keyboard shortcuts", tag: "DX", tagColor: "bg-orange-100 text-orange-700" },
        { title: "Unify focus rings", tag: "A11y", tagColor: "bg-emerald-100 text-emerald-700" },
      ],
    },
    {
      title: "Done",
      count: 8,
      accent: "text-emerald-500",
      cards: [
        { title: "Dark mode tokens", tag: "Design", tagColor: "bg-neutral-100 text-neutral-700" },
        { title: "Component registry", tag: "Core", tagColor: "bg-violet-100 text-violet-700" },
      ],
    },
  ];

  return (
    <div className="grid h-full grid-cols-1 gap-3 bg-neutral-950 p-5 sm:grid-cols-3 sm:p-6">
      {columns.map((column) => (
        <div
          key={column.title}
          className="flex min-h-[220px] flex-col rounded-xl bg-white/[0.04] p-2.5"
        >
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="flex items-center gap-2 text-xs font-medium text-neutral-300">
              <span className={`h-1.5 w-1.5 rounded-full ${column.accent}`} />
              {column.title}
            </span>

            <span className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[11px] text-neutral-500">
              {column.count}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {column.cards.map((card, index) => (
              <div
                key={card.title}
                className="rounded-lg border border-white/10 bg-neutral-900 p-3 transition-colors hover:border-white/20"
              >
                <p className="text-[13px] font-medium leading-5 text-neutral-100">
                  {card.title}
                </p>

                <div className="mt-2.5 flex items-center justify-between">
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${card.tagColor}`}
                  >
                    {card.tag}
                  </span>

                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-neutral-600 to-neutral-800 text-[9px] font-semibold text-white ring-2 ring-neutral-900">
                    {["JM", "AR", "KL", "SN"][index % 4]}
                  </span>
                </div>
              </div>
            ))}

            <button
              type="button"
              className="rounded-lg border border-dashed border-white/15 px-3 py-2 text-xs text-neutral-500 transition-colors hover:border-white/30 hover:text-neutral-300"
            >
              + Add card
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}