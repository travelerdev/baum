/* eslint-disable @typescript-eslint/no-explicit-any */
import { ServiceTokenProvider } from "./ServiceToken.ts";
import type {
  AnyBaumServiceInterface,
  BaumServiceInterface,
  ProviderResult,
  ServiceFactory,
  ServiceProvider
} from "./BaumServiceInterface.ts";
import { BaumError, BaumServiceNotRegisteredError } from "./BuamError.ts";
import type { Class, IterableElement } from "type-fest";

type ClassInstance<T> = T extends Class<infer U> ? U : never;

export interface LayerLike<
  Output extends BaumServiceInterface<string, any, any>,
  Requirements extends AnyBaumServiceInterface = never
> extends ServiceProvider<Output, Requirements> {
  meetRequirements: (
    requirements: ServiceProvider<Requirements>
  ) => LayerLike<Output | Requirements, never>;

  andThen<
    const NextLayerOutput extends Class<
      BaumServiceInterface<string, any, any>
    >[]
  >(
    ...nextLayer: NextLayerOutput
  ): Layer<
    ClassInstance<IterableElement<NextLayerOutput>>,
    Requirements,
    Output
  >;
}

export class Layer<
  Output extends BaumServiceInterface<
    string,
    Requirements | ProvidedDownstream,
    any
  >,
  Requirements extends AnyBaumServiceInterface = never,
  ProvidedDownstream extends AnyBaumServiceInterface = never
> implements LayerLike<Output | ProvidedDownstream, Requirements>
{
  private thisLayerMemoizations = {} as Partial<
    Record<Output["serviceToken"], Promise<Output["Service"]>>
  >;

  private readonly providersInLayer: Output[];
  protected downstreamLayer?: ServiceProvider<ProvidedDownstream, Requirements>;

  constructor(...providersInLayer: Output[]) {
    this.providersInLayer = providersInLayer;
  }

  public meetRequirements(
    requirements: ServiceProvider<Requirements>
  ): Layer<Output, never, ProvidedDownstream | Requirements> {
    // The way to meet the requirements is to reach all the way down the chain to the
    // leaf node and add the requirements provider as a new leaf node.
    // This is a recursive process, so we need to call the meetRequirements method on the downstream layer
    // until we reach the leaf node
    if (this.downstreamLayer instanceof Layer) {
      this.downstreamLayer.meetRequirements(requirements);
    } else if (this.downstreamLayer) {
      throw new BaumError(
        "Downstream layer is not a Layer - either Requirements were already met or an invalid state has occurred"
      );
    } else {
      this.downstreamLayer = requirements;
    }
    return this as Layer<Output, never, ProvidedDownstream | Requirements>;
  }

  public async instance<const SoughtType extends Output | ProvidedDownstream>(
    sought: SoughtType | ServiceTokenProvider<SoughtType>
  ): ProviderResult<SoughtType, Requirements> {
    const assumingThisLayerKey = sought.serviceToken as Output["serviceToken"];

    // First we check in case the sought service is already memoized in this layer.
    const memoized = this.thisLayerMemoizations[assumingThisLayerKey] as
      | ProviderResult<SoughtType, Requirements>
      | undefined;

    if (memoized) {
      return memoized;
    }

    const provider = this.providersInLayer.find(
      (provider) => provider.serviceToken === assumingThisLayerKey
    );

    /**
     * If we don't have a provider for the sought service as this layer, check downstream.
     */
    if (!provider) {
      if (this.downstreamLayer) {
        return this.downstreamLayer.instance(sought as ProvidedDownstream);
      } else {
        throw new BaumServiceNotRegisteredError(sought.serviceToken);
      }
    }

    const resultFactory = provider.factory as ServiceFactory<
      Requirements | ProvidedDownstream,
      SoughtType
    >;

    const result = Promise.resolve(
      resultFactory(
        this.downstreamLayer as ServiceProvider<
          Requirements | ProvidedDownstream
        >
      )
    ) as ProviderResult<SoughtType, Requirements>;

    this.thisLayerMemoizations[assumingThisLayerKey] = result;

    return result;
  }

  public static root<
    const BaseLayerOutput extends Class<
      BaumServiceInterface<string, Requirements, unknown>
    >[],
    Requirements extends BaumServiceInterface<string, any, any> = never
  >(
    ...providers: BaseLayerOutput
  ): Layer<
    ClassInstance<IterableElement<BaseLayerOutput>>,
    Requirements,
    never
  > {
    const result = new Layer<
      ClassInstance<IterableElement<BaseLayerOutput>>,
      Requirements,
      never
    >(
      ...providers.map(
        (provider) =>
          new provider() as ClassInstance<IterableElement<BaseLayerOutput>>
      )
    );
    return result;
  }

  public andThen<
    const NextLayerOutput extends Class<
      BaumServiceInterface<string, any, any>
    >[]
  >(
    ...nextLayer: NextLayerOutput
  ): Layer<
    ClassInstance<IterableElement<NextLayerOutput>>,
    Requirements,
    ProvidedDownstream | Output
  > {
    const upstreamLayer = new Layer<
      ClassInstance<IterableElement<NextLayerOutput>>,
      Requirements,
      ProvidedDownstream | Output
    >(
      ...nextLayer.map(
        (provider) =>
          new provider() as ClassInstance<IterableElement<NextLayerOutput>>
      )
    );
    upstreamLayer.downstreamLayer = this;
    return upstreamLayer;
  }

  public static fromProvider<
    Output extends BaumServiceInterface<string, any, any>
  >(provider: ServiceProvider<Output>): Layer<never, never, Output> {
    const wrapperLayer = new Layer<never, never, Output>();
    wrapperLayer.downstreamLayer = provider;
    return wrapperLayer;
  }
}
