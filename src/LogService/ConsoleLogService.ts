import { BaumService } from "../Service.ts";
import {
  LOG_SERVICE_TOKEN,
  LogServiceInstance
} from "./LogService.ts";

export class ConsoleLogService extends BaumService({
  serviceToken: LOG_SERVICE_TOKEN,
  factory: async (): Promise<LogServiceInstance> =>
    console
}) {}
