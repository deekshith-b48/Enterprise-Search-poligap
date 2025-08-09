"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  FileText,
  Shield,
  BookOpen,
  AlertTriangle,
  Settings 
} from "lucide-react";

export function PolicySidebar() {
  const pathname = usePathname();
  
  const items = [
    {
      name: "Dashboard",
      icon: <FileText className="w-4 h-4" />,
      href: "/policy-analyzer"
    },
    {
      name: "Policies",
      icon: <Shield className="w-4 h-4" />,
      href: "/policy-analyzer/policies"
    },
    {
      name: "Reports",
      icon: <BookOpen className="w-4 h-4" />,
      href: "/policy-analyzer/reports"
    },
    {
      name: "Risk Alerts",
      icon: <AlertTriangle className="w-4 h-4" />,
      href: "/policy-analyzer/alerts"
    },
    {
      name: "Settings",
      icon: <Settings className="w-4 h-4" />,
      href: "/policy-analyzer/settings"
    }
  ];

  return (
    <div className="w-56 border-r h-full p-4 bg-background">
      <h3 className="font-semibold mb-6 text-foreground">Policy Center</h3>
      <nav className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
              pathname === item.href
                ? "bg-accent font-medium text-accent-foreground"
                : "hover:bg-accent/50 text-foreground"
            }`}
          >
            {item.icon}
            {item.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
