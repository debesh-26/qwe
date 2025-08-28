import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { UrlWithStats } from "@shared/schema";

interface QrModalProps {
  url: UrlWithStats | null;
  isOpen: boolean;
  onClose: () => void;
}

export function QrModal({ url, isOpen, onClose }: QrModalProps) {
  const { toast } = useToast();

  if (!url) return null;

  const shortUrl = `https://short.ly/${url.shortCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl).then(() => {
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
    });
  };

  const downloadQR = () => {
    if (url.qrCode) {
      const link = document.createElement('a');
      link.download = `qr-${url.shortCode}.png`;
      link.href = url.qrCode;
      link.click();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle data-testid="text-qr-title">QR Code</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2" data-testid="text-qr-url">
              {shortUrl}
            </p>
            {url.title && (
              <p className="text-sm font-medium text-foreground mb-4" data-testid="text-qr-link-title">
                {url.title}
              </p>
            )}
          </div>

          <div className="flex justify-center">
            {url.qrCode ? (
              <img 
                src={url.qrCode} 
                alt="QR Code" 
                className="w-48 h-48 border rounded-lg"
                data-testid="img-qr-code"
              />
            ) : (
              <div className="w-48 h-48 border rounded-lg bg-muted flex items-center justify-center">
                <p className="text-muted-foreground text-sm">QR Code not available</p>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={copyToClipboard}
              data-testid="button-copy-qr"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Link
            </Button>
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={downloadQR}
              disabled={!url.qrCode}
              data-testid="button-download-qr"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
