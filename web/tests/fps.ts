import type { Page } from "@playwright/test";

/**
 * Frame-rate harness for the Phase 3 visuals. CDP CPU throttling ×4 stands in for a mid-range
 * Android phone (product spec: 60 fps there); frames are timed with requestAnimationFrame while
 * `drive` keeps the visual busy. Chromium only (CDP).
 */
export async function measureFps(
  page: Page,
  drive: () => Promise<void>,
  ms = 3000,
): Promise<{ median: number; frames: number }> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  try {
    const sampling = page.evaluate(
      (duration) =>
        new Promise<number[]>((resolve) => {
          const deltas: number[] = [];
          let last = performance.now();
          const end = last + duration;
          const tick = (now: number) => {
            deltas.push(now - last);
            last = now;
            if (now < end) requestAnimationFrame(tick);
            else resolve(deltas);
          };
          requestAnimationFrame(tick);
        }),
      ms,
    );
    await drive();
    const deltas = (await sampling).slice(1).sort((a, b) => a - b);
    const mid = deltas[Math.floor(deltas.length / 2)] ?? Infinity;
    return { median: 1000 / mid, frames: deltas.length };
  } finally {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  }
}

/** Every distinct value an attribute takes while `action` runs (to tell animation from a jump). */
export async function recordAttribute(
  page: Page,
  testId: string,
  attr: string,
  action: () => Promise<void>,
  settleMs = 1200,
): Promise<string[]> {
  await page.evaluate(
    ([id, name]) => {
      const el = document.querySelector(`[data-testid="${id}"]`);
      const seen: string[] = [];
      (window as unknown as { __seen: string[] }).__seen = seen;
      if (!el) return;
      seen.push(el.getAttribute(name!) ?? "");
      new MutationObserver(() => {
        const v = el.getAttribute(name!) ?? "";
        if (seen[seen.length - 1] !== v) seen.push(v);
      }).observe(el, { attributes: true, attributeFilter: [name!] });
    },
    [testId, attr],
  );
  await action();
  await page.waitForTimeout(settleMs);
  return page.evaluate(
    () => (window as unknown as { __seen: string[] }).__seen,
  );
}
