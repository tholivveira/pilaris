import AppBackdrop from "@/components/layout/AppBackdrop";
import GlassHeader from "@/components/layout/GlassHeader";
import GlassTabBar from "@/components/layout/GlassTabBar";
import SideNav from "@/components/layout/SideNav";

export default function AppShell({ children }) {
  return (
    <div className="relative min-h-dvh">
      <AppBackdrop />
      <div className="relative mx-auto flex w-full max-w-[1180px] gap-6 px-4 pb-32 pt-3 lg:px-8 lg:pb-10 lg:pt-6">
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