export class BadRequestError extends Error {
  code = "Bad Request " as const;
}

export class NotFoundError extends Error {
  code = "Resource not found" as const;
}
