import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";

interface UrlInfo {
  id: string;
  title?: string;
  hasPassword: boolean;
  isExpired: boolean;
  originalUrl: string;
}
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest } from "@/lib/queryClient";

export default function RedirectPage() {
  const params = useParams();
  const shortCode = params.shortCode;
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { data: urlInfo, isLoading } = useQuery<UrlInfo>({
    queryKey: ["/api/url-info", shortCode],
    retry: false,
    enabled: !!shortCode,
  });

  const verifyPasswordMutation = useMutation({
    mutationFn: async (password: string) => {
      const response = await apiRequest(
        "POST",
        `/api/verify-password/${shortCode}`,
        { password }
      );
      return response.json();
    },
    onSuccess: (data) => {
      window.location.href = data.originalUrl;
    },
    onError: (error: any) => {
      if (error.message?.includes("401")) {
        setError("Invalid password. Please try again.");
      } else {
        setError("An error occurred. Please try again.");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    verifyPasswordMutation.mutate(password);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!urlInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="text-not-found">
              Link Not Found
            </h1>
            <p className="text-muted-foreground">
              This link doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (urlInfo.isExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="text-expired">
              Link Expired
            </h1>
            <p className="text-muted-foreground">
              This link has expired and is no longer accessible.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!urlInfo.hasPassword) {
    // If no password required, redirect immediately
    window.location.href = urlInfo.originalUrl;
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="text-primary" />
          </div>
          <CardTitle data-testid="text-password-required">Password Required</CardTitle>
          <p className="text-sm text-muted-foreground">
            This link is password protected. Please enter the password to continue.
          </p>
          {urlInfo.title && (
            <p className="text-sm font-medium text-foreground mt-2" data-testid="text-link-title">
              {urlInfo.title}
            </p>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                data-testid="input-password"
              />
            </div>
            
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription data-testid="text-error">{error}</AlertDescription>
              </Alert>
            )}
            
            <Button
              type="submit"
              className="w-full"
              disabled={verifyPasswordMutation.isPending}
              data-testid="button-submit"
            >
              {verifyPasswordMutation.isPending ? "Verifying..." : "Continue"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
