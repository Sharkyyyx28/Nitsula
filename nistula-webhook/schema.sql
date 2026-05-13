/* We use the uuid-ossp extension to create unique IDs. */
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

/* 
  1. GUEST PROFILES
  We keep one master record for every person. This helps us recognize 
  a guest whether they're messaging from WhatsApp or Airbnb.
*/
CREATE TABLE guests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

/* 
  2. CHANNELS
*/
CREATE TABLE channels (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE, /* 'whatsapp', 'airbnb', 'booking_com', 'instagram', 'direct' */
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

/* 
  3. RESERVATIONS
*/
CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    guest_id UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    booking_ref TEXT UNIQUE NOT NULL, /* External IDs like 'BR-12345' */
    property_id TEXT NOT NULL,         /* Which villa are they staying at? */
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed', /* e.g., 'confirmed', 'cancelled', 'checked_in' */
    total_price DECIMAL(12, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

/* 
  4. CONVERSATIONS
  This groups messages into a single thread.
*/
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    guest_id UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    reservation_id UUID REFERENCES reservations(id) ON DELETE SET NULL, 
    channel_id INT NOT NULL REFERENCES channels(id),
    external_thread_id TEXT, /* The ID provided by the platform (like Airbnb) */
    status TEXT NOT NULL DEFAULT 'open', /* 'open', 'snoozed', or 'resolved' */
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

/* 
  5. MESSAGES
  It tracks if the AI helped write it and how confident the AI was.
*/
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_type TEXT NOT NULL CHECK (sender_type IN ('guest', 'agent', 'ai_system')),
    content TEXT NOT NULL,
    
    /* Lifecycle: Did the AI draft this? Did a human edit it? Was it auto-sent? */
    is_ai_drafted BOOLEAN DEFAULT FALSE,  
    is_agent_edited BOOLEAN DEFAULT FALSE, 
    is_auto_sent BOOLEAN DEFAULT FALSE,    
    
    /* AI Brain: What did the AI think the guest was asking? */
    ai_confidence_score DECIMAL(3, 2),    /* 0.00 to 1.00 */
    query_type TEXT,                      /* e.g., 'check_in_policy' or 'wifi_password' */
    
    /* Metadata: Who handled it and what was the raw data? */
    agent_id UUID,      
    external_id TEXT,   /* The message ID from the original platform */
    metadata JSONB,     /* Extra details like image URLs or raw JSON */
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

/* We add these indexes to make searching for messages and guests lightning fast. */
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_conversations_guest_id ON conversations(guest_id);
CREATE INDEX idx_conversations_reservation_id ON conversations(reservation_id);
CREATE INDEX idx_reservations_guest_id ON reservations(guest_id);
CREATE INDEX idx_guests_email ON guests(email);
CREATE INDEX idx_guests_phone ON guests(phone);

/* 
  DESIGN DECISIONS 
  
  1. Unified Inbox: One table for all messages makes it easy to see 
     everything in one place without jumping between tables.
  
  2. Flexible Linking: We link chats to reservations when we can, 
     but we don't force it some people just want to ask questions 
     before they book.
  
  3. AI Accountability: By tracking drafts and edits separately, 
     we can see exactly how much work the AI is saving the team 
     and where it needs improvement.
  
  4. One Guest, Many Channels: We prioritize keeping one clean 
     record for each guest so we can give them a personalized 
     experience no matter where they message us from.
*/
