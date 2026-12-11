import { FAQ, Hero, Installation, MCP } from "@/components/marketing";

import { Footer, Navbar } from "@/components/navigation";

export default function MarketingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Installation />
        <MCP />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
