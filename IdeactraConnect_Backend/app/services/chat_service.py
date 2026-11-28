import os
import json
import random
import re
from sqlalchemy.orm import Session
from app.models.chat import ChatMessage

# Load Knowledge Base JSON file
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
KB_PATH = os.path.join(CURRENT_DIR, "..", "data", "chatbot_kb.json")

with open(KB_PATH, "r", encoding="utf-8") as f:
    KNOWLEDGE_BASE = json.load(f)

PRONOUN_TRIGGERS = [r'\bit\b', r'\bthis\b', r'\bthat\b', r'\bthem\b', r'\bthey\b']

def resolve_pronoun_context(current_message: str, previous_messages: list) -> str:
    msg = current_message.lower()
    has_pronoun = any(re.search(pattern, msg) for pattern in PRONOUN_TRIGGERS)
    
    if not has_pronoun:
        return current_message
        
    # Search backwards in history to find the most recent matching topic category
    for prev in previous_messages:
        prev_msg = prev.message.lower()
        for cat_name, cat_data in KNOWLEDGE_BASE.items():
            for keyword in cat_data["keywords"]:
                if re.search(r'\b' + re.escape(keyword) + r'\b', prev_msg):
                    # Found matching context! Append this keyword to current message to guide matching logic
                    print(f"Context resolved: pronoun context maps to '{keyword}' (from category '{cat_name}')")
                    return current_message + " " + keyword
    return current_message

FALLBACK_RESPONSE = "I can help with programming, placements, resumes, interviews, projects, databases, cloud computing, software development, MCA guidance, productivity, and career planning. Could you tell me more about what you’d like to know?"

def get_chatbot_reply(message: str, previous_messages: list = None) -> str:
    # 1. Resolve pronoun context using memory if history exists
    resolved_message = message
    if previous_messages:
        resolved_message = resolve_pronoun_context(message, previous_messages)
        
    msg = resolved_message.lower()
    matched_categories = []
    
    # 2. Match intent using keywords
    for cat_name, cat_data in KNOWLEDGE_BASE.items():
        matched = False
        for keyword in cat_data["keywords"]:
            if re.search(r'\b' + re.escape(keyword) + r'\b', msg):
                matched = True
                break
        if matched:
            matched_categories.append(cat_name)
            
    if not matched_categories:
        return FALLBACK_RESPONSE
        
    # 3. Handle multiple matching categories
    has_greeting = "greetings" in matched_categories
    other_categories = [c for c in matched_categories if c != "greetings"]
    
    reply_parts = []
    
    # Handle Greeting first
    if has_greeting:
        greeting_reply = random.choice(KNOWLEDGE_BASE["greetings"]["responses"])
        reply_parts.append(greeting_reply)
        
    # Select response for each matching category
    for cat in other_categories:
        cat_reply = random.choice(KNOWLEDGE_BASE[cat]["responses"])
        # Format if multi-intent
        if len(other_categories) > 1:
            cat_title = cat.replace("_", " ").title()
            reply_parts.append(f"• **{cat_title}**: {cat_reply}")
        else:
            reply_parts.append(cat_reply)
            
    # Combine responses cleanly
    if has_greeting and other_categories:
        if len(other_categories) > 1:
            header = "\n\nHere are some tips for you:\n"
            return reply_parts[0] + header + "\n".join(reply_parts[1:])
        else:
            return reply_parts[0] + " " + reply_parts[1]
            
    if len(other_categories) > 1:
        return "Here is some advice on your queries:\n" + "\n".join(reply_parts)
        
    return reply_parts[0]

def process_chat(user_id: int, message: str, db: Session) -> str:
    # 1. Fetch last 5 conversations from database for context
    previous_messages = db.query(ChatMessage)\
        .filter(ChatMessage.user_id == user_id)\
        .order_by(ChatMessage.created_at.desc())\
        .limit(5)\
        .all()
        
    # 2. Generate reply
    reply = get_chatbot_reply(message, previous_messages)
    
    # 3. Save conversation to database
    chat_message = ChatMessage(
        user_id=user_id,
        message=message,
        response=reply
    )
    db.add(chat_message)
    db.commit()
    db.refresh(chat_message)
    
    return reply

def get_chat_history(user_id: int, db: Session, limit: int = 20):
    history = db.query(ChatMessage)\
        .filter(ChatMessage.user_id == user_id)\
        .order_by(ChatMessage.created_at.desc())\
        .limit(limit)\
        .all()
    return list(reversed(history))
