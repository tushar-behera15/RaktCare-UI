import Navbar from "@/components/home/Navbar";
import Hero from "@/components/home/Hero";
import Stats from "@/components/home/Stats";
import HowItWorks from "@/components/home/HowItWorks";
import Features from "@/components/home/Features";
import EmergencyBanner from "@/components/home/EmergencyBanner";
import Testimonials from "@/components/home/Testimonials";
import Faq from "@/components/home/Faq";
import Footer from "@/components/home/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero />

        {/* Impact Statistics */}
        <Stats />

        {/* How It Works */}
        <HowItWorks />

        {/* Core Platform Features */}
        <Features />

        {/* Emergency Blood Request Callout */}
        {/* <EmergencyBanner /> */}

        {/* Testimonials & Stories */}
        <Testimonials />

        {/* FAQ Accordion */}
        <Faq />
      </main>

      {/* Comprehensive Footer */}
      <Footer />
    </div>
  );
}
