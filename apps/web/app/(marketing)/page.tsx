import { CTA, Hero, Installation } from "@/components/marketing";

import { Footer, Navbar } from "@/components/navigation";

export default function MarketingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Installation />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
