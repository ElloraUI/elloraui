import {
  Announcement,
  Catalog,
  Craft,
  CTA,
  Docs,
  Hero,
  Installation,
  Showcase,
  Templates,
} from "@/components/marketing";

import { Footer, Navbar } from "@/components/navigation";

export default function MarketingPage() {
  return (
    <>
      <Announcement />

      <Navbar />

      <main>
        <Hero />
        <Catalog />
        <Showcase />
        <Templates />
        <Installation />
        <Docs />
        <Craft />
        <CTA />
      </main>

      <Footer />
    </>
  );
}