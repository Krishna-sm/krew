import fs from "node:fs"
import path from "node:path"

import loader from "@storybook/addon-docs/mdx-loader"

type MdastNode = {
  type: string
  name?: string | null
  children?: MdastNode[]
  position?: { start: { line: number } }
}

function compileMdx(
  source: string,
  file: string,
  remarkPlugin: () => (tree: MdastNode) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    loader.call(
      {
        async: () => (error: unknown) => (error ? reject(error) : resolve()),
        getOptions: () => ({
          mdxCompileOptions: { remarkPlugins: [remarkPlugin] },
        }),
        resourcePath: file,
      },
      source
    )
  })
}

export async function findTextOnOwnLine(
  source: string,
  file: string
): Promise<string[]> {
  const errors: string[] = []
  const walk = (node: MdastNode) => {
    if (
      node.type === "mdxJsxFlowElement" &&
      node.children?.some((child) => child.type === "paragraph")
    ) {
      errors.push(
        `${file}:${node.position?.start.line ?? "?"} <${node.name ?? ""}> has text on its own line, so MDX wraps it in a <p> that takes the docs text color. Put the text on the tag's line.`
      )
    }
    node.children?.forEach(walk)
  }
  await compileMdx(source, file, () => walk)
  return errors
}

export async function checkMdxText(storiesDir: string): Promise<string[]> {
  const files = fs
    .readdirSync(storiesDir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => path.join(storiesDir, file))
  const results = await Promise.all(
    files.map((file) => findTextOnOwnLine(fs.readFileSync(file, "utf8"), file))
  )
  return results.flat()
}
