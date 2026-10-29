export function createStorybookAction(actionName: string) {
  return (...args: unknown[]) => {
    console.log(`[Storybook Mock] ${actionName}`, ...args)
  }
}
