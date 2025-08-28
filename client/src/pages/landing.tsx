import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun, Link, BarChart3, QrCode, Lock, Users, Code, Tags } from "lucide-react";

export default function Landing() {
  const { theme, toggleTheme } = useTheme();

  const handleGetStarted = () => {
    window.location.href = "/api/login";
  };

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
              <Button onClick={handleGetStarted} data-testid="button-login">
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center py-20 animate-fadeIn">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
              Shorten URLs with{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Intelligence
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed" data-testid="text-hero-description">
              Create powerful short links with advanced analytics, custom domains, and team collaboration.
              Perfect for marketers, developers, and businesses.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Button
                size="lg"
                onClick={handleGetStarted}
                className="transform hover:scale-105 transition-transform"
                data-testid="button-get-started"
              >
                Get Started Free
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="transition-all"
                data-testid="button-view-demo"
              >
                View Demo
              </Button>
            </div>

            {/* Quick URL Shortener */}
            <Card className="max-w-2xl mx-auto shadow-lg">
              <CardContent className="p-8">
                <h3 className="text-lg font-semibold mb-4" data-testid="text-try-now">
                  Try it now - No signup required
                </h3>
                <div className="flex gap-3">
                  <Input
                    type="url"
                    placeholder="Enter your long URL here..."
                    className="flex-1"
                    data-testid="input-url"
                  />
                  <Button
                    className="bg-accent hover:bg-accent/90 text-accent-foreground"
                    data-testid="button-shorten"
                  >
                    Shorten
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="text-features-title">
              Everything you need to manage links
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-features-description">
              Professional URL shortening with advanced analytics, team collaboration, and enterprise security.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-primary/10 dark:bg-primary/20 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="text-primary text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-feature-analytics">
                  Advanced Analytics
                </h3>
                <p className="text-muted-foreground">
                  Track clicks, geographic data, device types, and referrers with real-time insights.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-accent/10 dark:bg-accent/20 rounded-lg flex items-center justify-center mb-4">
                  <QrCode className="text-accent text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-feature-qr">
                  QR Code Generation
                </h3>
                <p className="text-muted-foreground">
                  Generate QR codes for easy sharing across print and digital media.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-chart-1/10 dark:bg-chart-1/20 rounded-lg flex items-center justify-center mb-4">
                  <Lock className="text-chart-1 text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-feature-password">
                  Password Protection
                </h3>
                <p className="text-muted-foreground">
                  Secure your links with passwords and expiration dates.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-chart-2/10 dark:bg-chart-2/20 rounded-lg flex items-center justify-center mb-4">
                  <Users className="text-chart-2 text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-feature-team">
                  Team Collaboration
                </h3>
                <p className="text-muted-foreground">
                  Share dashboards and manage links with your team members.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-chart-3/10 dark:bg-chart-3/20 rounded-lg flex items-center justify-center mb-4">
                  <Code className="text-chart-3 text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-feature-api">
                  Developer API
                </h3>
                <p className="text-muted-foreground">
                  Integrate with your applications using our comprehensive REST API.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
              <CardContent className="p-0">
                <div className="w-12 h-12 bg-chart-4/10 dark:bg-chart-4/20 rounded-lg flex items-center justify-center mb-4">
                  <Tags className="text-chart-4 text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-feature-organization">
                  Link Organization
                </h3>
                <p className="text-muted-foreground">
                  Organize your links with tags and folders for easy management.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
