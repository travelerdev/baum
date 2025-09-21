import {
  AnyBaumServiceInterface,
  BaumServiceInterface,
  ServiceFactory
} from "./BaumServiceInterface.ts";

export function BaumService<
  Token extends string,
  ReturnType,
  Deps extends AnyBaumServiceInterface = never
>(shell: { serviceToken: Token; factory: ServiceFactory<Deps, ReturnType> }) {
  class SomeBaumServiceProvider extends BaumServiceProvider<
    Token,
    ReturnType,
    Deps
  > {
    constructor() {
      super(shell.serviceToken, shell.factory);
    }

    static Deps: Deps = undefined as unknown as Deps;
    static Service: ReturnType = undefined as unknown as ReturnType;
    static serviceToken: Token = shell.serviceToken;
    static factory: ServiceFactory<Deps, ReturnType> = shell.factory;
  }

  // Covering our bases here - both the result of `new` on this class AND the class itself should conform to
  // the BaumServiceInterface for our desired service.
  return SomeBaumServiceProvider satisfies BaumServiceInterface<
    Token,
    Deps,
    ReturnType
  >;
}

export class BaumServiceProvider<
  Token extends string,
  ReturnType,
  Deps extends AnyBaumServiceInterface = never
> implements BaumServiceInterface<Token, Deps, ReturnType>
{
  constructor(
    public readonly serviceToken: Token,
    public readonly factory: ServiceFactory<Deps, ReturnType>
  ) {}

  public get Deps(): Deps {
    const result = undefined as unknown as Deps;
    if (!result) {
      throw new Error(
        "This is not a valid function for Runtime - it should only be used for type reference."
      );
    }
    return result;
  }
  public get Service(): ReturnType {
    const result = undefined as unknown as ReturnType;
    if (!result) {
      throw new Error(
        "This is not a valid function for Runtime - it should only be used for type reference."
      );
    }
    return result;
  }
}
