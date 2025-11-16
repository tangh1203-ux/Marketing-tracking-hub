import prisma from '../config/database';
import logger from '../config/logger';
import metricsService from './metrics.service';

export interface TrackEventDto {
  campaignId: string;
  eventType: string;
  userId?: string;
  sessionId: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  metadata?: any;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
}

export interface TrackConversionDto {
  campaignId: string;
  userId: string;
  conversionType?: string;
  conversionValue?: number;
  firstTouchCampaignId?: string;
  touchpoints?: number;
  metadata?: any;
}

export class TrackingService {
  /**
   * Track a marketing event (click, impression, page view, etc.)
   */
  async trackEvent(data: TrackEventDto) {
    try {
      // Verify campaign exists
      const campaign = await prisma.campaign.findUnique({
        where: { id: data.campaignId },
      });

      if (!campaign) {
        throw new Error(`Campaign with ID ${data.campaignId} not found`);
      }

      // Create tracking event
      const event = await prisma.trackingEvent.create({
        data: {
          campaignId: data.campaignId,
          eventType: data.eventType,
          userId: data.userId,
          sessionId: data.sessionId,
          utmSource: data.utmSource,
          utmMedium: data.utmMedium,
          utmCampaign: data.utmCampaign,
          utmTerm: data.utmTerm,
          utmContent: data.utmContent,
          metadata: data.metadata,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          referrer: data.referrer,
        },
      });

      logger.info(`Tracked event: ${event.eventType} for campaign ${data.campaignId}`);

      // Update metrics asynchronously
      metricsService.updateCampaignMetrics(data.campaignId).catch(err => {
        logger.error('Error updating metrics after event tracking:', err);
      });

      return event;
    } catch (error) {
      logger.error('Error tracking event:', error);
      throw error;
    }
  }

  /**
   * Track a conversion (signup, purchase, etc.)
   */
  async trackConversion(data: TrackConversionDto) {
    try {
      // Verify campaign exists
      const campaign = await prisma.campaign.findUnique({
        where: { id: data.campaignId },
      });

      if (!campaign) {
        throw new Error(`Campaign with ID ${data.campaignId} not found`);
      }

      // Check if user already converted
      const existingConversion = await prisma.conversion.findUnique({
        where: { userId: data.userId },
      });

      if (existingConversion) {
        logger.warn(`User ${data.userId} already has a conversion`);
        return existingConversion;
      }

      // Calculate touchpoints if not provided
      let touchpoints = data.touchpoints;
      if (!touchpoints) {
        const userEvents = await prisma.trackingEvent.findMany({
          where: {
            userId: data.userId,
            campaignId: data.campaignId,
          },
        });
        touchpoints = userEvents.length;
      }

      // Create conversion
      const conversion = await prisma.conversion.create({
        data: {
          campaignId: data.campaignId,
          userId: data.userId,
          conversionType: data.conversionType || 'signup',
          conversionValue: data.conversionValue,
          firstTouchCampaignId: data.firstTouchCampaignId || data.campaignId,
          touchpoints,
          metadata: data.metadata,
        },
      });

      logger.info(`Tracked conversion: ${conversion.id} for user ${data.userId}`);

      // Update metrics asynchronously
      metricsService.updateCampaignMetrics(data.campaignId).catch(err => {
        logger.error('Error updating metrics after conversion tracking:', err);
      });

      return conversion;
    } catch (error) {
      logger.error('Error tracking conversion:', error);
      throw error;
    }
  }

  /**
   * Get events for a campaign
   */
  async getCampaignEvents(
    campaignId: string,
    filters?: {
      eventType?: string;
      userId?: string;
      startDate?: Date;
      endDate?: Date;
    }
  ) {
    try {
      const whereClause: any = { campaignId };

      if (filters?.eventType) {
        whereClause.eventType = filters.eventType;
      }
      if (filters?.userId) {
        whereClause.userId = filters.userId;
      }
      if (filters?.startDate || filters?.endDate) {
        whereClause.timestamp = {};
        if (filters.startDate) {
          whereClause.timestamp.gte = filters.startDate;
        }
        if (filters.endDate) {
          whereClause.timestamp.lte = filters.endDate;
        }
      }

      const events = await prisma.trackingEvent.findMany({
        where: whereClause,
        orderBy: { timestamp: 'desc' },
        take: 100, // Limit to 100 most recent events
      });

      return events;
    } catch (error) {
      logger.error('Error getting campaign events:', error);
      throw error;
    }
  }

  /**
   * Get conversions for a campaign
   */
  async getCampaignConversions(
    campaignId: string,
    filters?: {
      conversionType?: string;
      startDate?: Date;
      endDate?: Date;
    }
  ) {
    try {
      const whereClause: any = { campaignId };

      if (filters?.conversionType) {
        whereClause.conversionType = filters.conversionType;
      }
      if (filters?.startDate || filters?.endDate) {
        whereClause.timestamp = {};
        if (filters.startDate) {
          whereClause.timestamp.gte = filters.startDate;
        }
        if (filters.endDate) {
          whereClause.timestamp.lte = filters.endDate;
        }
      }

      const conversions = await prisma.conversion.findMany({
        where: whereClause,
        orderBy: { timestamp: 'desc' },
      });

      return conversions;
    } catch (error) {
      logger.error('Error getting campaign conversions:', error);
      throw error;
    }
  }
}

export default new TrackingService();
