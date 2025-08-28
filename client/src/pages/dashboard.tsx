import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { User, DashboardStats, UrlWithStats } from "@shared/schema";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { StatsCards } from "@/components/stats-cards";
import { UrlForm } from "@/components/url-form";
import { UrlTable } from "@/components/url-table";
import { AnalyticsChart } from "@/components/analytics-chart";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Moon, Sun, ChevronDown, LogOut } from "lucide-react";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, authLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats/dashboard"],
    retry: false,
    enabled: !!user,
  });

  const { data: urls, isLoading: urlsLoading } = useQuery<UrlWithStats[]>({
    queryKey: ["/api/urls"],
    retry: false,
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const userInitials = (user as User)?.firstName && (user as User)?.lastName 
    ? `${(user as User).firstName![0]}${(user as User).lastName![0]}` 
    : (user as User)?.email?.[0]?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-primary" data-testid="logo">LinkShort</h1>
              </div>
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  <a 
                    href="#" 
                    className="text-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    data-testid="link-dashboard"
                  >
                    Dashboard
                  </a>
                  <a 
                    href="#" 
                    className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    data-testid="link-analytics"
                  >
                    Analytics
                  </a>
                  <a 
                    href="#" 
                    className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    data-testid="link-api"
                  >
                    API
                  </a>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                data-testid="button-theme-toggle"
              >
                {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="flex items-center space-x-2 text-sm bg-muted hover:bg-muted/80 rounded-full px-3 py-2"
                    data-testid="button-user-menu"
                  >
                    <Avatar className="w-6 h-6">
                      <AvatarImage src={(user as User)?.profileImageUrl || undefined} />
                      <AvatarFallback className="text-xs">{userInitials}</AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-foreground">
                      {(user as User)?.firstName ? `${(user as User).firstName} ${(user as User).lastName}` : (user as User)?.email}
                    </span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <StatsCards stats={stats} isLoading={statsLoading} />

        {/* Quick Actions & Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Create New Link */}
          <div className="lg:col-span-1">
            <UrlForm />
          </div>

          {/* Analytics Chart */}
          <div className="lg:col-span-2">
            <AnalyticsChart />
          </div>
        </div>

        {/* Recent Links Table */}
        <UrlTable urls={urls} isLoading={urlsLoading} />
      </div>
    </div>
  );
}
