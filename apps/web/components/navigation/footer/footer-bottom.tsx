export function FooterBottom() {
  return (
    <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-neutral-200 pt-8 text-sm text-neutral-500 md:flex-row">
      <p>© {new Date().getFullYear()} ElloraUI. All rights reserved.</p>

      <p className="flex items-center gap-2">
        Crafted with care by
        <span className="font-medium text-neutral-950">Shivam</span>
        <span className="text-neutral-300">·</span>
        <span className="text-neutral-500">
          For developers who care about design.
        </span>
      </p>
    </div>
  );
}