export const API_MESSAGES = {
  HEALTH_OK: 'AssetOps API is healthy and running.',
  ROUTE_NOT_FOUND: 'Requested API endpoint does not exist.',
  INTERNAL_SERVER_ERROR: 'An unexpected internal server error occurred.',
  VALIDATION_ERROR: 'Request validation failed.',
  UNAUTHORIZED: 'Authentication required. Please log in.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  INVALID_ID: 'Invalid resource identifier format.',
  DUPLICATE_RESOURCE: 'A record with this unique value already exists.',
} as const;
