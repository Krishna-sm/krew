import type { ResolverOptions } from "react-hook-form"
import { describe, expect, it } from "vitest"
import { z } from "zod"

import { createZodResolver } from "./resolver"

describe("createZodResolver", () => {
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

  const messages = {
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
    remarks: {
      tooLong: "Remarks are too long",
    },
  }

  const resolver = createZodResolver(CreateProject, messages)
  const resolverContext = {}
  const resolverOptions: ResolverOptions<CreateProjectInput> = {
    fields: {},
    shouldUseNativeValidation: false,
  }

  it("returns 'Project name is required' when name is empty string", async () => {
    const result = await resolver(
      { name: "" },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.name).toBeDefined()
    expect(result.errors.name?.message).toBe("Project name is required")
  })

  it("returns 'Project name is too long' when name exceeds 160 characters", async () => {
    const result = await resolver(
      { name: "a".repeat(161) },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.name).toBeDefined()
    expect(result.errors.name?.message).toBe("Project name is too long")
  })

  it("accepts undefined for nullish optional field location", async () => {
    const result = await resolver(
      { name: "Valid Project", location: undefined },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.location).toBeUndefined()
  })

  it("accepts null for nullish optional field location", async () => {
    const result = await resolver(
      { name: "Valid Project", location: null },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.location).toBeUndefined()
  })

  it("returns 'Location is too long' when location exceeds 160 characters", async () => {
    const result = await resolver(
      { name: "Valid Project", location: "b".repeat(161) },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.location).toBeDefined()
    expect(result.errors.location?.message).toBe("Location is too long")
  })

  it("returns 'RERA number is too long' when reraNumber exceeds 120 characters", async () => {
    const result = await resolver(
      { name: "Valid Project", reraNumber: "c".repeat(121) },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.reraNumber).toBeDefined()
    expect(result.errors.reraNumber?.message).toBe("RERA number is too long")
  })

  it("returns 'Project type is too long' when type exceeds 40 characters", async () => {
    const result = await resolver(
      { name: "Valid Project", type: "d".repeat(41) },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.type).toBeDefined()
    expect(result.errors.type?.message).toBe("Project type is too long")
  })

  it("returns 'Project status is too long' when status exceeds 40 characters", async () => {
    const result = await resolver(
      { name: "Valid Project", status: "e".repeat(41) },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.status).toBeDefined()
    expect(result.errors.status?.message).toBe("Project status is too long")
  })

  it("returns individual custom error messages for multiple simultaneous invalid fields", async () => {
    const result = await resolver(
      {
        name: "",
        location: "b".repeat(161),
        reraNumber: "c".repeat(121),
      },
      resolverContext,
      resolverOptions
    )

    expect(result.errors.name?.message).toBe("Project name is required")
    expect(result.errors.location?.message).toBe("Location is too long")
    expect(result.errors.reraNumber?.message).toBe("RERA number is too long")
  })

  it("returns parsed values and empty errors on valid form submission", async () => {
    const validData = {
      name: "Palm Heights",
      location: "Sector 62",
      reraNumber: "Prestige Group",
      type: "Residential",
      status: "Under Construction",
    }

    const result = await resolver(validData, resolverContext, resolverOptions)

    expect(result.errors).toEqual({})
    expect(result.values).toEqual(validData)
  })

  it("supports schemas with .default(...) and parses default values correctly", async () => {
    const SchemaWithDefaults = z.object({
      title: z.string().min(1).max(50),
      limit: z.number().min(1).max(100).default(50),
      role: z.enum(["admin", "user"]).default("user"),
    })

    type SchemaWithDefaultsInput = z.input<typeof SchemaWithDefaults>

    const defaultResolver = createZodResolver(SchemaWithDefaults, {
      title: {
        required: "Title is required",
        tooLong: "Title is too long",
      },
      limit: {
        tooSmall: "Limit must be at least 1",
        tooBig: "Limit cannot exceed 100",
      },
      role: {
        invalid: "Invalid role",
      },
    })

    const defaultOptions: ResolverOptions<SchemaWithDefaultsInput> = {
      fields: {},
      shouldUseNativeValidation: false,
    }

    // Submitting without limit and role should populate defaults
    const result1 = await defaultResolver(
      { title: "Valid Title" },
      resolverContext,
      defaultOptions
    )
    expect(result1.errors).toEqual({})
    expect(result1.values).toEqual({
      title: "Valid Title",
      limit: 50,
      role: "user",
    })

    // Submitting invalid limit exceeding max
    const result2 = await defaultResolver(
      { title: "Valid Title", limit: 200 },
      resolverContext,
      defaultOptions
    )
    expect(result2.errors.limit?.message).toBe("Limit cannot exceed 100")
  })
})
