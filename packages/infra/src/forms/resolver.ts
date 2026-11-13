import { zodResolver } from "@hookform/resolvers/zod"
import type { Resolver } from "react-hook-form"
import type { z } from "zod"

import {
  createErrorMapper,
  validateMessagesAgainstSchemaAST,
} from "./error-mapper"
import type { ExhaustiveMessages } from "./types"

export function createZodResolver<
  TShape extends z.core.$ZodLooseShape,
  TConfig extends z.core.$ZodObjectConfig,
  TContext = unknown,
>(
  schema: z.ZodObject<TShape, TConfig>,
  messages: ExhaustiveMessages<TShape>,
  schemaOptions?: z.core.ParseContext,
  resolverOptions?: { readonly mode?: "async" | "sync"; readonly raw?: false }
): Resolver<
  z.input<z.ZodObject<TShape, TConfig>>,
  TContext,
  z.output<z.ZodObject<TShape, TConfig>>
>
export function createZodResolver<
  TShape extends z.core.$ZodLooseShape,
  TConfig extends z.core.$ZodObjectConfig,
  TPipeOut extends z.core.$ZodType = z.core.$ZodType,
  TContext = unknown,
>(
  schema: z.ZodPipe<z.ZodObject<TShape, TConfig>, TPipeOut>,
  messages: ExhaustiveMessages<TShape>,
  schemaOptions?: z.core.ParseContext,
  resolverOptions?: { readonly mode?: "async" | "sync"; readonly raw?: false }
): Resolver<
  z.input<z.ZodObject<TShape, TConfig>>,
  TContext,
  z.output<z.ZodPipe<z.ZodObject<TShape, TConfig>, TPipeOut>>
>
export function createZodResolver<
  TShape extends z.core.$ZodLooseShape = z.core.$ZodLooseShape,
  TConfig extends z.core.$ZodObjectConfig = z.core.$ZodObjectConfig,
  TContext = unknown,
>(
  schema: z.core.$ZodType,
  messages: ExhaustiveMessages<TShape>,
  schemaOptions?: z.core.ParseContext,
  resolverOptions?: { readonly mode?: "async" | "sync"; readonly raw?: false }
): Resolver<
  z.input<z.ZodObject<TShape, TConfig>>,
  TContext,
  z.output<z.core.$ZodType>
> {
  validateMessagesAgainstSchemaAST(schema, messages)

  const errorMap = createErrorMapper(schema, messages)

  return zodResolver(
    schema as Parameters<typeof zodResolver>[0],
    {
      ...schemaOptions,
      error: errorMap,
    },
    resolverOptions
  ) as unknown as Resolver<
    z.input<z.ZodObject<TShape, TConfig>>,
    TContext,
    z.output<z.core.$ZodType>
  >
}
