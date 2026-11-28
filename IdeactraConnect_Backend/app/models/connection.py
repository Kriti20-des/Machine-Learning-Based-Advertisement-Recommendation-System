from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime  # ✅ Cleaner import
from app.database.base import Base

class Connection(Base):
    __tablename__ = "connections"
    
    id = Column(Integer, primary_key=True, index=True)
    # ✅ Added nullable=False to ensure data integrity
    requester_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    addressee_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(20), default="pending", nullable=False) # pending, accepted, rejected
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    requester = relationship("User", foreign_keys=[requester_id], back_populates="sent_connections")
    addressee = relationship("User", foreign_keys=[addressee_id], back_populates="received_connections")

    @property
    def sender_id(self) -> int:
        return self.requester_id

    @property
    def receiver_id(self) -> int:
        return self.addressee_id

    @property
    def sender(self):
        return self.requester

# ✅ Alias for backward compatibility (Crucial for fixing the 'follow' error)
Follow = Connection
ConnectionRequest = Connection