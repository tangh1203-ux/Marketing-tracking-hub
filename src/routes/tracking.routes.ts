import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import trackingService from '../services/tracking.service';
import logger from '../config/logger';

const router = Router();

/**
 * @route   POST /api/tracking/event
 * @desc    Track a marketing event (click, impression, page view, etc.)
 * @access  Public
 */
router.post(
  '/event',
  [
    body('campaignId').isUUID().withMessage('Valid campaign ID is required'),
    body('eventType').notEmpty().withMessage('Event type is required'),
    body('sessionId').notEmpty().withMessage('Session ID is required'),
    body('userId').optional().isString(),
    body('utmSource').optional().isString(),
    body('utmMedium').optional().isString(),
    body('utmCampaign').optional().isString(),
    body('utmTerm').optional().isString(),
    body('utmContent').optional().isString(),
    body('metadata').optional().isObject(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Capture client information
      const ipAddress = req.ip || req.socket.remoteAddress;
      const userAgent = req.get('user-agent');
      const referrer = req.get('referer');

      const event = await trackingService.trackEvent({
        campaignId: req.body.campaignId,
        eventType: req.body.eventType,
        userId: req.body.userId,
        sessionId: req.body.sessionId,
        utmSource: req.body.utmSource,
        utmMedium: req.body.utmMedium,
        utmCampaign: req.body.utmCampaign,
        utmTerm: req.body.utmTerm,
        utmContent: req.body.utmContent,
        metadata: req.body.metadata,
        ipAddress,
        userAgent,
        referrer,
      });

      res.status(201).json({
        success: true,
        data: event,
      });
    } catch (error: any) {
      logger.error('Error tracking event:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Failed to track event',
      });
    }
  }
);

/**
 * @route   POST /api/tracking/conversion
 * @desc    Track a conversion (signup, purchase, etc.)
 * @access  Public
 */
router.post(
  '/conversion',
  [
    body('campaignId').isUUID().withMessage('Valid campaign ID is required'),
    body('userId').notEmpty().withMessage('User ID is required'),
    body('conversionType').optional().isString(),
    body('conversionValue').optional().isFloat({ min: 0 }),
    body('firstTouchCampaignId').optional().isUUID(),
    body('touchpoints').optional().isInt({ min: 1 }),
    body('metadata').optional().isObject(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const conversion = await trackingService.trackConversion({
        campaignId: req.body.campaignId,
        userId: req.body.userId,
        conversionType: req.body.conversionType,
        conversionValue: req.body.conversionValue
          ? parseFloat(req.body.conversionValue)
          : undefined,
        firstTouchCampaignId: req.body.firstTouchCampaignId,
        touchpoints: req.body.touchpoints ? parseInt(req.body.touchpoints) : undefined,
        metadata: req.body.metadata,
      });

      res.status(201).json({
        success: true,
        data: conversion,
      });
    } catch (error: any) {
      logger.error('Error tracking conversion:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Failed to track conversion',
      });
    }
  }
);

/**
 * @route   GET /api/tracking/campaigns/:campaignId/events
 * @desc    Get all events for a campaign
 * @access  Public
 */
router.get(
  '/campaigns/:campaignId/events',
  [
    param('campaignId').isUUID().withMessage('Valid campaign ID is required'),
    query('eventType').optional().isString(),
    query('userId').optional().isString(),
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
      if (req.query.eventType) filters.eventType = req.query.eventType as string;
      if (req.query.userId) filters.userId = req.query.userId as string;
      if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
      if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);

      const events = await trackingService.getCampaignEvents(req.params.campaignId, filters);

      res.status(200).json({
        success: true,
        count: events.length,
        data: events,
      });
    } catch (error: any) {
      logger.error('Error getting campaign events:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve events',
      });
    }
  }
);

/**
 * @route   GET /api/tracking/campaigns/:campaignId/conversions
 * @desc    Get all conversions for a campaign
 * @access  Public
 */
router.get(
  '/campaigns/:campaignId/conversions',
  [
    param('campaignId').isUUID().withMessage('Valid campaign ID is required'),
    query('conversionType').optional().isString(),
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
      if (req.query.conversionType)
        filters.conversionType = req.query.conversionType as string;
      if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
      if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);

      const conversions = await trackingService.getCampaignConversions(
        req.params.campaignId,
        filters
      );

      res.status(200).json({
        success: true,
        count: conversions.length,
        data: conversions,
      });
    } catch (error: any) {
      logger.error('Error getting campaign conversions:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve conversions',
      });
    }
  }
);

export default router;
