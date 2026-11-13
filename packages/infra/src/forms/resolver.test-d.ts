import type { Resolver } from "react-hook-form"
import { z } from "zod"

import { createZodResolver } from "./resolver"

// 1. The target schema
const CreateProject = z
  .object({
    name: z.string().trim().min(1).max(160),
    location: z.string().trim().max(160).nullish(),
    reraNumber: z.string().trim().max(120).nullish(),
    type: z.string().trim().max(40).nullish(),
    status: z.string().trim().max(40).nullish(),
  })
  .strict()

type CreateProjectInput = z.input<typeof CreateProject>
type CreateProjectOutput = z.output<typeof CreateProject>

// 2. Complete valid configuration must compile cleanly
const validResolver = createZodResolver(CreateProject, {
  name: {
    required: "Project name is required",
    tooLong: "Project name is too long",
  },
  location: {
    tooLong: "Location is too long",
  },
  reraNumber: {
    tooLong: "RERA number is too long",
  },
  type: {
    tooLong: "Project type is too long",
  },
  status: {
    tooLong: "Project status is too long",
  },
})

const _typedResolver: Resolver<
  CreateProjectInput,
  unknown,
  CreateProjectOutput
> = validResolver
void _typedResolver

// 3. Missing required message on a field MUST cause a compile-time error
// @ts-expect-error — Property 'required' is missing in type '{}'
createZodResolver(CreateProject, {
  name: {},
  location: { tooLong: "Location is too long" },
  reraNumber: { tooLong: "RERA number is too long" },
  type: { tooLong: "Project type is too long" },
  status: { tooLong: "Project status is too long" },
})

// 4. Missing field MUST cause a compile-time error
// @ts-expect-error — Property 'status' is missing in type
createZodResolver(CreateProject, {
  name: {
    required: "Project name is required",
    tooLong: "Project name is too long",
  },
  location: { tooLong: "Location is too long" },
  reraNumber: { tooLong: "RERA number is too long" },
  type: { tooLong: "Project type is too long" },
})

// 5. Schema Evolution Test:
const SchemaV1 = z.object({
  name: z.string().min(1).max(160),
})

const SchemaV2 = z.object({
  name: z.string().min(1).max(160),
  budget: z.number().min(1),
})

const v1Config = {
  name: {
    required: "Name is required",
    tooLong: "Name is too long",
  },
}

// v1Config compiles cleanly for SchemaV1
createZodResolver(SchemaV1, v1Config)

// v1Config fails for SchemaV2 because 'budget' is missing
// @ts-expect-error — Property 'budget' is missing in type
createZodResolver(SchemaV2, v1Config)

// Fully updated config compiles cleanly for SchemaV2
createZodResolver(SchemaV2, {
  name: {
    required: "Name is required",
    tooLong: "Name is too long",
  },
  budget: {
    required: "Budget is required",
    tooSmall: "Budget must be at least 1",
    tooBig: "Budget is too big",
  },
})

// 6. Refined Schema Test
const RefinedSchema = z
  .object({
    name: z.string().min(1),
    mobile: z.string().min(10),
  })
  .refine((data) => data.name.length > 0, { message: "Invalid name" })

const refinedResolver = createZodResolver(RefinedSchema, {
  name: { required: "Name is required" },
  mobile: { required: "Mobile is required" },
})
void refinedResolver
