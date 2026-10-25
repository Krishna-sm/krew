// @storybook/addon-docs ships mdx-loader without a .d.ts; this is the webpack loader shape it calls.
declare module "@storybook/addon-docs/mdx-loader" {
  type LoaderContext = {
    async: () => (error: unknown) => void
    getOptions: () => { mdxCompileOptions: { remarkPlugins: unknown[] } }
    resourcePath: string
  }
  export default function loader(this: LoaderContext, source: string): void
}
