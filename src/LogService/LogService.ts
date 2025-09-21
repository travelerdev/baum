import { BaumServiceInterface } from "../BaumServiceInterface.ts";
import { ServiceByToken } from "../ServiceToken.ts";

export const LOG_SERVICE_TOKEN = "baum/shared/LogService";

export interface LogServiceInstance {
  log: (message: string) => void;
  error: (message: string) => void;
  warn: (message: string) => void;
  info: (message: string) => void;
  debug: (message: string) => void;
}

export interface LogService<
  ServiceImplementation extends
    LogServiceInstance = LogServiceInstance
> extends BaumServiceInterface<
    typeof LOG_SERVICE_TOKEN,
    never,
    ServiceImplementation
  > {
  serviceToken: typeof LOG_SERVICE_TOKEN;
  factory: () => Promise<ServiceImplementation>;
  Service: ServiceImplementation;
  Deps: never;
}

export const CurrentLogService =
  ServiceByToken<LogService>(LOG_SERVICE_TOKEN);
