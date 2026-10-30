// Stories import brand SVGs as URLs, which Storybook's Vite build resolves.
declare module "*.svg" {
  const src: string
  export default src
}
