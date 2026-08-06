import { Container } from "@/components/layout";

import { FooterBottom } from "./footer-bottom";
import { FooterBrand } from "./footer-brand";
import { FooterLinks } from "./footer-links";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50/60">
      <Container size="xl">
        <div className="grid gap-16 py-20 md:py-24 lg:grid-cols-[1.2fr_2fr]">
          <FooterBrand />

          <FooterLinks />
        </div>

        <FooterBottom />
      </Container>
    </footer>
  );
}