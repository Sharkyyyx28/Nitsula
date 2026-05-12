import express from 'express';
import { validateInboundMessage, buildNormalisedMessage, buildWebhookResponse } from '../models/schemas.js';
import { classifyQuery } from '../services/classifier.js';
import { getClaudeReply } from '../services/claudeHandler.js';

const router = express.Router();

router.post('/message', async (req, res, next) => {
  try {
    let validatedInbound;
    try {
      validatedInbound = validateInboundMessage(req.body);
    } catch (err) {
      return res.status(400).json({ error: 'Validation error', detail: err.message });
    }

    const queryType = classifyQuery(validatedInbound.message);

    const normalisedMessage = buildNormalisedMessage(validatedInbound, queryType);

    let claudeResult;
    try {
      claudeResult = await getClaudeReply(normalisedMessage);
    } catch (err) {
      return res.status(502).json({ error: 'Claude API error', detail: err.message });
    }

    const webhookResponse = buildWebhookResponse(
      normalisedMessage.message_id,
      queryType,
      claudeResult.drafted_reply,
      claudeResult.confidence_score,
      claudeResult.action
    );

    return res.status(200).json(webhookResponse);

  } catch (err) {
    next(err);
  }
});

router.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'Nistula Guest Message Handler' });
});

export default router;

