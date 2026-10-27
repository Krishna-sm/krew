import type { z } from "zod"

export type UnwrapZodType<T> = T extends {
  _zod: { def: { innerType: infer Inner } }
}
  ? UnwrapZodType<Inner>
  : T extends {
        _zod: { def: { in: infer Inner } }
      }
    ? UnwrapZodType<Inner>
    : T extends {
          _zod: { def: { schema: infer Inner } }
        }
      ? UnwrapZodType<Inner>
      : T

export type IsNullishZodType<T> = T extends {
  _zod: { def: { type: "optional" | "nullable" } }
}
  ? true
  : T extends {
        _zod: { def: { innerType: infer Inner } }
      }
    ? IsNullishZodType<Inner>
    : false

export type IsDefaultZodType<T> = T extends {
  _zod: { def: { type: "default" } }
}
  ? true
  : T extends {
        _zod: { def: { innerType: infer Inner } }
      }
    ? IsDefaultZodType<Inner>
    : false

export type FieldMessagesFor<TField> =
  UnwrapZodType<TField> extends z.ZodISODateTime
    ? {
        readonly invalid: string
        readonly required?: string
      }
    : UnwrapZodType<TField> extends z.ZodString
      ? IsNullishZodType<TField> extends true
        ? {
            readonly tooLong?: string
            readonly tooShort?: string
            readonly invalid?: string
            readonly required?: string
          }
        : IsDefaultZodType<TField> extends true
          ? {
              readonly tooLong?: string
              readonly tooShort?: string
              readonly invalid?: string
              readonly required?: string
            }
          : {
              readonly required: string
              readonly tooLong?: string
              readonly tooShort?: string
              readonly invalid?: string
            }
      : UnwrapZodType<TField> extends z.ZodNumber
        ? IsNullishZodType<TField> extends true
          ? {
              readonly tooSmall?: string
              readonly tooBig?: string
              readonly invalid?: string
              readonly required?: string
            }
          : IsDefaultZodType<TField> extends true
            ? {
                readonly tooSmall?: string
                readonly tooBig?: string
                readonly invalid?: string
                readonly required?: string
              }
            : {
                readonly required: string
                readonly tooSmall?: string
                readonly tooBig?: string
                readonly invalid?: string
              }
        : UnwrapZodType<TField> extends { _zod: { def: { type: "enum" } } }
          ? {
              readonly invalid: string
              readonly required?: string
            }
          : UnwrapZodType<TField> extends z.ZodBoolean
            ? IsNullishZodType<TField> extends true
              ? { readonly required?: string; readonly invalid?: string }
              : { readonly required: string; readonly invalid?: string }
            : {
                readonly invalid?: string
                readonly required?: string
                readonly tooLong?: string
                readonly tooShort?: string
                readonly tooSmall?: string
                readonly tooBig?: string
              }

export type ExhaustiveMessages<TShape extends z.core.$ZodLooseShape> = {
  readonly [K in keyof TShape]: FieldMessagesFor<TShape[K]>
}
