import prisma from '../config/database';
import logger from '../config/logger';

export interface CreateCampaignDto {
  name: string;
  description?: string;
  source: string;
  medium: string;
  startDate: Date;
  endDate?: Date;
  budget: number;
  status?: string;
}

export interface UpdateCampaignDto {
  name?: string;
  description?: string;
  source?: string;
  medium?: string;
  startDate?: Date;
  endDate?: Date;
  budget?: number;
  status?: string;
}

export class CampaignService {
  /**
   * Create a new marketing campaign
   */
  async createCampaign(data: CreateCampaignDto) {
    try {
      const campaign = await prisma.campaign.create({
        data: {
          name: data.name,
          description: data.description,
          source: data.source,
          medium: data.medium,
          startDate: data.startDate,
          endDate: data.endDate,
          budget: data.budget,
          status: data.status || 'active',
        },
      });

      logger.info(`Created campaign: ${campaign.id}`);
      return campaign;
    } catch (error) {
      logger.error('Error creating campaign:', error);
      throw error;
    }
  }

  /**
   * Get campaign by ID
   */
  async getCampaignById(id: string) {
    try {
      const campaign = await prisma.campaign.findUnique({
        where: { id },
        include: {
          metrics: true,
          _count: {
            select: {
              events: true,
              conversions: true,
            },
          },
        },
      });

      if (!campaign) {
        throw new Error(`Campaign with ID ${id} not found`);
      }

      return campaign;
    } catch (error) {
      logger.error(`Error getting campaign ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get all campaigns with optional filters
   */
  async getAllCampaigns(filters?: {
    source?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    try {
      const whereClause: any = {};

      if (filters?.source) {
        whereClause.source = filters.source;
      }
      if (filters?.status) {
        whereClause.status = filters.status;
      }
      if (filters?.startDate) {
        whereClause.startDate = { gte: filters.startDate };
      }
      if (filters?.endDate) {
        whereClause.endDate = { lte: filters.endDate };
      }

      const campaigns = await prisma.campaign.findMany({
        where: whereClause,
        include: {
          metrics: true,
          _count: {
            select: {
              events: true,
              conversions: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return campaigns;
    } catch (error) {
      logger.error('Error getting campaigns:', error);
      throw error;
    }
  }

  /**
   * Update campaign
   */
  async updateCampaign(id: string, data: UpdateCampaignDto) {
    try {
      const campaign = await prisma.campaign.update({
        where: { id },
        data,
      });

      logger.info(`Updated campaign: ${id}`);
      return campaign;
    } catch (error) {
      logger.error(`Error updating campaign ${id}:`, error);
      throw error;
    }
  }

  /**
   * Delete campaign
   */
  async deleteCampaign(id: string) {
    try {
      await prisma.campaign.delete({
        where: { id },
      });

      logger.info(`Deleted campaign: ${id}`);
    } catch (error) {
      logger.error(`Error deleting campaign ${id}:`, error);
      throw error;
    }
  }
}

export default new CampaignService();
