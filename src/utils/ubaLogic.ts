/**
 * Pure decoupled helpers for UBA CLUB demo interactions.
 * Easy to unit test with node:test.
 */

export interface JoinFormInput {
  name: string;
  department: string;
  year: string;
  track: string;
  contact: string;
  note?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Strips non-digits from a phone number placeholder or real number
 * and produces a safe WhatsApp click-to-chat URL.
 */
export function buildWhatsAppUrl(
  secretaryNumber: string,
  senderName: string,
  department: string,
  message: string
): string {
  const cleanNumber = secretaryNumber.replace(/\s+/g, '').replace(/^\+/, '');
  const trimmedMessage = message.trim();
  const trimmedName = senderName.trim();
  const trimmedDept = department.trim();

  const parts: string[] = [];
  if (trimmedName || trimmedDept) {
    const identity = [trimmedName, trimmedDept].filter(Boolean).join(' · ');
    parts.push(`Hi UBA Secretary (${identity}),`);
  } else {
    parts.push('Hi UBA Secretary,');
  }
  parts.push(trimmedMessage);

  const encoded = encodeURIComponent(parts.join('\n\n'));
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

export function validateChatPost(nickname: string, message: string): ValidationResult {
  const cleanNick = nickname.trim();
  const cleanMsg = message.trim();

  if (!cleanNick) {
    return { valid: false, error: 'Please enter a nickname before posting.' };
  }
  if (cleanNick.length > 32) {
    return { valid: false, error: 'Keep your nickname under 32 characters.' };
  }
  if (!cleanMsg) {
    return { valid: false, error: 'Please write a short message to share.' };
  }
  if (cleanMsg.length > 280) {
    return { valid: false, error: 'Messages must be 280 characters or fewer.' };
  }
  return { valid: true };
}

export function validateJoinForm(input: JoinFormInput): {
  valid: boolean;
  errors: Partial<Record<keyof JoinFormInput, string>>;
} {
  const errors: Partial<Record<keyof JoinFormInput, string>> = {};

  if (!input.name.trim()) {
    errors.name = 'Please enter your name.';
  }
  if (!input.department.trim()) {
    errors.department = 'Please select your department.';
  }
  if (!input.contact.trim()) {
    errors.contact = 'Please enter your email or phone number.';
  } else if (input.contact.trim().length < 5) {
    errors.contact = 'Please provide a valid email or phone number.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Computes a gentle, bounded horizontal drift in pixels from scroll progress
 * for the faint "Waiting for you" background text.
 */
export function computeDriftOffset(
  scrollY: number,
  viewportHeight: number,
  factor = 0.08
): number {
  const safeScroll = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0;
  const safeViewport = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 800;
  const normalized = safeScroll / safeViewport;
  return Math.round(normalized * safeViewport * factor * 100) / 100;
}

/**
 * Wraps member leaf navigation cleanly between 0 and total - 1.
 */
export function getAdjacentMemberIndex(
  currentIndex: number,
  total: number,
  delta: number
): number {
  if (total <= 0) return 0;
  return ((currentIndex + delta) % total + total) % total;
}

export function computeChecklistProgress(
  checkedIds: string[],
  totalCount: number
): { count: number; percent: number } {
  if (totalCount <= 0) return { count: 0, percent: 0 };
  const uniqueChecked = new Set(checkedIds);
  const count = Math.min(uniqueChecked.size, totalCount);
  const percent = Math.round((count / totalCount) * 100);
  return { count, percent };
}
