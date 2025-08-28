import { storage } from "../storage";
import type { InsertVisit } from "@shared/schema";
import { Request } from "express";

export class AnalyticsService {
  async recordVisit(urlId: string, req: Request): Promise<void> {
    const userAgent = req.get('User-Agent') || '';
    const ip = req.ip || req.connection.remoteAddress || '';
    
    // Parse device info from user agent
    const deviceInfo = this.parseUserAgent(userAgent);
    
    // Get location info (simplified - in production, use a GeoIP service)
    const locationInfo = await this.getLocationFromIp(ip);
    
    const visitData: InsertVisit = {
      urlId,
      ip,
      country: locationInfo.country,
      city: locationInfo.city,
      device: deviceInfo.device,
      browser: deviceInfo.browser,
      os: deviceInfo.os,
      referrer: req.get('Referer') || null,
      userAgent,
    };

    await storage.recordVisit(visitData);
  }

  private parseUserAgent(userAgent: string) {
    // Simplified user agent parsing - in production, use a library like ua-parser-js
    const isMobile = /Mobile|Android|iPhone|iPad/.test(userAgent);
    const device = isMobile ? 'Mobile' : 'Desktop';
    
    let browser = 'Unknown';
    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';
    
    let os = 'Unknown';
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';
    
    return { device, browser, os };
  }

  private async getLocationFromIp(ip: string): Promise<{ country: string; city: string }> {
    // Simplified location detection - in production, use a service like MaxMind or IP2Location
    // For now, return mock data
    return {
      country: 'Unknown',
      city: 'Unknown',
    };
  }

  async getRealTimeStats(userId: string) {
    const stats = await storage.getDashboardStats(userId);
    return stats;
  }
}

export const analyticsService = new AnalyticsService();
