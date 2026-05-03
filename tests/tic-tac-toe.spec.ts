import { test, expect } from "@playwright/test";
import { INDEX_FILE_URL, TicTacToePages } from "../pom";
import { boardSignature, expectGameFinished, playUntilGameEnd } from "./helpers/play-until-game-end";

function uniqueName(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

test.describe("Tic-Tac-Toe (server/index.html)", () => {
  test.describe("Core (TC01–TC10)", () => {
    test("TC01 — Register New User", async ({ page }) => {
      const p = new TicTacToePages(page);
      const name = uniqueName("newuser");
      await p.goto();
      await p.auth.register(name);
      await expect(p.play.viewPlay()).toBeVisible();
      await expect(p.nav.helloUser()).toContainText(name);
      expect(await page.evaluate(() => localStorage.getItem("ttt:session"))).toBeTruthy();
    });

    test("TC02 — Register Existing User", async ({ page }) => {
      const p = new TicTacToePages(page);
      const name = uniqueName("dup");
      await p.goto();
      await p.auth.register(name);
      await p.nav.logout();
      await p.auth.nameInput().fill(name);
      await p.auth.btnRegister().click();
      await expect(p.auth.authError()).toBeVisible();
      await expect(p.auth.authError()).not.toBeEmpty();
      await expect(p.auth.authForm()).toBeVisible();
    });

    test("TC03 — Login Existing User", async ({ page }) => {
      const p = new TicTacToePages(page);
      const name = uniqueName("loginuser");
      await p.goto();
      await p.auth.register(name);
      await p.nav.logout();
      await p.auth.login(name);
      await expect(p.play.viewPlay()).toBeVisible();
      await expect(p.nav.helloUser()).toContainText(name);
    });

    test("TC04 — Start New Game", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("gamer"));
      await p.play.cell(0).click();
      await p.play.afterHumanMove();
      await expect(p.play.cell(0)).toHaveText("X");
      await p.play.btnNewGame().click();
      await p.play.expectEmptyBoard();
      await expect(p.play.status()).toHaveAttribute("data-status", "your-turn");
    });

    test("TC05 — Difficulty Change During Game", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("diff"));
      await p.play.cell(4).click();
      await p.play.afterHumanMove();
      p.acceptNextConfirm();
      await p.play.selectDifficulty().selectOption("medium");
      await p.play.expectEmptyBoard();
      await expect(p.play.status()).toHaveAttribute("data-status", "your-turn");
    });

    test("TC06 — Hint Button", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("hint"));
      await expect(p.play.btnHint()).toBeEnabled();
      await p.play.btnHint().click();
      await expect(p.play.hintedCell()).toHaveCount(1);
      const hintId = await p.play.hintedCell().getAttribute("data-testid");
      expect(hintId).toMatch(/^cell-[0-8]$/);
    });

    test("TC07 — Win / Loss / Draw Recording", async ({ page }) => {
      const finishedAt = 1_700_000_000_000;
      const history = [
        { finishedAt, difficulty: "easy", result: "win" as const },
        { finishedAt: finishedAt + 1, difficulty: "medium", result: "loss" as const },
        { finishedAt: finishedAt + 2, difficulty: "hard", result: "draw" as const },
      ];
      const user = {
        name: "histuser",
        createdAt: finishedAt - 99_999,
        difficulty: "easy",
        history,
      };

      await page.addInitScript((payload) => {
        localStorage.setItem("ttt:users", JSON.stringify({ histuser: payload.user }));
        localStorage.setItem("ttt:session", "histuser");
      }, { user });

      const p = new TicTacToePages(page);
      await p.goto();
      await p.nav.openHistory();
      await expect(p.history.historyTable()).toBeVisible();
      for (let i = 0; i < 3; i++) {
        await expect(p.history.historyRow(i)).toBeVisible();
        await expect(p.history.historyDate(i)).not.toBeEmpty();
        await expect(p.history.historyDifficulty(i)).not.toBeEmpty();
        await expect(p.history.historyResult(i)).not.toBeEmpty();
      }
      await expect(p.history.historyResult(0)).toHaveText(/win/i);
      await expect(p.history.historyResult(1)).toHaveText(/loss/i);
      await expect(p.history.historyResult(2)).toHaveText(/draw/i);
      await expect(p.history.historyDifficulty(0)).toHaveText(/easy/i);
      await expect(p.history.historyDifficulty(1)).toHaveText(/medium/i);
      await expect(p.history.historyDifficulty(2)).toHaveText(/hard/i);

      const stored = await page.evaluate(() => localStorage.getItem("ttt:users"));
      expect(stored).toBeTruthy();
      const parsed = JSON.parse(stored!) as Record<string, { history: typeof history }>;
      expect(parsed.histuser.history).toHaveLength(3);
      expect(parsed.histuser.history.map((h) => h.result)).toEqual(["win", "loss", "draw"]);
    });

    test("TC08 — Update Profile Name", async ({ page }) => {
      const p = new TicTacToePages(page);
      const oldName = uniqueName("old");
      const newName = uniqueName("new");
      await p.goto();
      await p.auth.register(oldName);
      await p.nav.openProfile();
      await p.profile.inputProfileName().fill(newName);
      await p.profile.btnSaveProfile().click();
      await expect(p.profile.profileMessage()).toBeVisible();
      await page.reload();
      await p.nav.openProfile();
      await expect(p.profile.inputProfileName()).toHaveValue(newName);
      const raw = await page.evaluate(() => localStorage.getItem("ttt:users"));
      expect(raw).toContain(newName);
      expect(raw).not.toContain(oldName);
    });

    test("TC09 — Delete Account", async ({ page }) => {
      const p = new TicTacToePages(page);
      const name = uniqueName("gone");
      await p.goto();
      await p.auth.register(name);
      await p.nav.openProfile();
      p.acceptNextConfirm();
      await p.profile.btnDeleteAccount().click();
      await expect(p.auth.authForm()).toBeVisible();
      const users = await page.evaluate(() => localStorage.getItem("ttt:users"));
      expect(users).toBe("{}");
      expect(await page.evaluate(() => localStorage.getItem("ttt:session"))).toBeNull();
    });

    test("TC10 — Theme + Language Persistence", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.header.themeToggle().click();
      await p.header.languageSelect().selectOption("fa");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.locator("html")).toHaveAttribute("lang", "fa");
      expect(await page.evaluate(() => localStorage.getItem("ttt:theme"))).toBe("dark");
      expect(await page.evaluate(() => localStorage.getItem("ttt:lang"))).toBe("fa");

      await page.goto(INDEX_FILE_URL);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.locator("html")).toHaveAttribute("lang", "fa");
      await expect(p.header.languageSelect()).toHaveValue("fa");
    });
  });

  test.describe("Session, layout, and settings", () => {
    test("Refresh keeps user session; Play is the default view after full reload", async ({ page }) => {
      const p = new TicTacToePages(page);
      const name = uniqueName("refresh");
      await p.goto();
      await p.auth.register(name);
      await p.nav.openProfile();
      await expect(p.profile.viewProfile()).toBeVisible();
      await page.reload();
      await expect(p.nav.helloUser()).toContainText(name);
      expect(await page.evaluate(() => localStorage.getItem("ttt:session"))).toBeTruthy();
      await expect(p.play.viewPlay()).toBeVisible();
      await expect(p.profile.viewProfile()).not.toBeVisible();
    });

    test("Theme persists after reload (dark and light)", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.header.themeToggle().click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await p.header.themeToggle().click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    });

    test("Language persists after reload (labels and RTL layout)", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.header.languageSelect().selectOption("fa");
      await expect(page.locator("html")).toHaveAttribute("lang", "fa");
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page).not.toHaveTitle(/Tic-Tac-Toe/i);
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", "fa");
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(p.header.languageSelect()).toHaveValue("fa");
      await expect(page).not.toHaveTitle(/Tic-Tac-Toe/i);
    });
  });

  test.describe("Difficulty change", () => {
    test("Changing difficulty before any move does not prompt and updates level without stale board", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("diffpre"));
      await p.play.expectEmptyBoard();
      await p.play.selectDifficulty().selectOption("hard");
      await p.play.expectEmptyBoard();
      await expect(p.play.selectDifficulty()).toHaveValue("hard");
      await expect(p.play.status()).toHaveAttribute("data-status", "your-turn");
    });

    test("Cancelling difficulty-change confirm leaves the game state unchanged", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("diffcancel"));
      await p.play.cell(2).click();
      await p.play.afterHumanMove();
      const before = await boardSignature(p.play);
      p.dismissNextConfirm();
      await p.play.selectDifficulty().selectOption("hard");
      expect(await boardSignature(p.play)).toBe(before);
      await expect(p.play.selectDifficulty()).toHaveValue("easy");
    });
  });

  test.describe("Board rules", () => {
    test("Cannot play on an occupied cell", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("occ"));
      await p.play.cell(0).click();
      await p.play.afterHumanMove();
      await expect(p.play.cell(0)).toBeDisabled();
      await expect(p.play.cell(0)).toHaveText("X");
      const sig = await boardSignature(p.play);
      await p.play.cell(0).click({ force: true }).catch(() => undefined);
      expect(await boardSignature(p.play)).toBe(sig);
    });

    test("Cannot play after game end until a new game starts", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("endgame"));
      await playUntilGameEnd(p.play);
      await expectGameFinished(p.play);
      await expect(p.play.btnHint()).toBeDisabled();
      const sig = await boardSignature(p.play);
      for (let c = 0; c < 9; c++) {
        await expect(p.play.cell(c)).toBeDisabled();
      }
      await p.play.cell(4).click({ force: true }).catch(() => undefined);
      expect(await boardSignature(p.play)).toBe(sig);
      await p.play.btnNewGame().click();
      await p.play.expectEmptyBoard();
      await expect(p.play.cell(4)).toBeEnabled();
    });
  });

  test.describe("Hint behaviour", () => {
    test("Hint does not break flow; playing the hinted move continues the game; hint disabled when game is over", async ({
      page,
    }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("hintflow"));
      await p.play.btnHint().click();
      const hintTestId = await p.play.hintedCell().getAttribute("data-testid");
      const idx = Number(hintTestId?.replace("cell-", ""));
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThanOrEqual(8);
      await p.play.cell(idx).click();
      await p.play.afterHumanMove();
      await expect(p.play.status()).toHaveAttribute("data-status", "your-turn");
      await playUntilGameEnd(p.play);
      await expectGameFinished(p.play);
      await expect(p.play.btnHint()).toBeDisabled();
      await p.play.btnHint().click({ force: true }).catch(() => undefined);
      await expect(p.play.btnHint()).toBeDisabled();
    });
  });

  test.describe("History", () => {
    test("Exactly one history row is added per completed game with matching difficulty and result", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("histone"));
      await playUntilGameEnd(p.play);
      await expectGameFinished(p.play);
      await p.nav.openHistory();
      await expect(page.getByTestId(/^history-row-/)).toHaveCount(1);
      await expect(p.history.historyResult(0)).toHaveText(/win|loss|draw/i);
      await expect(p.history.historyDifficulty(0)).toHaveText(/easy/i);
      const count = await page.evaluate(() => {
        const raw = localStorage.getItem("ttt:users");
        if (!raw) {
          return 0;
        }
        const users = JSON.parse(raw) as Record<string, { history: { result: string; difficulty: string }[] }>;
        const u = Object.values(users)[0];
        return u?.history?.length ?? 0;
      });
      expect(count).toBe(1);
    });

    test("Clear history: cancel keeps rows; confirm removes them", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.register(uniqueName("clearhist"));
      await playUntilGameEnd(p.play);
      await p.nav.openHistory();
      await expect(page.getByTestId(/^history-row-/)).toHaveCount(1);
      p.dismissNextConfirm();
      await p.history.btnClearHistory().click();
      await expect(page.getByTestId(/^history-row-/)).toHaveCount(1);
      p.acceptNextConfirm();
      await p.history.btnClearHistory().click();
      await expect(p.history.historyEmpty()).toBeVisible();
      const n = await page.evaluate(() => {
        const raw = localStorage.getItem("ttt:users");
        const users = JSON.parse(raw || "{}") as Record<string, { history: unknown[] }>;
        return Object.values(users)[0]?.history?.length ?? 0;
      });
      expect(n).toBe(0);
    });
  });

  test.describe("Profile and account", () => {
    test("Profile rename to an existing username is rejected", async ({ page }) => {
      const p = new TicTacToePages(page);
      const first = uniqueName("user_a");
      const second = uniqueName("user_b");
      await p.goto();
      await p.auth.register(first);
      await p.nav.logout();
      await p.auth.register(second);
      await p.nav.logout();
      await p.auth.login(first);
      await p.nav.openProfile();
      await p.profile.inputProfileName().fill(second);
      await p.profile.btnSaveProfile().click();
      await expect(p.profile.profileError()).toBeVisible();
      await expect(p.profile.profileError()).not.toBeEmpty();
    });

    test("Delete account removes login access and stored user data", async ({ page }) => {
      const p = new TicTacToePages(page);
      const name = uniqueName("deleted");
      await p.goto();
      await p.auth.register(name);
      await p.nav.openProfile();
      p.acceptNextConfirm();
      await p.profile.btnDeleteAccount().click();
      await expect(p.auth.authForm()).toBeVisible();
      await p.auth.switchToLogin();
      await p.auth.nameInput().fill(name);
      await p.auth.btnLogin().click();
      await expect(p.auth.authError()).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem("ttt:users"))).toBe("{}");
    });

    test("Logout ends the session; app requires login again after reload", async ({ page }) => {
      const p = new TicTacToePages(page);
      const name = uniqueName("logout");
      await p.goto();
      await p.auth.register(name);
      await p.nav.logout();
      await expect(p.nav.nav()).toBeHidden();
      await expect(p.auth.authForm()).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem("ttt:session"))).toBeNull();
      await page.reload();
      await expect(p.auth.authForm()).toBeVisible();
      await expect(p.nav.nav()).toBeHidden();
    });
  });

  test.describe("Auth validation", () => {
    test("Register with empty or too-short name shows an error", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.nameInput().fill("");
      await p.auth.btnRegister().click();
      await expect(p.auth.authError()).toBeVisible();
      await p.auth.nameInput().fill("a");
      await p.auth.btnRegister().click();
      await expect(p.auth.authError()).toBeVisible();
    });

    test("Login with empty or too-short name shows an error", async ({ page }) => {
      const p = new TicTacToePages(page);
      await p.goto();
      await p.auth.switchToLogin();
      await p.auth.nameInput().fill("");
      await p.auth.btnLogin().click();
      await expect(p.auth.authError()).toBeVisible();
      await p.auth.nameInput().fill("x");
      await p.auth.btnLogin().click();
      await expect(p.auth.authError()).toBeVisible();
    });
  });
});
