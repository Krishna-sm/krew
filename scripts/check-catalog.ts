import fs from "node:fs"
import path from "node:path"

interface WorkspacesConfig {
  packages?: string[]
  catalog?: Record<string, string>
  catalogs?: Record<string, Record<string, string>>
}

interface PackageJson {
  name?: string
  workspaces?: string[] | WorkspacesConfig
  catalog?: Record<string, string>
  catalogs?: Record<string, Record<string, string>>
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

function isCommentKey(key: string): boolean {
  return key.startsWith("//") || key.startsWith("_")
}

function cleanCatalog(
  catalog?: Record<string, string>
): Record<string, string> {
  const result: Record<string, string> = {}
  if (!catalog) return result
  for (const [key, value] of Object.entries(catalog)) {
    if (!isCommentKey(key)) {
      result[key] = value
    }
  }
  return result
}

function cleanNamedCatalogs(
  catalogs?: Record<string, Record<string, string>>
): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = {}
  if (!catalogs) return result
  for (const [catName, catEntries] of Object.entries(catalogs)) {
    if (
      !isCommentKey(catName) &&
      typeof catEntries === "object" &&
      catEntries !== null
    ) {
      result[catName] = cleanCatalog(catEntries)
    }
  }
  return result
}

function findWorkspacePackageJsons(
  rootDir: string,
  rootPkg: PackageJson
): string[] {
  const rawPackages = Array.isArray(rootPkg.workspaces)
    ? rootPkg.workspaces
    : rootPkg.workspaces?.packages || []

  const found = new Set<string>()
  found.add("package.json")

  for (const pattern of rawPackages) {
    const filePattern = pattern.endsWith("/package.json")
      ? pattern
      : pattern.replace(/\/+$/, "") + "/package.json"
    const glob = new Bun.Glob(filePattern)
    for (const match of glob.scanSync(rootDir)) {
      if (
        match.includes("node_modules") ||
        match.includes(".next") ||
        match.includes("dist") ||
        match.includes(".turbo")
      ) {
        continue
      }
      found.add(match)
    }
  }

  return Array.from(found).sort()
}

export function checkCatalogs(rootDir: string = process.cwd()): {
  success: boolean
  errors: string[]
} {
  const rootPkgPath = path.join(rootDir, "package.json")
  if (!fs.existsSync(rootPkgPath)) {
    return {
      success: false,
      errors: [`Root package.json not found at ${rootPkgPath}`],
    }
  }

  const rootPkg: PackageJson = JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))

  const defaultCatalog = {
    ...cleanCatalog(
      typeof rootPkg.workspaces === "object" &&
        !Array.isArray(rootPkg.workspaces)
        ? rootPkg.workspaces.catalog
        : undefined
    ),
    ...cleanCatalog(rootPkg.catalog),
  }

  const namedCatalogs = {
    ...cleanNamedCatalogs(
      typeof rootPkg.workspaces === "object" &&
        !Array.isArray(rootPkg.workspaces)
        ? rootPkg.workspaces.catalogs
        : undefined
    ),
    ...cleanNamedCatalogs(rootPkg.catalogs),
  }

  const packageJsonFiles = findWorkspacePackageJsons(rootDir, rootPkg)
  const errors: string[] = []

  // Map: dependency name -> Map<filePath, { spec: string; section: string }>
  const depUsages = new Map<
    string,
    Map<string, { spec: string; section: string }>
  >()

  for (const relPath of packageJsonFiles) {
    const fullPath = path.join(rootDir, relPath)
    if (!fs.existsSync(fullPath)) continue

    const pkg: PackageJson = JSON.parse(fs.readFileSync(fullPath, "utf8"))
    const sections: Array<
      "dependencies" | "devDependencies" | "optionalDependencies"
    > = ["dependencies", "devDependencies", "optionalDependencies"]

    for (const section of sections) {
      const deps = pkg[section]
      if (!deps) continue

      for (const [name, spec] of Object.entries(deps)) {
        // Internal packages stay * or workspace:*
        if (name.startsWith("@krew/")) continue
        if (isCommentKey(name)) continue

        if (!depUsages.has(name)) {
          depUsages.set(name, new Map())
        }
        depUsages.get(name)!.set(relPath, { spec, section })

        // Rule 2: If it references a catalog, verify the target exists in root catalog
        if (spec.startsWith("catalog:")) {
          const catalogName = spec.slice("catalog:".length).trim()
          if (catalogName === "" || catalogName === "default") {
            if (!(name in defaultCatalog)) {
              errors.push(
                `[catalog:missing] ${relPath} (${section}): "${name}" specifies "${spec}", but "${name}" is not defined in the default catalog in root package.json.`
              )
            }
          } else {
            const namedCat = namedCatalogs[catalogName]
            if (!namedCat) {
              errors.push(
                `[catalog:unknown] ${relPath} (${section}): "${name}" specifies "${spec}", but named catalog "${catalogName}" is not defined in root package.json.`
              )
            } else if (!(name in namedCat)) {
              errors.push(
                `[catalog:missing] ${relPath} (${section}): "${name}" specifies "${spec}", but "${name}" is not defined in catalog "${catalogName}" in root package.json.`
              )
            }
          }
        }
      }
    }
  }

  // Rule 1: A dependency used by 2 or more workspaces must be declared as catalog: / catalog:<name>
  for (const [name, usages] of depUsages.entries()) {
    if (usages.size >= 2) {
      for (const [filePath, { spec, section }] of usages.entries()) {
        if (!spec.startsWith("catalog:")) {
          const workspacesList = Array.from(usages.keys()).join(", ")
          errors.push(
            `[catalog:uncentralized] ${filePath} (${section}): "${name}" is used by ${usages.size} workspaces (${workspacesList}), but specifies hard-coded version "${spec}". It must use "catalog:" or "catalog:<name>".`
          )
        }
      }
    }
  }

  return {
    success: errors.length === 0,
    errors,
  }
}

if (import.meta.main) {
  const result = checkCatalogs()
  if (!result.success) {
    console.error(
      `\n❌ Catalog check failed with ${result.errors.length} error(s):\n`
    )
    for (const err of result.errors) {
      console.error(`  • ${err}`)
    }
    console.error(
      '\nTo fix: centralize shared dependencies in root package.json under `workspaces.catalog` (or `workspaces.catalogs.<name>`), and reference them with "catalog:" in workspace package.json files.\n'
    )
    process.exit(1)
  } else {
    console.log(
      "✔ Catalog check passed: all shared dependencies are centralized and valid."
    )
    process.exit(0)
  }
}
