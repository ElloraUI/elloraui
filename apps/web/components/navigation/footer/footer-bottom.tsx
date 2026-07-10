export function FooterBottom() {
  return (
    <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-neutral-200 pt-8 text-sm text-neutral-500 md:flex-row">
      <p>
        © {new Date().getFullYear()} ElloraUI. All rights
        reserved.
      </p>

      <p>
        Crafted by{" "}
        <span className="font-medium text-black">
          Shivam
        </span>
        .
      </p>
    </div>
  );
}