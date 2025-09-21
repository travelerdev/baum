import {
  AnyBaumServiceInterface,
  BaumServiceIdentifier
} from "./BaumServiceInterface.ts";

export type ServiceTokenProvider<Service extends AnyBaumServiceInterface> =
  BaumServiceIdentifier<Service["serviceToken"], Service["Service"]>;

export function ServiceByToken<Service extends AnyBaumServiceInterface>(
  token: Service["serviceToken"]
): ServiceTokenProvider<Service> {
  return {
    serviceToken: token,
    Service: undefined as unknown as Service["Service"]
  };
}
