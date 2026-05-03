import { expect } from "@playwright/test";
import type { PlayPage } from "../../pom/play-page";

/** Play random legal moves until the game reaches a terminal state (win / loss / draw). */
export async function playUntilGameEnd(play: PlayPage): Promise<void> {
  for (let round = 0; round < 48; round++) {
    const statusAttr = await play.status().getAttribute("data-status");
    const statusText = (await play.status().textContent()) ?? "";

    if (/You win|Computer wins|Draw/i.test(statusText)) {
      return;
    }

    if (statusAttr !== "your-turn" && statusAttr !== "computer-thinking") {
      return;
    }

    if (statusAttr === "computer-thinking") {
      await play.page.waitForTimeout(80);
      continue;
    }

    if (statusAttr === "your-turn") {
      let moved = false;
      for (let c = 0; c < 9; c++) {
        const txt = await play.cell(c).textContent();
        if (!txt?.trim()) {
          await play.cell(c).click();
          moved = true;
          break;
        }
      }
      if (!moved) {
        return;
      }

      try {
        await play.afterHumanMove();
      } catch {
        /* Game may end on the winning move before the computer responds. */
      }
    }
  }
}

/** Board is finished: no empty cells or status shows outcome (English UI). */
export async function expectGameFinished(play: PlayPage): Promise<void> {
  await expect
    .poll(async () => {
      const text = (await play.status().textContent()) ?? "";
      if (/You win|Computer wins|Draw/i.test(text)) {
        return true;
      }
      let empty = 0;
      for (let c = 0; c < 9; c++) {
        const t = await play.cell(c).textContent();
        if (!t?.trim()) {
          empty++;
        }
      }
      return empty === 0;
    })
    .toBe(true);
}

export async function boardSignature(play: PlayPage): Promise<string> {
  const parts: string[] = [];
  for (let c = 0; c < 9; c++) {
    parts.push((await play.cell(c).textContent())?.trim() ?? "");
  }
  return parts.join("|");
}
