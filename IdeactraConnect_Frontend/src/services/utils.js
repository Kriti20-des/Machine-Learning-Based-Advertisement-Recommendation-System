// =============================================================================
// src/services/utils.js
// Utility helpers for date formatting, timestamp calculation, and media resolution.
// =============================================================================

import { resolveMediaUrl } from './api';

export function parseDate(dateInput) {
  if (!dateInput) return new Date();
  if (dateInput instanceof Date) return dateInput;
  
  if (typeof dateInput === 'string') {
    // Replace space with T for ISO format compatibility (especially for Safari)
    let formatted = dateInput.trim().replace(' ', 'T');
    // If it doesn't end with Z or have offset suffixes, append Z to ensure correct UTC parsing.
    if (!formatted.endsWith('Z') && !formatted.includes('+') && !formatted.match(/-\d{2}:\d{2}$/)) {
      formatted = `${formatted}Z`;
    }
    return new Date(formatted);
  }
  return new Date(dateInput);
}

export function getAvatarUrl(src) {
  return resolveMediaUrl(src);
}

export function formatMessageTimestamp(dateInput) {
  if (!dateInput) return '';
  const date = parseDate(dateInput);
  if (isNaN(date.getTime())) {
    return typeof dateInput === 'string' ? dateInput : '';
  }
  const now = new Date();
  
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) {
    return 'Just now';
  }
  if (diffMins < 60) {
    return `${diffMins} min ago`;
  }

  // Check if it's today, yesterday, or older
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

  const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (date >= today) {
    return `Today ${timeString}`;
  }
  if (date >= yesterday) {
    return `Yesterday ${timeString}`;
  }

  const dateString = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dateString} ${timeString}`;
}

export function formatConversationTime(dateInput) {
  if (!dateInput) return '';
  const date = parseDate(dateInput);
  if (isNaN(date.getTime())) {
    return typeof dateInput === 'string' ? dateInput : '';
  }
  const now = new Date();
  
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

  if (date >= today) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (date >= yesterday) {
    return 'Yesterday';
  }
  
  const isSameYear = date.getFullYear() === now.getFullYear();
  if (isSameYear) {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}