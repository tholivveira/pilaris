import { cn } from "@/lib/utils";
import LiquidGlassEffects from "@/components/glass/LiquidGlassEffects";
import AppBackdrop from "@/components/layout/AppBackdrop";
import FocusBar from "@/components/layout/FocusBar";
import GlassHeader from "@/components/layout/GlassHeader";
import GlassTabBar from "@/components/layout/GlassTabBar";
import SideNav from "@/components/layout/SideNav";
import { useAppearance } from "@/components/theme/ThemeProvider";
import { useFocusMode } from "@/hooks/use-focus-mode";
import { useActivePath } from "@/lib/navigation";

export default function AppShell({ children }) {
  const { layout } = useAppearance();
  const { available, active: focus, enter, exit } = useFocusMode();
  const inLab = useActivePath().startsWith("/laboratorio");
  const wide = layout === "wide";

  return (
    <div className="relative min-h-dvh">
      <AppBackdrop />
      <LiquidGlassEffects />
      <div
        className={cn(
          "relative mx-auto flex w-full gap-6 px-4",
          focus ? "pb-12 pt-3" : "pb-32 pt-3 lg:px-8 lg:pb-10 lg:pt-6",
          focus && (inLab ? "max-w-[1080px]" : "max-w-[860px]"),
          !focus && (wide ? "max-w-[1720px]" : "max-w-[1180px]"),
        )}
      >
        {focus ? null : <SideNav />}
        <div className="min-w-0 flex-1">
          {focus ? <FocusBar onExit={exit} /> : <GlassHeader onFocus={available ? enter : null} />}
          <main className={focus ? "mt-3" : "mt-4 lg:mt-6"}>{children}</main>
        </div>
      </div>
      {focus ? null : <GlassTabBar />}
    </div>
  );
}