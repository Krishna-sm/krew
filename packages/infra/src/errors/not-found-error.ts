import { DomainError } from "./domain-error"

export class NotFoundError extends DomainError {
  constructor(
    code: string,
    message: string,
    details?: Record<string, unknown>
  ) {
    super(code, message, details)
    this.name = "NotFoundError"
  }
}
