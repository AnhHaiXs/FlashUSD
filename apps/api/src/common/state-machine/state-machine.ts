import { ConflictError } from '../errors/app-error.js';

export function assertTransitionAllowed<T extends string>(input: {
  current: T;
  next: T;
  transitions: Record<T, ReadonlyArray<T>>;
  code: string;
  message: string;
}): void {
  const allowed = input.transitions[input.current];
  if (!allowed.includes(input.next)) {
    throw new ConflictError(input.code, input.message);
  }
}

export function assertNotTerminal<T extends string>(
  current: T,
  terminalStates: ReadonlyArray<T>,
  code: string,
  message: string,
): void {
  if (terminalStates.includes(current)) {
    throw new ConflictError(code, message);
  }
}
