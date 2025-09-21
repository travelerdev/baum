export type MaybeOptional<
  T,
  Optional extends boolean = false
> = Optional extends true ? T | undefined : T;
