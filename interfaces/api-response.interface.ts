export interface ApiResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ErrorResponse {
  message: string;
  error: string;
  statusCode: number;
}

export interface ValidationErrorResponse {
  errors: Record<string, string>;
}

export interface UnauthorizedResponse {
  message: string;
  statusCode: number;
}

export interface ForbiddenResponse {
  message: string;
  error: string;
  statusCode: number;
}

export interface NotFoundResponse {
  message: string;
  error: string;
  statusCode: number;
}
