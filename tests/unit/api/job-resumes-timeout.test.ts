import { describe, expect, it, vi } from "vitest";
import { withTimeout } from "../../../lib/utils/with-timeout";

describe("resume upload timeouts", () => {
  it("returns the result when work finishes before the timeout", async () => {
    await expect(withTimeout(Promise.resolve("done"), 100)).resolves.toBe("done");
  });

  it("returns null when work does not finish before the timeout", async () => {
    vi.useFakeTimers();

    const pendingWork = new Promise<string>(() => {});
    const resultPromise = withTimeout(pendingWork, 100);

    await vi.advanceTimersByTimeAsync(101);

    await expect(resultPromise).resolves.toBeNull();

    vi.useRealTimers();
  });
});
