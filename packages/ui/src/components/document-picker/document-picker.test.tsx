import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { DocumentPicker } from "./document-picker"

describe("DocumentPicker (Web)", () => {
  it("renders dropzone in empty state", () => {
    const html = renderToString(<DocumentPicker />)
    expect(html).toContain("Drop an image here, or click to browse")
    expect(html).toContain("PNG, JPG, WEBP, or GIF up to 5MB")
  })

  it("renders image preview when value is provided", () => {
    const html = renderToString(
      <DocumentPicker value="https://example.com/avatar.jpg" />
    )
    expect(html).toContain("https://example.com/avatar.jpg")
    expect(html).toContain("Image selected")
    expect(html).toContain("Ready to upload")
  })

  it("supports disabled state", () => {
    const html = renderToString(
      <DocumentPicker value="https://example.com/avatar.jpg" disabled />
    )
    expect(html).not.toContain("Remove image")
  })
})
