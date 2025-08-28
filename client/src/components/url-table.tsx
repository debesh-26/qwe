import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { QrModal } from "./qr-modal";
import {
  Copy,
  QrCode,
  BarChart3,
  Edit,
  Trash,
  ExternalLink,
  Filter,
  Tag,
  Link,
  CheckCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { UrlWithStats } from "@shared/schema";
import { Link as RouterLink } from "wouter";

interface UrlTableProps {
  urls?: UrlWithStats[];
  isLoading: boolean;
}

export function UrlTable({ urls, isLoading }: UrlTableProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<UrlWithStats | null>(null);

  const deleteUrlMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/urls/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/urls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      toast({
        title: "Success",
        description: "URL deleted successfully",
      });
      setDeleteId(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete URL",
        variant: "destructive",
      });
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
    });
  };

  const getStatusBadge = (url: UrlWithStats) => {
    if (url.isExpired) {
      return (
        <Badge variant="destructive" className="text-xs">
          <Clock className="w-3 h-3 mr-1" />
          Expired
        </Badge>
      );
    }
    if (url.expiresAt && new Date(url.expiresAt) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)) {
      return (
        <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-600 dark:text-yellow-400">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Expires Soon
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-xs border-green-500 text-green-600 dark:text-green-400">
        <CheckCircle className="w-3 h-3 mr-1" />
        Active
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Recent Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="w-8 h-8 bg-muted rounded-md"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
                <div className="h-4 bg-muted rounded w-16"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle data-testid="text-recent-links">Recent Links</CardTitle>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="text-muted-foreground w-4 h-4" />
                <select className="bg-background border border-input rounded-md px-3 py-1 text-sm">
                  <option>All Links</option>
                  <option>Active</option>
                  <option>Expired</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <Tag className="text-muted-foreground w-4 h-4" />
                <select className="bg-background border border-input rounded-md px-3 py-1 text-sm">
                  <option>All Tags</option>
                  <option>Marketing</option>
                  <option>Social</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!urls?.length ? (
            <div className="text-center py-12">
              <Link className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2" data-testid="text-no-links">
                No links yet
              </h3>
              <p className="text-muted-foreground">
                Create your first short link to get started
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Link</TableHead>
                  <TableHead>Original URL</TableHead>
                  <TableHead>Clicks</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {urls.map((url) => (
                  <TableRow key={url.id} className="hover:bg-muted/30 transition-colors" data-testid={`row-url-${url.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                          url.customAlias 
                            ? 'bg-primary/10 dark:bg-primary/20' 
                            : 'bg-accent/10 dark:bg-accent/20'
                        }`}>
                          <Link className={`text-xs ${
                            url.customAlias ? 'text-primary' : 'text-accent'
                          }`} />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-foreground" data-testid={`text-short-code-${url.id}`}>
                            short.ly/{url.shortCode}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {url.customAlias ? 'Custom alias' : 'Auto-generated'}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-xs">
                        <div className="text-sm text-foreground truncate" data-testid={`text-original-url-${url.id}`}>
                          {url.originalUrl}
                        </div>
                        {url.tags && url.tags.length > 0 && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {url.tags.slice(0, 3).map((tag, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {url.tags.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{url.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm font-medium text-foreground" data-testid={`text-total-clicks-${url.id}`}>
                          {url.totalClicks}
                        </div>
                        <div className="text-xs text-muted-foreground" data-testid={`text-clicks-today-${url.id}`}>
                          +{url.clicksToday} today
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {url.createdAt ? new Date(url.createdAt).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(url)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => copyToClipboard(`https://short.ly/${url.shortCode}`)}
                          title="Copy Link"
                          data-testid={`button-copy-${url.id}`}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setQrUrl(url)}
                          title="QR Code"
                          data-testid={`button-qr-${url.id}`}
                        >
                          <QrCode className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" asChild title="Analytics">
                          <RouterLink href={`/analytics/${url.id}`} data-testid={`link-analytics-${url.id}`}>
                            <BarChart3 className="h-4 w-4" />
                          </RouterLink>
                        </Button>
                        <Button variant="ghost" size="icon" asChild title="Visit URL">
                          <a 
                            href={url.originalUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            data-testid={`link-visit-${url.id}`}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(url.id)}
                          title="Delete"
                          className="text-destructive hover:text-destructive/80"
                          data-testid={`button-delete-${url.id}`}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the URL and all its analytics data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteUrlMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* QR Code Modal */}
      <QrModal
        url={qrUrl}
        isOpen={!!qrUrl}
        onClose={() => setQrUrl(null)}
      />
    </>
  );
}
