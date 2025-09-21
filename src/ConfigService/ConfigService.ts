import { BaumServiceInterface } from "../BaumServiceInterface.ts";
import { MaybeOptional } from "./MaybeOptional.type.ts";
import { ServiceByToken } from "../ServiceToken.ts";

export const CONFIG_SERVICE_TOKEN = "baum/shared/ConfigService";

export interface ConfigServiceInstance<Optional extends boolean = false> {
  string: (key: string) => MaybeOptional<string, Optional>;
  number: (key: string) => MaybeOptional<number, Optional>;
  boolean: (key: string) => MaybeOptional<boolean, Optional>;
  unknown: (key: string) => MaybeOptional<unknown, Optional>;
  optional: () => ConfigServiceInstance<true>;
}

export interface ConfigService<
  ServiceImplementation extends
    ConfigServiceInstance<false> = ConfigServiceInstance<false>
> extends BaumServiceInterface<
    typeof CONFIG_SERVICE_TOKEN,
    never,
    ServiceImplementation
  > {
  serviceToken: typeof CONFIG_SERVICE_TOKEN;
  factory: () => Promise<ServiceImplementation>;
  Service: ServiceImplementation;
  Deps: never;
}

export const CurrentConfigService =
  ServiceByToken<ConfigService>(CONFIG_SERVICE_TOKEN);
