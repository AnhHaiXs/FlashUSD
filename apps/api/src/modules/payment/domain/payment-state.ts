import { assertTransitionAllowed, assertNotTerminal } from '../../../common/state-machine/state-machine.js';

export type PaymentState = 'created' | 'active' | 'processing' | 'confirmed' | 'failed' | 'expired';

const terminal: ReadonlyArray<PaymentState> = ['confirmed', 'failed', 'expired'];

const transitions: Record<PaymentState, ReadonlyArray<PaymentState>> = {
  created: ['active', 'expired'],
  active: ['processing', 'expired'],
  processing: ['confirmed', 'failed'],
  confirmed: [],
  failed: [],
  expired: [],
};

export function assertPaymentTransition(current: PaymentState, next: PaymentState): void {
  assertTransitionAllowed({
    current,
    next,
    transitions,
    code: 'PAYMENT_INVALID_TRANSITION',
    message: `Cannot move payment from ${current} to ${next}`,
  });
}

export function assertPaymentNotTerminal(current: PaymentState): void {
  assertNotTerminal(current, terminal, 'PAYMENT_TERMINAL_STATE', 'Cannot mutate terminal payment state');
}
