export function FooterBottom() {
  return (
    <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-neutral-200 pt-8 text-sm text-neutral-500 md:flex-row">
      <p>
        © {new Date().getFullYear()} ElloraUI. All rights reserved.
      </p>

      <p className="flex items-center gap-1.5">
        Crafted with care by
        <span className="font-medium text-black">
          Shivam
        </span>
        <span className="text-neutral-300">·</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
          For developers who care about design.
        </span>
      </p>
    </div>
  );
}