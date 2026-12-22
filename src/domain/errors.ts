import type { MessageKey, MessageVars } from '@/i18n';

// A value the owner entered is not allowed. `field` names the form field, and `messageKey` is the
// Greek message catalogue key to show next to it.
export class ValidationError extends Error {
  constructor(
    public readonly field: string,
    public readonly messageKey: MessageKey,
    public readonly vars?: MessageVars,
  ) {
    super(messageKey);
    this.name = 'ValidationError';
  }
}

// The record does not exist: never created, or already deleted.
export class NotFoundError extends Error {
  constructor() {
    super('NOT_FOUND');
    this.name = 'NotFoundError';
  }
}
