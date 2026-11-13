import { afterEach, describe, expect, it, vi } from "vitest"

import { consoleOtpSender } from "./otp-sender"

afterEach(() => {
  vi.restoreAllMocks()
})

describe("consoleOtpSender", () => {
  it("writes one stdout line with the number and the code", async () => {
    const write = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true)

    await consoleOtpSender.send({
      phoneNumber: "+919988776655",
      code: "123456",
    })

    expect(write).toHaveBeenCalledExactlyOnceWith(
      "[Phone OTP] +919988776655: 123456\n"
    )
  })
})
