const HEREDOC =
  /<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1[^\n]*\n[\s\S]*?\n\s*\2(?=\n|$)/g
const QUOTED = /'[^']*'|"(?:[^"\\]|\\.)*"/g
const SEGMENT_SPLIT = /&&|\|\||[;|\n&()]/

const words = (command: string) =>
  command
    .replace(HEREDOC, " ")
    .replace(QUOTED, " '' ")
    .split(SEGMENT_SPLIT)
    .map((segment) => segment.trim().split(/\s+/).filter(Boolean))

const isShortFlagWith = (word: string, flag: string) =>
  /^-[A-Za-z]+$/.test(word) && word.slice(1).includes(flag)

const GIT_OPTIONS_WITH_VALUE = new Set([
  "-C",
  "-c",
  "--git-dir",
  "--work-tree",
  "--namespace",
])

function gitBypass(args: string[]): string | null {
  let index = 0
  for (let option = args[0]; option?.startsWith("-"); option = args[index]) {
    if (option === "-c" && args[index + 1]?.startsWith("core.hooksPath"))
      return "git -c core.hooksPath"
    if (
      option.startsWith("--config-env") ||
      option.startsWith("-ccore.hooksPath")
    )
      return "git config override"
    index += GIT_OPTIONS_WITH_VALUE.has(option) ? 2 : 1
  }
  const [subcommand, ...rest] = args.slice(index)
  if (subcommand === "commit") {
    if (rest.includes("--no-verify")) return "git commit --no-verify"
    if (rest.some((word) => isShortFlagWith(word, "n"))) return "git commit -n"
  }
  if (subcommand === "push" && rest.includes("--no-verify"))
    return "git push --no-verify"
  if (
    subcommand === "config" &&
    rest.some((word) => word.startsWith("core.hooksPath"))
  )
    return "git config core.hooksPath"
  return null
}

const NESTED_SHELL = /\b(?:(?:ba|z)?sh\s+-c|eval)\s+(['"])([\s\S]*?)\1/g

export function findHookBypass(command: string): string | null {
  for (const [, , inner] of command.matchAll(NESTED_SHELL)) {
    const found = inner === undefined ? null : findHookBypass(inner)
    if (found) return found
  }
  for (const segment of words(command)) {
    if (segment.includes("HUSKY=0")) {
      const word = segment[0]
      if (word === "export" || word === "env" || word?.includes("="))
        return "HUSKY=0"
    }
    let index = 0
    while (
      segment[index] === "env" ||
      segment[index] === "command" ||
      /^[A-Za-z_][A-Za-z0-9_]*=/.test(segment[index] ?? "")
    )
      index++
    if (segment[index] === "git") {
      const found = gitBypass(segment.slice(index + 1))
      if (found) return found
    }
  }
  return null
}
