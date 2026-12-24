import fs from "node:fs";
import path from "node:path";
import { HeroSection } from "@/components/hero/HeroSection";
import { FloatingHeader } from "@/components/layout/FloatingHeader";
import { StudioFooter } from "@/components/layout/StudioFooter";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ExpertiseSection } from "@/components/sections/ExpertiseSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { ToolsSection } from "@/components/sections/ToolsSection";

function hasSuppliedBrandLogo(): boolean {
  const logoPath = path.join(
    process.cwd(),
    "public",
    "assets",
    "gbest-logo.webp"
  );
  return fs.existsSync(logoPath);
}

export default function HomePage() {
  const hasLogoAsset = hasSuppliedBrandLogo();

  return (
    <div className="relative flex min-h-svh flex-col bg-background text-foreground">
      <FloatingHeader hasLogoAsset={hasLogoAsset} />
      <main className="flex-1">
        <HeroSection />
        <AboutSection />
        <ExpertiseSection />
        <SelectedProjectsSection />
        <ToolsSection />
        <ContactSection />
      </main>
      <StudioFooter hasLogoAsset={hasLogoAsset} />
    </div>
  );
}
