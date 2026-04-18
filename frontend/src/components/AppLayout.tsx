import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, MessageSquare, Briefcase, Calendar,
  LogOut, GraduationCap, Bell, Menu, X, ChevronRight
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import collegeLogo from "@/assets/college-logo.png";
import type { StudentData } from "@/App";
import PortalFooter from "./PortalFooter";

interface AppLayoutProps {
  student: StudentData;
  onLogout: () => void;
}

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Academics", path: "/academics", icon: GraduationCap },
  { label: "Academic Core", path: "/academic", icon: BookOpen },
  { label: "Discussion Hub", path: "/discussion", icon: MessageSquare },
  { label: "Career & Placement", path: "/career", icon: Briefcase },
  { label: "Campus Activities", path: "/activities", icon: Calendar },
];

const AppLayout = ({ student, onLogout }: AppLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentPage = navItems.find((n) => location.pathname === n.path)?.label || "Dashboard";

  const handleNav = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sidebar-primary/20 flex items-center justify-center flex-shrink-0 p-1">
            <img src={collegeLogo} alt="logo" className="w-full h-full object-contain brightness-200" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-xs font-display font-bold text-sidebar-foreground leading-tight">Campus Insight</p>
              <p className="text-[10px] text-sidebar-foreground/50">Student Portal</p>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <item.icon size={18} className="flex-shrink-0" />
              {sidebarOpen && (
                <>
                  <span className="flex-1 text-left text-xs">{item.label}</span>
                  {active && <ChevronRight size={14} />}
                  {item.label === "Discussion Hub" && !active && (
                    <Badge className="text-[9px] h-4 px-1.5 bg-sidebar-primary/20 text-sidebar-primary border-0">3</Badge>
                  )}
                </>
              )}
              {!sidebarOpen && item.label === "Discussion Hub" && (
                <span className="absolute right-1.5 top-1.5 w-2 h-2 rounded-full bg-sidebar-primary" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Student mini profile */}
      {sidebarOpen && (
        <div className="mx-3 mb-3 p-3 rounded-xl bg-sidebar-accent/50 border border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-sidebar-primary flex items-center justify-center flex-shrink-0">
              <GraduationCap size={14} className="text-sidebar-primary-foreground" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-sidebar-foreground truncate">{student.name}</p>
              <p className="text-[10px] text-sidebar-foreground/50 truncate">{student.registerNo}</p>
            </div>
          </div>
        </div>
      )}

      {/* Logout */}
      <div className="px-3 pb-4">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-sidebar-foreground/70 hover:bg-destructive/20 hover:text-destructive transition-all duration-200"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {sidebarOpen && <span className="text-xs">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col flex-shrink-0 transition-all duration-300 shadow-sidebar relative z-20 ${
          sidebarOpen ? "w-56" : "w-16"
        }`}
        style={{ background: "hsl(var(--sidebar-background))" }}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center shadow-md border-2 border-background z-30"
        >
          {sidebarOpen ? <X size={10} /> : <Menu size={10} />}
        </button>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 flex flex-col shadow-sidebar z-50"
            style={{ background: "hsl(var(--sidebar-background))" }}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 md:px-6 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setMobileOpen(true)}>
              <Menu size={18} className="text-foreground" />
            </button>
            <div>
              <h2 className="text-sm font-display font-semibold text-foreground">{currentPage}</h2>
              <p className="text-xs text-muted-foreground hidden sm:block">Campus Insight Hub</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-xl hover:bg-muted transition-colors">
              <Bell size={18} className="text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive border-2 border-card" />
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground"
                style={{ background: "var(--gradient-hero)" }}>
                {student.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-foreground">{student.name.split(" ")[0]}</p>
                <p className="text-[10px] text-muted-foreground">{student.registerNo}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="animate-fade-in">
            <Outlet />
          </div>
          <PortalFooter />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
