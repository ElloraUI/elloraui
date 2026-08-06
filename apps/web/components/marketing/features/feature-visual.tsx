const line = "flex gap-4";

function Keyword({ children }: { children: React.ReactNode }) {
  return <span className="text-orange-300">{children}</span>;
}

function String({ children }: { children: React.ReactNode }) {
  return <span className="text-neutral-400">{children}</span>;
}

function Plain({ children }: { children: React.ReactNode }) {
  return <span className="text-neutral-200">{children}</span>;
}

function Dim({ children }: { children: React.ReactNode }) {
  return <span className="text-neutral-600">{children}</span>;
}

export function FeatureVisual() {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-white/5 bg-neutral-950 shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-3">
        <span className="font-mono text-xs text-neutral-500">
          button.tsx
        </span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">
          preview
        </span>
      </div>

      <pre className="overflow-x-auto px-5 py-6 font-mono text-[13px] leading-7">
        <div className={line}>
          <Dim>1</Dim>
          <span>
            <Plain>import </Plain>
            <Keyword>{"{ cva }"}</Keyword>
            <Plain> from </Plain>
            <String>{"\"class-variance-authority\""}</String>
            <Dim>;</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>2</Dim>
          <span>
            <Dim>{"// variants → styles"}</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>3</Dim>
          <span>
            <Plain>export const button = cva(</Plain>
          </span>
        </div>
        <div className={line}>
          <Dim>4</Dim>
          <span>
            <Dim>{"  "}</Dim>
            <String>{"\"inline-flex items-center\""}</String>
            <Dim>,</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>5</Dim>
          <span>
            <Dim>{"  {"}</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>6</Dim>
          <span>
            <Dim>{"    variants: {"}</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>7</Dim>
          <span>
            <Dim>{"      "}</Dim>
            <Keyword>primary</Keyword>
            <Dim>: </Dim>
            <String>{"\"bg-black text-white\""}</String>
            <Dim>,</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>8</Dim>
          <span>
            <Dim>{"      "}</Dim>
            <Keyword>secondary</Keyword>
            <Dim>: </Dim>
            <String>{"\"border border-neutral-200\""}</String>
            <Dim>,</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>9</Dim>
          <span>
            <Dim>{"    },"}</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>10</Dim>
          <span>
            <Dim>{"  }"}</Dim>
          </span>
        </div>
        <div className={line}>
          <Dim>11</Dim>
          <span>
            <Plain>);</Plain>
          </span>
        </div>
      </pre>
    </div>
  );
}