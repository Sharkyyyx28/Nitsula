export async function getClaudeReply(normalisedMessage) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is missing from environment variables');
  }

  const systemPrompt = `You are a professional guest relations assistant for Nistula Villas, a luxury villa rental company in Goa, India. Your job is to draft warm, helpful, and accurate replies to guest messages.

PROPERTY CONTEXT — Villa B1, Assagao, North Goa:
- Bedrooms: 3 | Max guests: 6 | Private pool: Yes
- Check-in: 2:00 PM | Check-out: 11:00 AM
- Base rate: INR 18,000/night (up to 4 guests)
- Extra guests: INR 2,000/night/person
- WiFi password: Nistula@2024
- Caretaker: Available 8am–10pm
- Chef on call: Yes (pre-booking required)
- Availability April 20–24: Available
- Cancellation: Free up to 7 days before check-in
- Pets: Not allowed
- Parking: Available on premises

INSTRUCTIONS:
1. Address the guest by their first name only.
2. Directly answer the guest's question using only the property context above.
3. If the query involves pricing, calculate it clearly and show a breakdown.
4. If you cannot find the answer in the context, say you will confirm shortly — do not guess.
5. Keep the tone warm, professional, and concise (3–6 sentences max).
6. End with an offer to help further.
7. Do NOT mention internal systems, query types, or confidence scores in your reply.
8. Reply in the same language the guest used.

After your reply, on a completely new line output ONLY this JSON and nothing else after it:
{"confidence": <float between 0.0 and 1.0>}

Confidence scoring rules:
- 0.90–1.0: All facts needed are present in context, no ambiguity
- 0.75–0.89: Minor assumptions made (e.g. calculated number of nights)
- 0.60–0.74: Partial info available, some gaps
- 0.40–0.59: Key info missing, reply is partially generic
- 0.00–0.39: Complaint or escalation required, cannot resolve automatically`;

  const userPrompt = `Guest name: ${normalisedMessage.guest_name}
Source channel: ${normalisedMessage.source}
Booking reference: ${normalisedMessage.booking_ref || 'N/A'}
Query type: ${normalisedMessage.query_type}
Guest message: "${normalisedMessage.message_text}"

Draft a reply to this guest message.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        { role: 'user', content: userPrompt }
      ]
    })
  });

  const responseData = await response.json();

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.status} ${JSON.stringify(responseData)}`);
  }

  const fullText = responseData.content[0].text;
  let draftedReply = fullText.trim();
  let confidenceScore = 0.5;

  const lines = fullText.split('\n');
  const confidenceLineIndex = lines.findLastIndex(line => line.trim().startsWith('{"confidence"'));

  if (confidenceLineIndex !== -1) {
    const confidenceLine = lines[confidenceLineIndex].trim();
    draftedReply = lines.slice(0, confidenceLineIndex).join('\n').trim();
    try {
      const confidenceData = JSON.parse(confidenceLine);
      confidenceScore = parseFloat(confidenceData.confidence);
    } catch (e) {
      console.error('Failed to parse confidence JSON:', e);
    }
  }

  let action = 'escalate';
  if (normalisedMessage.query_type === 'complaint') {
    action = 'escalate';
  } else if (confidenceScore >= 0.85) {
    action = 'auto_send';
  } else if (confidenceScore >= 0.60) {
    action = 'agent_review';
  } else {
    action = 'escalate';
  }

  return {
    drafted_reply: draftedReply,
    confidence_score: confidenceScore,
    action: action
  };
}

