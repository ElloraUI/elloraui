export function FooterBottom() {
  return (
    <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 text-sm text-muted md:flex-row">
      <p>© {new Date().getFullYear()} ElloraUI. All rights reserved.</p>

      <p className="flex items-center gap-2">
        Crafted with care by
        <span className="font-medium text-foreground">Shivam</span>
        <span className="text-faint">·</span>
        <span className="text-muted">
          For developers who care about design.
        </span>
      </p>
    </div>
  );
}