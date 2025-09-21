import { ConfigError } from "./ConfigError.ts";
import { ConfigServiceInstance } from "./ConfigService.ts";
import { MaybeOptional } from "./MaybeOptional.type.ts";

export class BaseConfigServiceImplementation<Optional extends boolean = false>
  implements ConfigServiceInstance<Optional>
{
  private readonly optionalCopy: ConfigServiceInstance<true> | undefined;

  constructor(
    private readonly envRecord: Record<string, unknown>,
    private readonly isOptional: Optional
  ) {
    if (!this.isOptional) {
      this.optionalCopy = new BaseConfigServiceImplementation<true>(
        this.envRecord,
        true
      );
    }
  }

  private enforceOptionality<T>(
    candidate: T | null | undefined,
    key: string
  ): MaybeOptional<T, Optional> {
    if (this.isOptional) {
      return candidate as MaybeOptional<T, Optional>;
    } else if (candidate === null || candidate === undefined) {
      throw new ConfigError("Missing configuration value for key: " + key);
    } else {
      return candidate as T;
    }
  }

  unknown = (key: string): MaybeOptional<unknown, Optional> => {
    const candidate = this.envRecord[key];
    if (candidate !== undefined && candidate !== null) {
      return candidate;
    } else {
      return this.enforceOptionality<unknown>(undefined, key);
    }
  };

  string = (key: string): MaybeOptional<string, Optional> => {
    const candidate = this.envRecord[key];
    if (
      typeof candidate === "string" ||
      candidate !== undefined ||
      candidate !== null
    ) {
      return String(candidate);
    } else {
      return this.enforceOptionality<string>(undefined, key);
    }
  };

  number = (key: string): MaybeOptional<number, Optional> => {
    const candidate = this.envRecord[key];
    if (typeof candidate === "number") {
      return candidate;
    } else if (!!candidate) {
      const parsedCandidate = Number(candidate);
      if (isNaN(parsedCandidate)) {
        throw new ConfigError("Non-number value for key: " + key);
      }
      return parsedCandidate;
    } else {
      return this.enforceOptionality<number>(undefined, key);
    }
  };

  boolean = (key: string): MaybeOptional<boolean, Optional> => {
    const candidate = this.envRecord[key];
    if (typeof candidate === "boolean") {
      return candidate;
    } else if (
      ["true", "1", "0", "false"].includes(String(candidate).toLowerCase())
    ) {
      const parsedCandidate = String(candidate).toLowerCase();
      return parsedCandidate === "true" || parsedCandidate === "1";
    } else {
      return this.enforceOptionality<boolean>(undefined, key);
    }
  };

  optional = () => {
    return this.optionalCopy ?? (this as ConfigServiceInstance<true>);
  };
}
