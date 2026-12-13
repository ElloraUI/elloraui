import {
  CardsShowcase,
  FAQ,
  Hero,
  Installation,
  MCP,
} from "@/components/marketing";

import { Footer, Navbar } from "@/components/navigation";

export default function MarketingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Installation />
        <CardsShowcase />
        <MCP />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
