import { AuthenticationError } from "./authentication-error"
import { AuthorizationError } from "./authorization-error"
import { ConflictError } from "./conflict-error"
import { DomainError } from "./domain-error"
import { NotFoundError } from "./not-found-error"
import { ValidationError } from "./validation-error"

export interface HttpErrorResponse {
  status: number
  code: string
  message: string
  details?: Record<string, unknown>
}

export function mapDomainErrorToHttp(error: DomainError): HttpErrorResponse {
  let status: number

  if (error instanceof NotFoundError) {
    status = 404
  } else if (error instanceof ValidationError) {
    status = 400
  } else if (error instanceof ConflictError) {
    status = 409
  } else if (error instanceof AuthenticationError) {
    status = 401
  } else if (error instanceof AuthorizationError) {
    status = 403
  } else {
    status = 500
  }

  return {
    status,
    code: error.code,
    message: error.message,
    ...(error.details !== undefined && { details: error.details }),
  }
}
