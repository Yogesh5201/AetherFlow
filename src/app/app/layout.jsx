"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar.jsx";
import { Topbar } from "@/components/layout/Topbar.jsx";
import { CommandPalette } from "@/components/layout/CommandPalette.jsx";
import { Logomark } from "@/components/ui/Logomark.jsx";

export default function AppLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const isEditorRoute =
    pathname.startsWith("/app/workflows/") && pathname !== "/app/workflows";

  useEffect(() => {
    let active = true;
    async function verifySession() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) {
          if (active) router.replace("/login");
          return;
        }
        const data = await res.json();
        if (!data?.user) {
          if (active) router.replace("/login");
          return;
        }
        if (active) {
          setUser(data.user);
          setCheckingAuth(false);
        }
      } catch (_) {
        if (active) router.replace("/login");
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [router]);

  if (checkingAuth) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
        <div className="flex items-center gap-2.5 text-xs text-muted-foreground font-mono">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-card border border-border">
            <Logomark size={18} />
          </div>
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar user={user} />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Topbar onOpenCommandPalette={() => setPaletteOpen(true)} />
        <main
          className={
            isEditorRoute
              ? "flex-1 overflow-hidden"
              : "flex-1 overflow-y-auto p-5 sm:p-6 md:p-7"
          }
        >
          <div className={isEditorRoute ? "h-full w-full" : "mx-auto max-w-7xl"}>
            {children}
          </div>
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </div>
  );
}
