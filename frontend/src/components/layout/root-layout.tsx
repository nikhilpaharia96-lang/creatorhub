import { Outlet, ScrollRestoration } from "react-router-dom";
import { BottomNav } from "./bottom-nav";
import { Header } from "./header";

export function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-base">
      <Header />
      {/* Bottom padding keeps content clear of the fixed mobile tab bar. */}
      <main className="flex-1 pb-24 md:pb-0">
        <Outlet />
      </main>
      <BottomNav />
      <ScrollRestoration />
    </div>
  );
}
