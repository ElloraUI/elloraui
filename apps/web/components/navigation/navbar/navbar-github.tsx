import Link from "next/link";
import { SiGithub } from "@icons-pack/react-simple-icons";

export function NavbarGithub() {
  return (
    <Link
      href="https://github.com/shivamx64/ElloraUI"
      target="_blank"
      rel="noreferrer"
      className="flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-sm font-medium transition hover:bg-neutral-100"
    >
      <SiGithub size={16} />
      <span>GitHub</span>
    </Link>
  );
}