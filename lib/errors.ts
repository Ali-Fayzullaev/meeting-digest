// Ошибка с понятным пользователю текстом и HTTP-статусом.
// Route Handler превращает её в ответ { error: message } с этим статусом.
export class DigestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "DigestError";
    this.status = status;
  }
}
