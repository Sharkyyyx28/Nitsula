# Nistula Unified Messaging Platform - Technical Assessment

This repository contains the complete technical assessment for the Nistula Unified Messaging Platform, covering AI-powered webhook handling, database schema design, and system thinking.

## 📁 Repository Structure
- `/src`: Node.js/Express webhook code (Part 1).
- `schema.sql`: PostgreSQL database schema with design rationale (Part 2).
- `thinking.md`: Answers to the scenario-based thinking questions (Part 3).
- `.env.example`: Template for required environment variables.

---

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- npm

### 2. Installation
Navigate to the project directory and install dependencies:
```bash
npm install
```

### 3. Environment Configuration
Copy the example environment file and add your credentials:
```bash
cp .env.example .env
```
Open `.env` and provide your `ANTHROPIC_API_KEY`.

### 4. Running the Server
Start the development server:
```bash
npm run dev
```

---

## 🤖 Confidence Scoring Logic

The platform uses a 5-band confidence scoring system returned by Claude AI to determine how to handle guest inquiries:

- **0.90–1.0**: **High Confidence**. Facts are fully present in the knowledge base.
- **0.75–0.89**: **Moderate-High**. AI makes minor linguistic assumptions but stays within policy.
- **0.60–0.74**: **Moderate**. Partial information is available; needs human verification.
- **0.40–0.59**: **Low**. Key information is missing or the request is ambiguous.
- **0.00–0.39**: **Critical/Very Low**. Usually indicates a complex complaint or an out-of-scope request.

### Action Mapping Table
| Confidence Score | Query Type | Action |
| :--- | :--- | :--- |
| **0.85 - 1.00** | General / FAQ | `auto_send` |
| **0.60 - 0.84** | Any | `agent_review` |
| **< 0.60** | Any | `escalate` |
| **Any** | `complaint` | `escalate` |

---

## 🧪 Testing the Webhook

You can test the implementation using the following `curl` command for a WhatsApp availability query:

```bash
curl -X POST http://localhost:3000/webhook/message \
-H "Content-Type: application/json" \
-d '{
  "source": "whatsapp",
  "guest_name": "Rahul Sharma",
  "message": "Is the villa available from April 20 to 24? What is the rate for 2 adults?",
  "timestamp": "2026-05-05T10:30:00Z",
  "property_id": "villa-b1"
}'
```

---

## 🗄️ Database Design Rationale (Part 2)
The schema in `schema.sql` is designed for a **Unified Inbox** experience. Key features:
- **UUIDs**: Used for all primary keys to ensure global uniqueness and security.
- **Single Source of Truth**: All messages across WhatsApp, Airbnb, and Booking.com live in one table.
- **AI Tracking**: Flags for `is_ai_drafted` and `is_agent_edited` provide clear accountability for every automated response.

---

## 🧠 Thinking Answers (Part 3)
See `thinking.md` for a full breakdown of the 3am hot-water emergency scenario, including immediate AI responses, system notification triggers, and long-term preventative maintenance logic.
