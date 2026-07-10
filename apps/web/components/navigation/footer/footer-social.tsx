import Link from "next/link";

import {
  SiGithub,
  SiX,
} from "@icons-pack/react-simple-icons";

export function FooterSocial() {
  return (
    <div className="mt-8 flex items-center gap-4">
      <Link
        href="https://github.com/shivamx64/ElloraUI"
        target="_blank"
      >
        <SiGithub
          size={18}
          className="transition hover:opacity-60"
        />
      </Link>

      <Link
        href="https://x.com/shivamx64"
        target="_blank"
      >
        <SiX
          size={18}
          className="transition hover:opacity-60"
        />
      </Link>
    </div>
  );
}