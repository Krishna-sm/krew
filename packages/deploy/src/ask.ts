import { createInterface } from "node:readline/promises"

export async function ask(
  question: string,
  input: NodeJS.ReadableStream = process.stdin,
  output: NodeJS.WritableStream = process.stdout
): Promise<string> {
  const prompt = createInterface({ input, output })
  try {
    return (await prompt.question(question)).trim()
  } finally {
    prompt.close()
  }
}
