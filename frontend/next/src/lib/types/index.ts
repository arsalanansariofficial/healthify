import type z from 'zod';

export type FactoryResults<T extends Record<string, () => unknown>> = {
  [K in keyof T]: ReturnType<T[K]>;
};

export type ModelType<T> = { [k in keyof T]: z.infer<T[k]> };
