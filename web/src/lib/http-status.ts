// Official HTTP reason phrases, shown as the title of the status screens. They are the
// standard wording of the protocol, so they are not translated; the explanatory line under
// the title is.
export const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  408: 'Request Timeout',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
}

// Title of a status screen, for example "Not Found". The screen already draws the number in large
// digits behind the message, so it is not repeated.
export function httpStatusPhrase(status: number): string {
  return HTTP_STATUS_MESSAGES[status] ?? String(status)
}

// Browser tab title: the numeric code and the phrase, for example "404 Not Found".
export function httpStatusMessage(status: number): string {
  const phrase = HTTP_STATUS_MESSAGES[status]
  return phrase ? `${status} ${phrase}` : String(status)
}
