import { PolicySidebar } from "@/components/policy/sidebar";

export default function PolicyAnalyzerLayout({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  return (
    <div className="flex h-full">
      <PolicySidebar />
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
