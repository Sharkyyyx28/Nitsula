import crypto from 'crypto';

export function validateInboundMessage(body) {
  const { source, guest_name, message, timestamp, property_id, booking_ref = null } = body;

  const validSources = ['whatsapp', 'booking_com', 'airbnb', 'instagram', 'direct'];
  
  const normalizedSource = source?.toLowerCase();
  if (!normalizedSource || !validSources.includes(normalizedSource)) {
    throw new Error(`Invalid source. Must be one of: ${validSources.join(', ')}`);
  }
  if (!guest_name || typeof guest_name !== 'string') {
    throw new Error('guest_name is required and must be a string');
  }
  if (!message || typeof message !== 'string') {
    throw new Error('message is required and must be a string');
  }
  if (!timestamp || isNaN(Date.parse(timestamp))) {
    throw new Error('timestamp is required and must be a valid ISO 8601 string');
  }
  if (!property_id || typeof property_id !== 'string') {
    throw new Error('property_id is required and must be a string');
  }

  return {
    source: normalizedSource,
    guest_name,
    message,
    timestamp,
    property_id,
    booking_ref: booking_ref || null
  };
}

export function buildNormalisedMessage(inbound, query_type) {
  return {
    message_id: crypto.randomUUID(),
    source: inbound.source,
    guest_name: inbound.guest_name,
    message_text: inbound.message,
    timestamp: inbound.timestamp,
    booking_ref: inbound.booking_ref,
    property_id: inbound.property_id,
    query_type: query_type
  };
}

export function buildWebhookResponse(message_id, query_type, drafted_reply, confidence_score, action) {
  return {
    message_id,
    query_type,
    drafted_reply,
    confidence_score,
    action
  };
}

