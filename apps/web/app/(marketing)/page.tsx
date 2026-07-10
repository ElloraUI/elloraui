import {
  CTA,
  FAQ,
  Features,
  Hero,
  Installation,
} from "@/components/marketing";

import {
  Footer,
  Navbar,
} from "@/components/navigation";

export default function MarketingPage() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />

        <Installation />

        <Features />

        <FAQ />

        <CTA />
      </main>

      <Footer />
    </>
  );
}