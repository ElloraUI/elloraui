import { ShowcaseCard } from "../showcase-card";

function FakeField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[13px] font-medium">{label}</div>
      <div className="mt-2 flex h-10 items-center rounded-lg border border-line bg-background px-3 text-sm text-faint">
        {value}
      </div>
    </div>
  );
}

/**
 * A static picture of a sign-up form. It is built from divs on purpose,
 * so it is never focusable or announced as a real form.
 */
export function SignupCard() {
  return (
    <ShowcaseCard className="min-h-[26rem] lg:row-span-2" delay={0.05}>
      <div aria-hidden="true" className="flex h-full flex-col p-6 sm:p-7">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-foreground text-[11px] font-semibold text-background">
            D
          </span>
          DevStudio
        </div>

        <p className="mt-10 text-xl font-semibold tracking-tight">
          Sign up for an account
        </p>

        <div className="mt-6 space-y-4">
          <FakeField label="Full name" value="Manu Arora" />
          <FakeField label="Email address" value="hello@johndoe.com" />
          <FakeField label="Password" value="••••••••" />
        </div>

        <div className="mt-auto pt-6">
          <div className="flex h-10 items-center justify-center rounded-lg bg-foreground text-sm font-medium text-background">
            Sign up
          </div>
        </div>
      </div>
    </ShowcaseCard>
  );
}