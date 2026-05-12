# Nistula Guest Message Handler

## Project Overview
Nistula Guest Message Handler is a Node.js + Express backend system designed to automate guest communication for Nistula Villas. The system classifies inbound messages, generates AI-powered responses using Claude Sonnet, and determines appropriate actions based on confidence scores and query types.

## Setup Instructions
1.  **Clone / Create Folder**: Navigate to the project directory.
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Configure Environment**:
    ```bash
    cp .env.example .env
    ```
    Add your `ANTHROPIC_API_KEY` to the `.env` file.
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## Three curl test examples

### Test 1 — WhatsApp availability query
```bash
curl -X POST http://localhost:3000/webhook/message \
-H "Content-Type: application/json" \
-d '{
  "source": "whatsapp",
  "guest_name": "Rahul Sharma",
  "message": "Is the villa available from April 20 to 24? What is the rate for 2 adults?",
  "timestamp": "2026-05-05T10:30:00Z",
  "booking_ref": "NIS-2024-0891",
  "property_id": "villa-b1"
}'
```

### Test 2 — Airbnb pricing query
```bash
curl -X POST http://localhost:3000/webhook/message \
-H "Content-Type: application/json" \
-d '{
  "source": "airbnb",
  "guest_name": "Priya Mehta",
  "message": "What is the total cost for 3 nights with 5 guests?",
  "timestamp": "2026-05-06T09:00:00Z",
  "booking_ref": null,
  "property_id": "villa-b1"
}'
```

### Test 3 — Post-sales check-in query
```bash
curl -X POST http://localhost:3000/webhook/message \
-H "Content-Type: application/json" \
-d '{
  "source": "direct",
  "guest_name": "Amit Verma",
  "message": "What time can we check in and what is the WiFi password?",
  "timestamp": "2026-05-07T08:00:00Z",
  "booking_ref": "NIS-2024-0901",
  "property_id": "villa-b1"
}'
```

## Confidence Scoring Logic
The system uses a 5-band confidence scoring system returned by Claude:
-   **0.90–1.0**: High confidence. Facts are present, no ambiguity.
-   **0.75–0.89**: Moderate-high confidence. Minor assumptions made.
-   **0.60–0.74**: Moderate confidence. Partial information available.
-   **0.40–0.59**: Low confidence. Key information missing or generic.
-   **0.00–0.39**: Very low confidence. Usually implies a complaint or escalation.

### Action Mapping:
-   `auto_send`: Confidence >= 0.85 (and not a complaint)
-   `agent_review`: Confidence >= 0.60
-   `escalate`: Confidence < 0.60 OR query type is `complaint`

## Query Classification Logic
Queries are classified using a priority-based keyword matching system:
1.  **complaint**: Highest priority (keywords: broken, issue, dirty, etc.)
2.  **pre_sales_availability**: (keywords: available, dates, from..to, etc.)
3.  **pre_sales_pricing**: (keywords: rate, cost, price, etc.)
4.  **post_sales_checkin**: (keywords: check-in, wifi, key, etc.)
5.  **special_request**: (keywords: early, airport, transfer, etc.)
6.  **general_enquiry**: Fallback if no other matches.

## API Response Schema
The `POST /webhook/message` endpoint returns a `WebhookResponse` object:
-   `message_id`: UUID string.
-   `query_type`: Classified query category.
-   `drafted_reply`: The generated reply text from Claude.
-   `confidence_score`: Float (0.0 - 1.0).
-   `action`: String (auto_send | agent_review | escalate).
