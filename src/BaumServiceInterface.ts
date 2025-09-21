import { ServiceTokenProvider } from "./ServiceToken.ts";
import type { IsNever } from "type-fest";

type ArgIfNotNever<TestValue, Arg, ReturnType> =
  IsNever<TestValue> extends true
    ? (ignored?: Arg) => ReturnType
    : (arg: Arg) => ReturnType;

export type BaumServiceIdentifier<Token extends string, ReturnType> = {
  serviceToken: Token;
  /**
   * Hack(zack): This will, in practice, always be undefined at runtime. However, in TS land it can
   * be used to type the underlying returned service instance using `(typeof YourService)["Service"]`.
   */
  Service: ReturnType;
};

export interface BaumServiceInterface<
  Token extends string,
  Deps extends AnyBaumServiceInterface,
  ReturnType
> extends BaumServiceIdentifier<Token, ReturnType> {
  factory: ServiceFactory<Deps, ReturnType>;
}

export type AnyBaumServiceInterface = BaumServiceInterface<
  string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  BaumServiceInterface<string, any, unknown>,
  unknown
>;

export type ProviderResult<
  T extends BaumServiceIdentifier<string, unknown>,
  MissingRequirements = never
> = Promise<
  IsNever<MissingRequirements> extends true
    ? T["Service"]
    : "ERROR: Baum Service requirements not met in provider"
>;

/**
 * A service provider is used to instantiate or retrieve an instance of any
 * number of services that are available in the layer network.
 */
export interface ServiceProvider<
  ScopedTypes extends AnyBaumServiceInterface,
  MissingRequirements = never
> {
  /**
   * Fetch (or instantiate) an instance of a service from the layer network.
   * @param sought - The service to fetch or instantiate.
   * @returns A promise for the instance of the service (or a typed error string
   *   if the service requirements for this service network are not met).
   */
  instance: <const SoughtType extends ScopedTypes>(
    sought: SoughtType | ServiceTokenProvider<SoughtType>
  ) => ProviderResult<SoughtType, MissingRequirements>;
}

/**
 * The service factory is the function which is used to create a single instance of the service.
 * It takes in a provider for the dependencies of the service, if there are any, and returns
 * a promise for the instance of the service (or the service itself if async isn't needed).
 */
export type ServiceFactory<
  Deps extends AnyBaumServiceInterface,
  ReturnType
> = ArgIfNotNever<Deps, ServiceProvider<Deps>, Promise<ReturnType>>;
