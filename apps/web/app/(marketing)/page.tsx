import {
  Announcement,
  CTA,
  Docs,
  Hero,
  Installation,
  Playground,
  Showcase,
  Templates,
  Why,
} from "@/components/marketing";

import { Footer, Navbar } from "@/components/navigation";

export default function MarketingPage() {
  return (
    <>
      <Announcement />
      <Navbar />
      <main>
        <Hero />
        <Why />
        <Playground />
        <Showcase />
        <Templates />
        <Installation />
        <Docs />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
