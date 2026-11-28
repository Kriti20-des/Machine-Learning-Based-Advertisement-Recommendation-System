# =============================================================================
# utils/email_service.py
# Reusable email-sending utility using Azure Communication Services.
# =============================================================================

import os
import logging
from azure.communication.email import EmailClient

logger = logging.getLogger(__name__)

AZURE_COMMUNICATION_CONNECTION_STRING = os.getenv("AZURE_COMMUNICATION_CONNECTION_STRING")
AZURE_SENDER_EMAIL = os.getenv("AZURE_SENDER_EMAIL")


def send_email(to_email: str, subject: str, html_body: str, plain_text_body: str = "") -> bool:
    """
    Sends an email via Azure Communication Services.

    Returns:
        True if the send succeeded, False otherwise (logged, not raised,
        so a flaky email provider never breaks the calling request flow).
    """
    if not AZURE_COMMUNICATION_CONNECTION_STRING or not AZURE_SENDER_EMAIL:
        logger.error("EMAIL SERVICE: Missing Azure Communication Services configuration.")
        return False

    try:
        client = EmailClient.from_connection_string(AZURE_COMMUNICATION_CONNECTION_STRING)
        message = {
            "senderAddress": AZURE_SENDER_EMAIL,
            "recipients": {
                "to": [{"address": to_email}]
            },
            "content": {
                "subject": subject,
                "plainText": plain_text_body or subject,
                "html": html_body,
            },
        }
        poller = client.begin_send(message)
        result = poller.result()
        logger.info(f"EMAIL SERVICE: Email sent to {to_email}. Message ID: {result.get('id')}")
        return True
    except Exception as exc:
        logger.error(f"EMAIL SERVICE: Failed to send email to {to_email}. Error: {exc}")
        return False