import { Container } from "@/components/layout";

import { FooterBottom } from "./footer-bottom";
import { FooterBrand } from "./footer-brand";
import { FooterLinks } from "./footer-links";
import { FooterSocial } from "./footer-social";

export function Footer() {
  return (
    <footer className="mt-40 border-t border-neutral-200">
      <Container>
        <div className="py-24">
          <div className="grid gap-16 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <FooterBrand />

              <FooterSocial />
            </div>

            <FooterLinks />
          </div>

          <FooterBottom />
        </div>
      </Container>
    </footer>
  );
}