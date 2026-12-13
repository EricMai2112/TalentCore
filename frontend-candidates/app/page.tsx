import Hero from "@/src/features/landing/components/Hero";
import About from "@/src/features/landing/components/About";
import Products from "@/src/features/landing/components/Products";
import Careers from "@/src/features/landing/components/Careers";
import News from "@/src/features/landing/components/News";
import FaqSection from "@/src/features/landing/components/FaqSection";
import CtaBanner from "@/src/features/landing/components/CtaBanner";
import FloatingCareerBuddy from "@/src/features/landing/components/FloatingCareerBuddy";

export default function Home() {
  return (
    <>
      {/* Section 0: Light Mesh Hero + Multi-Device Ecosystem Showcase + 4 Animated Stats */}
      <Hero />

      {/* Section 1: About TalentCore & Rotating Conic-Gradient AI Orb */}
      <About />

      {/* Section 2: 4 Large Zig-Zag Ecosystem & Core Values Cards */}
      <Products />

      {/* Section 3: Culture & Engineers Voices Horizontal Scroll-Snap Carousel */}
      <Careers />

      {/* Section 4: Latest 2026 News & Light Pastel Newsletter Box */}
      <News />

      {/* Section 5: Candidate & Corporate FAQ Accordion */}
      <FaqSection />

      {/* Section 6: Pre-Footer Brand Gradient CTA Banner */}
      <CtaBanner />

      {/* Dismissible Bottom-Right Floating Career Buddy */}
      <FloatingCareerBuddy />
    </>
  );
}
