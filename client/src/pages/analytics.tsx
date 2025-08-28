import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import type { Url, AnalyticsData } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function Analytics() {
  const params = useParams();
  const urlId = params.id;
  const { toast } = useToast();

  const { data: url, isLoading: urlLoading, error: urlError } = useQuery<Url>({
    queryKey: ["/api/urls", urlId],
    retry: false,
    enabled: !!urlId,
  });

  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useQuery<AnalyticsData>({
    queryKey: ["/api/urls", urlId, "analytics"],
    retry: false,
    enabled: !!urlId,
  });

  useEffect(() => {
    if (urlError && isUnauthorizedError(urlError as Error)) {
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
  }, [urlError, toast]);

  if (urlLoading || analyticsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!url) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">URL Not Found</h1>
          <Link href="/">
            <Button data-testid="button-back-home">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const clicksData = {
    labels: analytics?.clicksByDay.map((d: any) => d.date) || [],
    datasets: [
      {
        label: 'Clicks',
        data: analytics?.clicksByDay.map((d: any) => d.clicks) || [],
        borderColor: 'hsl(var(--primary))',
        backgroundColor: 'hsla(var(--primary), 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const countriesData = {
    labels: analytics?.topCountries.map((c: any) => c.country) || [],
    datasets: [
      {
        label: 'Clicks',
        data: analytics?.topCountries.map((c: any) => c.clicks) || [],
        backgroundColor: 'hsl(var(--primary))',
      },
    ],
  };

  const devicesData = {
    labels: analytics?.topDevices.map((d: any) => d.device) || [],
    datasets: [
      {
        label: 'Clicks',
        data: analytics?.topDevices.map((d: any) => d.clicks) || [],
        backgroundColor: 'hsl(var(--accent))',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="text-analytics-title">
                Analytics
              </h1>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm text-muted-foreground" data-testid="text-short-url">
                  linkshort.ly/{url.shortCode}
                </span>
                <Button variant="ghost" size="sm" asChild>
                  <a 
                    href={url.originalUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    data-testid="link-original-url"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Clicks Over Time */}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle data-testid="text-clicks-over-time">Clicks Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <Line
                  data={clicksData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      x: {
                        grid: {
                          display: false,
                        },
                      },
                      y: {
                        beginAtZero: true,
                      },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Top Countries */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-top-countries">Top Countries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <Bar
                  data={countriesData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      x: {
                        grid: {
                          display: false,
                        },
                      },
                      y: {
                        beginAtZero: true,
                      },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Top Devices */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-top-devices">Top Devices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <Bar
                  data={devicesData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      x: {
                        grid: {
                          display: false,
                        },
                      },
                      y: {
                        beginAtZero: true,
                      },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Clicks</p>
                  <p className="text-3xl font-bold text-foreground" data-testid="stat-total-clicks">
                    {analytics?.clicksByDay.reduce((sum: number, day: any) => sum + day.clicks, 0) || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Top Country</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-top-country">
                    {analytics?.topCountries[0]?.country || 'N/A'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Top Device</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-top-device">
                    {analytics?.topDevices[0]?.device || 'N/A'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Top Referrer</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-top-referrer">
                    {analytics?.topReferrers[0]?.referrer || 'Direct'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
