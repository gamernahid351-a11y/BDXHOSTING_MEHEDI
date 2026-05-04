import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, Users, Bot, Settings, LogOut, TerminalSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/packages", label: "Packages", icon: Package },
    { href: "/users", label: "Users", icon: Users },
    { href: "/bots", label: "Instances", icon: Bot },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="w-64 border-r bg-card flex flex-col h-full h-[100dvh] sticky top-0">
      <div className="p-6 border-b flex items-center gap-3">
        <div className="h-8 w-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
          <TerminalSquare size={18} />
        </div>
        <div className="font-display font-bold text-xl tracking-tight">NXT Hosting</div>
      </div>
      
      <div className="flex-1 overflow-auto py-6 px-4 flex flex-col gap-1">
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">
          Control Panel
        </div>
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon size={18} className={cn(isActive ? "text-primary" : "text-muted-foreground")} />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t">
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive w-full transition-all duration-200">
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}