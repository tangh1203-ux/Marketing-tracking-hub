import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import campaignService from '../services/campaign.service';
import logger from '../config/logger';

const router = Router();

/**
 * @route   POST /api/campaigns
 * @desc    Create a new marketing campaign
 * @access  Public
 */
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Campaign name is required'),
    body('source').notEmpty().withMessage('Source is required'),
    body('medium').notEmpty().withMessage('Medium is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('budget').isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
    body('endDate').optional().isISO8601().withMessage('Valid end date required'),
    body('description').optional().isString(),
    body('status').optional().isIn(['active', 'paused', 'completed']),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const campaign = await campaignService.createCampaign({
        name: req.body.name,
        description: req.body.description,
        source: req.body.source,
        medium: req.body.medium,
        startDate: new Date(req.body.startDate),
        endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
        budget: parseFloat(req.body.budget),
        status: req.body.status,
      });

      res.status(201).json({
        success: true,
        data: campaign,
      });
    } catch (error: any) {
      logger.error('Error creating campaign:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create campaign',
      });
    }
  }
);

/**
 * @route   GET /api/campaigns
 * @desc    Get all campaigns with optional filters
 * @access  Public
 */
router.get(
  '/',
  [
    query('source').optional().isString(),
    query('status').optional().isIn(['active', 'paused', 'completed']),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const filters: any = {};
      if (req.query.source) filters.source = req.query.source as string;
      if (req.query.status) filters.status = req.query.status as string;
      if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
      if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);

      const campaigns = await campaignService.getAllCampaigns(filters);

      res.status(200).json({
        success: true,
        count: campaigns.length,
        data: campaigns,
      });
    } catch (error: any) {
      logger.error('Error getting campaigns:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve campaigns',
      });
    }
  }
);

/**
 * @route   GET /api/campaigns/:id
 * @desc    Get a specific campaign by ID
 * @access  Public
 */
router.get(
  '/:id',
  [param('id').isUUID().withMessage('Invalid campaign ID')],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const campaign = await campaignService.getCampaignById(req.params.id);

      res.status(200).json({
        success: true,
        data: campaign,
      });
    } catch (error: any) {
      logger.error('Error getting campaign:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Failed to retrieve campaign',
      });
    }
  }
);

/**
 * @route   PUT /api/campaigns/:id
 * @desc    Update a campaign
 * @access  Public
 */
router.put(
  '/:id',
  [
    param('id').isUUID().withMessage('Invalid campaign ID'),
    body('name').optional().isString(),
    body('description').optional().isString(),
    body('source').optional().isString(),
    body('medium').optional().isString(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('budget').optional().isFloat({ min: 0 }),
    body('status').optional().isIn(['active', 'paused', 'completed']),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const updateData: any = {};
      if (req.body.name) updateData.name = req.body.name;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.source) updateData.source = req.body.source;
      if (req.body.medium) updateData.medium = req.body.medium;
      if (req.body.startDate) updateData.startDate = new Date(req.body.startDate);
      if (req.body.endDate) updateData.endDate = new Date(req.body.endDate);
      if (req.body.budget) updateData.budget = parseFloat(req.body.budget);
      if (req.body.status) updateData.status = req.body.status;

      const campaign = await campaignService.updateCampaign(req.params.id, updateData);

      res.status(200).json({
        success: true,
        data: campaign,
      });
    } catch (error: any) {
      logger.error('Error updating campaign:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update campaign',
      });
    }
  }
);

/**
 * @route   DELETE /api/campaigns/:id
 * @desc    Delete a campaign
 * @access  Public
 */
router.delete(
  '/:id',
  [param('id').isUUID().withMessage('Invalid campaign ID')],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      await campaignService.deleteCampaign(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Campaign deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error deleting campaign:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete campaign',
      });
    }
  }
);

export default router;
