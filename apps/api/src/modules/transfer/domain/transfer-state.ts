import { assertTransitionAllowed } from '../../../common/state-machine/state-machine.js';

export const TRANSFER_TERMINAL_STATES = ['confirmed', 'failed'] as const;
export type TransferState = 'created' | 'submitted' | 'confirmed' | 'failed';

const transitions: Record<TransferState, ReadonlyArray<TransferState>> = {
  created: ['submitted', 'failed'],
  submitted: ['confirmed', 'failed'],
  confirmed: [],
  failed: [],
};

export function assertTransferTransition(current: TransferState, next: TransferState): void {
  assertTransitionAllowed({
    current,
    next,
    transitions,
    code: 'TRANSFER_INVALID_TRANSITION',
    message: `Cannot move transfer from ${current} to ${next}`,
  });
}
