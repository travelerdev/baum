export class BaumError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BaumError";
  }
}

export class BaumServiceNotRegisteredError extends BaumError {
  constructor(serviceToken: string) {
    super(`Service ${serviceToken} not registered`);
    this.name = "BaumServiceNotRegisteredError";
  }
}
