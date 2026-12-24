import { cn } from "@/lib/utils";
import LiquidGlassEffects from "@/components/glass/LiquidGlassEffects";
import AppBackdrop from "@/components/layout/AppBackdrop";
import GlassHeader from "@/components/layout/GlassHeader";
import GlassTabBar from "@/components/layout/GlassTabBar";
import SideNav from "@/components/layout/SideNav";
import { useAppearance } from "@/components/theme/ThemeProvider";

export default function AppShell({ children }) {
  const { layout } = useAppearance();
  const wide = layout === "wide";

  return (
    <div className="relative min-h-dvh">
      <AppBackdrop />
      <LiquidGlassEffects />
      <div
        className={cn(
          "relative mx-auto flex w-full gap-6 px-4 pb-32 pt-3 lg:px-8 lg:pb-10 lg:pt-6",
          wide ? "max-w-[1720px]" : "max-w-[1180px]",
        )}
      >
        <SideNav />
        <div className="min-w-0 flex-1">
          <GlassHeader />
          <main className="mt-4 lg:mt-6">{children}</main>
        </div>
      </div>
      <GlassTabBar />
    </div>
  );
}