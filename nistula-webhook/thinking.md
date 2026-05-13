# Part 3: Thinking Questions - Nitsula Platform

### Question A — The Immediate Response

**AI Reply:**
"I am so incredibly sorry for the frustration this is causing, especially with guests arriving for breakfast. I have immediately alerted our emergency maintenance team and the Property Manager to check the heaters for Villa B1 right now. Regarding your refund request, I have flagged this as a high priority for our management team to review first thing this morning. Someone will message you here within the next few minutes with an update."

**Rationale:**
At 3am, the priority is de-escalation and validation. I chose to explicitly mention the breakfast context to show the AI understands the urgency, and I promised a specific action while silently ignoring the refund decision to a human to avoid financial commitments.


### Question B — The System Design

Beyond the message, the platform should execute the following automated workflow:

1.  Sentiment & Urgency Trigger: The AI classifies the message as `URGENT_MAINTENANCE` and `NEGATIVE_SENTIMENT`.
2.  Notification Cascade:
    Level 1: Automated voice call to the on-call maintenance technician.
    Level 2: Urgent Slack notification to the Property Manager.
3.  Logging: The incident is logged in the `messages` and a new `incidents` table, linked to the `reservation_id` for Villa B1.
4.  Escalation Protocol: If the maintenance technician does not "Acknowledge" the alert in the Nitsula dashboard within 30 minutes, the system triggers a Level 2 Escalation, calling the General Manager and sending a follow-up message to the guest: "I am still pushing for a technician update; I have just escalated this to our Senior Management team."


### Question C — The Learning

A recurring issue is a 'Asset Failure' not a one-off complaint.

1.  Pattern Recognition: I would build an **Asset Health Monitor** that tracks keywords (e.g., "hot water") against specific `property_id` values over a rolling 90-day window.
2.  Automated Preventative Action:Once the threshold (3 complaints) is hit, the system should:
    *  Block Calendar: Automatically place a "Maintenance Block" on the villa's calendar for the next available 48-hour window.
    *   Forced Resolution: Prevent the block from being lifted until a "Maintenance Certificate" (a photo of the repaired heater + technician notes) is uploaded to the dashboard.
    *   Guest Proactivity: For future guests booked in B1 before the fix, the AI should proactively message them: "We are performing a water heater upgrade today to ensure your stay is perfect." This shifts the narrative from "failure" to "improvement."
