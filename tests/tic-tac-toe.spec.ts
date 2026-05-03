import { test, expect } from "@playwright/test";
import { INDEX_FILE_URL, TicTacToePages } from "../pom";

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
});
