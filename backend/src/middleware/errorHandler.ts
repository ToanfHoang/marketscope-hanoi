import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { sendError } from '../utils/response.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      'Dữ liệu đầu vào không hợp lệ.',
      err.errors.map((e) => ({ field: e.path.join('.'), issue: e.message }))
    );
  }

  console.error('[API ERROR]', err);
  return sendError(
    res,
    500,
    'INTERNAL_ERROR',
    err instanceof Error ? err.message : 'Đã xảy ra lỗi hệ thống.'
  );
}
