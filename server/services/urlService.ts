import { storage } from "../storage";
import type { InsertUrl } from "@shared/schema";
import { generateQRCode } from "./qrService";
import bcrypt from "bcrypt";

export class UrlService {
  async createUrl(data: InsertUrl & { password?: string }) {
    // Check custom alias availability
    if (data.customAlias) {
      const exists = await storage.checkCustomAlias(data.customAlias);
      if (exists) {
        throw new Error("Custom alias already exists");
      }
    }

    // Hash password if provided
    let hashedPassword;
    if (data.password) {
      hashedPassword = await bcrypt.hash(data.password, 10);
    }

    // Create URL
    const url = await storage.createUrl({
      ...data,
      password: hashedPassword,
    });

    // Generate QR code
    const baseUrl = process.env.BASE_URL || 'https://linkshort.com';
    const shortUrl = `${baseUrl}/${url.shortCode}`;
    const qrCode = await generateQRCode(shortUrl);
    
    // Update URL with QR code
    const updatedUrl = await storage.updateUrl(url.id, { qrCode });
    
    return {
      ...updatedUrl,
      shortUrl,
    };
  }

  async validatePassword(urlId: string, password: string): Promise<boolean> {
    const url = await storage.getUrl(urlId);
    if (!url?.password) return true;
    
    return await bcrypt.compare(password, url.password);
  }

  isUrlExpired(url: { expiresAt: Date | null }): boolean {
    if (!url.expiresAt) return false;
    return new Date() > url.expiresAt;
  }

  async getPublicUrlData(shortCode: string) {
    const url = await storage.getUrlByShortCode(shortCode);
    if (!url) return null;

    return {
      id: url.id,
      title: url.title,
      hasPassword: !!url.password,
      isExpired: await this.isUrlExpired(url),
      originalUrl: url.originalUrl,
    };
  }
}

export const urlService = new UrlService();
