import prisma from '../config/database';
import logger from '../config/logger';

export interface CampaignMetricsData {
  impressions: number;
  clicks: number;
  uniqueVisitors: number;
  signups: number;
  conversions: number;
  conversionRate: number;
  totalSpend: number;
  totalRevenue: number;
  cac: number; // Customer Acquisition Cost
  roas: number; // Return on Ad Spend
  cpc: number; // Cost Per Click
  cpm: number; // Cost Per Mille (1000 impressions)
}

export class MetricsService {
  /**
   * Calculate all metrics for a specific campaign
   */
  async calculateCampaignMetrics(campaignId: string): Promise<CampaignMetricsData> {
    try {
      // Fetch campaign data
      const campaign = await prisma.campaign.findUnique({
        where: { id: campaignId },
        include: {
          events: true,
          conversions: true,
        },
      });

      if (!campaign) {
        throw new Error(`Campaign with ID ${campaignId} not found`);
      }

      // Calculate traffic metrics
      const impressions = campaign.events.filter(e => e.eventType === 'impression').length;
      const clicks = campaign.events.filter(e => e.eventType === 'click').length;
      const uniqueVisitors = new Set(
        campaign.events.filter(e => e.userId).map(e => e.userId)
      ).size;

      // Calculate conversion metrics
      const signups = campaign.conversions.filter(c => c.conversionType === 'signup').length;
      const conversions = campaign.conversions.length;
      const conversionRate = clicks > 0 ? (signups / clicks) * 100 : 0;

      // Calculate financial metrics
      const totalSpend = campaign.budget;
      const totalRevenue = campaign.conversions.reduce(
        (sum, conversion) => sum + (conversion.conversionValue || 0),
        0
      );

      // CAC: Customer Acquisition Cost = Total Spend / Number of Conversions
      const cac = conversions > 0 ? totalSpend / conversions : 0;

      // ROAS: Return on Ad Spend = Total Revenue / Total Spend
      const roas = totalSpend > 0 ? totalRevenue / totalSpend : 0;

      // CPC: Cost Per Click = Total Spend / Number of Clicks
      const cpc = clicks > 0 ? totalSpend / clicks : 0;

      // CPM: Cost Per Mille = (Total Spend / Impressions) * 1000
      const cpm = impressions > 0 ? (totalSpend / impressions) * 1000 : 0;

      const metrics: CampaignMetricsData = {
        impressions,
        clicks,
        uniqueVisitors,
        signups,
        conversions,
        conversionRate: parseFloat(conversionRate.toFixed(2)),
        totalSpend: parseFloat(totalSpend.toFixed(2)),
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        cac: parseFloat(cac.toFixed(2)),
        roas: parseFloat(roas.toFixed(2)),
        cpc: parseFloat(cpc.toFixed(2)),
        cpm: parseFloat(cpm.toFixed(2)),
      };

      logger.info(`Calculated metrics for campaign ${campaignId}`, metrics);
      return metrics;
    } catch (error) {
      logger.error(`Error calculating metrics for campaign ${campaignId}:`, error);
      throw error;
    }
  }

  /**
   * Update or create campaign metrics in the database
   */
  async updateCampaignMetrics(campaignId: string): Promise<void> {
    try {
      const metrics = await this.calculateCampaignMetrics(campaignId);

      await prisma.campaignMetrics.upsert({
        where: { campaignId },
        create: {
          campaignId,
          ...metrics,
          lastCalculated: new Date(),
        },
        update: {
          ...metrics,
          lastCalculated: new Date(),
        },
      });

      logger.info(`Updated metrics for campaign ${campaignId}`);
    } catch (error) {
      logger.error(`Error updating metrics for campaign ${campaignId}:`, error);
      throw error;
    }
  }

  /**
   * Get stored metrics for a campaign
   */
  async getCampaignMetrics(campaignId: string) {
    try {
      const metrics = await prisma.campaignMetrics.findUnique({
        where: { campaignId },
        include: {
          campaign: {
            select: {
              id: true,
              name: true,
              source: true,
              medium: true,
              startDate: true,
              endDate: true,
              status: true,
            },
          },
        },
      });

      if (!metrics) {
        // If metrics don't exist, calculate them
        await this.updateCampaignMetrics(campaignId);
        return await this.getCampaignMetrics(campaignId);
      }

      return metrics;
    } catch (error) {
      logger.error(`Error getting metrics for campaign ${campaignId}:`, error);
      throw error;
    }
  }

  /**
   * Get aggregated metrics across all campaigns
   */
  async getAggregatedMetrics(filters?: {
    startDate?: Date;
    endDate?: Date;
    source?: string;
    status?: string;
  }) {
    try {
      const whereClause: any = {};

      if (filters?.startDate) {
        whereClause.startDate = { gte: filters.startDate };
      }
      if (filters?.endDate) {
        whereClause.endDate = { lte: filters.endDate };
      }
      if (filters?.source) {
        whereClause.source = filters.source;
      }
      if (filters?.status) {
        whereClause.status = filters.status;
      }

      const campaigns = await prisma.campaign.findMany({
        where: whereClause,
        include: {
          metrics: true,
        },
      });

      // Aggregate metrics
      const aggregated = campaigns.reduce(
        (acc, campaign) => {
          if (campaign.metrics) {
            acc.totalImpressions += campaign.metrics.impressions;
            acc.totalClicks += campaign.metrics.clicks;
            acc.totalSignups += campaign.metrics.signups;
            acc.totalConversions += campaign.metrics.conversions;
            acc.totalSpend += campaign.metrics.totalSpend;
            acc.totalRevenue += campaign.metrics.totalRevenue;
          }
          return acc;
        },
        {
          totalImpressions: 0,
          totalClicks: 0,
          totalSignups: 0,
          totalConversions: 0,
          totalSpend: 0,
          totalRevenue: 0,
        }
      );

      // Calculate overall metrics
      const overallConversionRate =
        aggregated.totalClicks > 0
          ? (aggregated.totalSignups / aggregated.totalClicks) * 100
          : 0;
      const overallCAC =
        aggregated.totalConversions > 0
          ? aggregated.totalSpend / aggregated.totalConversions
          : 0;
      const overallROAS =
        aggregated.totalSpend > 0 ? aggregated.totalRevenue / aggregated.totalSpend : 0;

      return {
        ...aggregated,
        totalCampaigns: campaigns.length,
        overallConversionRate: parseFloat(overallConversionRate.toFixed(2)),
        overallCAC: parseFloat(overallCAC.toFixed(2)),
        overallROAS: parseFloat(overallROAS.toFixed(2)),
      };
    } catch (error) {
      logger.error('Error getting aggregated metrics:', error);
      throw error;
    }
  }
}

export default new MetricsService();
