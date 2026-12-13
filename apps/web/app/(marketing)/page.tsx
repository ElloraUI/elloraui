import {
  FAQ,
  Hero,
  Showcase,
  MCP,
} from "@/components/marketing";

import { Footer, Navbar } from "@/components/navigation";

export default function MarketingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Showcase />
        <MCP />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
