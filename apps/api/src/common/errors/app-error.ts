export class AppError extends Error {
  public readonly code: string;
  public readonly status: number;

  public constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export class ValidationError extends AppError {
  public constructor(message: string) {
    super('VALIDATION_ERROR', message, 400);
  }
}

export class AuthError extends AppError {
  public constructor(message = 'Authentication failed') {
    super('AUTH_ERROR', message, 401);
  }
}

export class PermissionError extends AppError {
  public constructor(message = 'Permission denied') {
    super('PERMISSION_ERROR', message, 403);
  }
}

export class ConflictError extends AppError {
  public constructor(code: string, message: string) {
    super(code, message, 409);
  }
}

export class NotFoundError extends AppError {
  public constructor(message = 'Resource not found') {
    super('NOT_FOUND', message, 404);
  }
}
