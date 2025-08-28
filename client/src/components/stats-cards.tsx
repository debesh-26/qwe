import { Card, CardContent } from "@/components/ui/card";
import { Link, BarChart3, CheckCircle, TrendingUp } from "lucide-react";
import type { DashboardStats } from "@shared/schema";

interface StatsCardsProps {
  stats?: DashboardStats;
  isLoading: boolean;
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-20"></div>
                  <div className="h-8 bg-muted rounded w-16"></div>
                </div>
                <div className="w-12 h-12 bg-muted rounded-full"></div>
              </div>
              <div className="h-3 bg-muted rounded w-24 mt-2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="bg-gradient-to-br from-card via-card to-primary/5 border-border/50 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Links</p>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-total-links">
                {stats?.totalLinks || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center">
              <Link className="text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card via-card to-accent/5 border-border/50 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Clicks</p>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-total-clicks">
                {stats?.totalClicks || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-accent/10 dark:bg-accent/20 rounded-full flex items-center justify-center">
              <BarChart3 className="text-accent" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card via-card to-chart-1/5 border-border/50 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg. CTR</p>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-avg-ctr">
                {stats?.avgCtr.toFixed(1) || "0.0"}%
              </p>
            </div>
            <div className="w-12 h-12 bg-chart-1/10 dark:bg-chart-1/20 rounded-full flex items-center justify-center">
              <TrendingUp className="text-chart-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card via-card to-chart-2/5 border-border/50 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Links</p>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-active-links">
                {stats?.activeLinks || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-chart-2/10 dark:bg-chart-2/20 rounded-full flex items-center justify-center">
              <CheckCircle className="text-chart-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
