import { Router, Request, Response } from 'express';
import { param, query, validationResult } from 'express-validator';
import metricsService from '../services/metrics.service';
import logger from '../config/logger';

const router = Router();

/**
 * @route   GET /api/metrics/campaigns/:campaignId
 * @desc    Get metrics for a specific campaign (CAC, ROAS, conversion rate)
 * @access  Public
 */
router.get(
  '/campaigns/:campaignId',
  [param('campaignId').isUUID().withMessage('Valid campaign ID is required')],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const metrics = await metricsService.getCampaignMetrics(req.params.campaignId);

      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error: any) {
      logger.error('Error getting campaign metrics:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Failed to retrieve metrics',
      });
    }
  }
);

/**
 * @route   POST /api/metrics/campaigns/:campaignId/calculate
 * @desc    Manually trigger metrics calculation for a campaign
 * @access  Public
 */
router.post(
  '/campaigns/:campaignId/calculate',
  [param('campaignId').isUUID().withMessage('Valid campaign ID is required')],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      await metricsService.updateCampaignMetrics(req.params.campaignId);
      const metrics = await metricsService.getCampaignMetrics(req.params.campaignId);

      res.status(200).json({
        success: true,
        message: 'Metrics calculated successfully',
        data: metrics,
      });
    } catch (error: any) {
      logger.error('Error calculating campaign metrics:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Failed to calculate metrics',
      });
    }
  }
);

/**
 * @route   GET /api/metrics/aggregated
 * @desc    Get aggregated metrics across all campaigns
 * @access  Public
 */
router.get(
  '/aggregated',
  [
    query('startDate').optional().isISO8601().withMessage('Valid start date required'),
    query('endDate').optional().isISO8601().withMessage('Valid end date required'),
    query('source').optional().isString(),
    query('status').optional().isIn(['active', 'paused', 'completed']),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const filters: any = {};
      if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
      if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);
      if (req.query.source) filters.source = req.query.source as string;
      if (req.query.status) filters.status = req.query.status as string;

      const aggregatedMetrics = await metricsService.getAggregatedMetrics(filters);

      res.status(200).json({
        success: true,
        data: aggregatedMetrics,
      });
    } catch (error: any) {
      logger.error('Error getting aggregated metrics:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve aggregated metrics',
      });
    }
  }
);

/**
 * @route   GET /api/metrics/summary
 * @desc    Get a summary of key metrics
 * @access  Public
 */
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const aggregatedMetrics = await metricsService.getAggregatedMetrics();

    const summary = {
      totalCampaigns: aggregatedMetrics.totalCampaigns,
      totalSpend: aggregatedMetrics.totalSpend,
      totalRevenue: aggregatedMetrics.totalRevenue,
      totalSignups: aggregatedMetrics.totalSignups,
      totalConversions: aggregatedMetrics.totalConversions,
      averageCAC: aggregatedMetrics.overallCAC,
      averageROAS: aggregatedMetrics.overallROAS,
      overallConversionRate: aggregatedMetrics.overallConversionRate,
    };

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error: any) {
    logger.error('Error getting metrics summary:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve metrics summary',
    });
  }
});

export default router;
