import { afterEach, describe, expect, it, vi } from "vitest";
import { clearCsrfToken, getCsrfHeaders } from "./csrf";

describe("CSRF headers", () => {
  afterEach(() => {
    clearCsrfToken();
    vi.unstubAllGlobals();
  });

  it("uses the header name returned by the server and reuses the cached token", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: "csrf-token",
        headerName: "X-CSRF-TOKEN",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(getCsrfHeaders()).resolves.toEqual({
      "X-CSRF-TOKEN": "csrf-token",
    });
    await expect(getCsrfHeaders()).resolves.toEqual({
      "X-CSRF-TOKEN": "csrf-token",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
