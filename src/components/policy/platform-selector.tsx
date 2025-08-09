"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Github, 
  MessageSquare, 
  HardDrive, 
  Users, 
  CheckCircle2,
  Circle 
} from "lucide-react";

const platforms = [
  { 
    id: "github", 
    name: "GitHub", 
    icon: Github,
    color: "text-slate-700",
    connected: true
  },
  { 
    id: "slack", 
    name: "Slack", 
    icon: MessageSquare,
    color: "text-purple-600",
    connected: true
  },
  { 
    id: "drive", 
    name: "Google Drive", 
    icon: HardDrive,
    color: "text-blue-600",
    connected: true
  },
  { 
    id: "teams", 
    name: "Microsoft Teams", 
    icon: Users,
    color: "text-indigo-600",
    connected: false
  },
];

export function PlatformSelectionCard() {
  const [selected, setSelected] = useState<string[]>(["github", "slack"]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleToggleSelection = (platformId: string) => {
    const platform = platforms.find(p => p.id === platformId);
    if (!platform?.connected) return;
    
    setSelected(prev => 
      prev.includes(platformId)
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const handleStartAnalysis = async () => {
    setIsAnalyzing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsAnalyzing(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Platform Selection
          <Badge variant="secondary">
            {selected.length} selected
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Select platforms to analyze for policy compliance
        </p>
        
        <div className="grid grid-cols-2 gap-3 mb-6">
          {platforms.map((platform) => {
            const Icon = platform.icon;
            const isSelected = selected.includes(platform.id);
            const isDisabled = !platform.connected;
            
            return (
              <Button
                key={platform.id}
                variant={isSelected ? "default" : "outline"}
                onClick={() => handleToggleSelection(platform.id)}
                disabled={isDisabled}
                className={`flex flex-col h-20 gap-2 relative ${
                  isDisabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {/* Connection Status Indicator */}
                <div className="absolute top-2 right-2">
                  {platform.connected ? (
                    <CheckCircle2 className="w-3 h-3 text-green-500" />
                  ) : (
                    <Circle className="w-3 h-3 text-gray-400" />
                  )}
                </div>
                
                <Icon className={`w-5 h-5 ${platform.color}`} />
                <span className="text-xs font-medium">{platform.name}</span>
                
                {!platform.connected && (
                  <Badge variant="outline" className="text-xs">
                    Not Connected
                  </Badge>
                )}
              </Button>
            );
          })}
        </div>
        
        <Button 
          className="w-full" 
          disabled={selected.length === 0 || isAnalyzing}
          onClick={handleStartAnalysis}
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Analyzing...
            </>
          ) : (
            `Start Analysis (${selected.length} platforms)`
          )}
        </Button>
        
        {selected.length === 0 && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Select at least one connected platform to continue
          </p>
        )}
      </CardContent>
    </Card>
  );
}
