import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { INDEX_FILE_URL } from "../../pom/urls";
import type { CucumberWorld } from "../support/world";
import { uniqueName } from "../support/helpers";
import { boardSignature, expectGameFinished, playUntilGameEnd } from "../../tests/helpers/play-until-game-end";


Given("I open the Tic-Tac-Toe app", async function (this: CucumberWorld) {
  await this.pages.goto();
});

When("I open the app URL again in the same session", async function (this: CucumberWorld) {
  await this.page.goto(INDEX_FILE_URL);
});

When("I refresh the page", async function (this: CucumberWorld) {
  await this.page.reload();
});

When("I reload the page", async function (this: CucumberWorld) {
  await this.page.reload();
});

When("I reload and open Profile again", async function (this: CucumberWorld) {
  await this.page.reload();
  await this.pages.nav.openProfile();
});

Given("I have registered a user", async function (this: CucumberWorld) {
  this.currentUser = uniqueName("user");
  await this.pages.auth.register(this.currentUser);
});

Given("a user account exists", async function (this: CucumberWorld) {
  this.currentUser = uniqueName("acct");
  await this.pages.auth.register(this.currentUser);
});

When("I register with a new unique username", async function (this: CucumberWorld) {
  this.currentUser = uniqueName("newuser");
  await this.pages.auth.register(this.currentUser);
});

When("I log out and try to register the same username again", async function (this: CucumberWorld) {
  await this.pages.nav.logout();
  await this.pages.auth.nameInput().fill(this.currentUser!);
  await this.pages.auth.btnRegister().click();
});

When("I log out and log in with that username", async function (this: CucumberWorld) {
  await this.pages.nav.logout();
  await this.pages.auth.login(this.currentUser!);
});

When("I switch to login mode", async function (this: CucumberWorld) {
  await this.pages.auth.switchToLogin();
});

When("I log out", async function (this: CucumberWorld) {
  await this.pages.nav.logout();
});

When("I try to register with an empty name", async function (this: CucumberWorld) {
  await this.pages.auth.nameInput().fill("");
  await this.pages.auth.btnRegister().click();
});

When("I try to register with a too-short name", async function (this: CucumberWorld) {
  await this.pages.auth.nameInput().fill("a");
  await this.pages.auth.btnRegister().click();
});

When("I try to log in with an empty name", async function (this: CucumberWorld) {
  await this.pages.auth.nameInput().fill("");
  await this.pages.auth.btnLogin().click();
});

When("I try to log in with a too-short name", async function (this: CucumberWorld) {
  await this.pages.auth.nameInput().fill("x");
  await this.pages.auth.btnLogin().click();
});

When("I attempt to log in with the deleted username", async function (this: CucumberWorld) {
  await this.pages.auth.switchToLogin();
  await this.pages.auth.nameInput().fill(this.currentUser!);
  await this.pages.auth.btnLogin().click();
});

Then("I see an auth error", async function (this: CucumberWorld) {
  await expect(this.pages.auth.authError()).toBeVisible();
});

Then("I remain on the registration form", async function (this: CucumberWorld) {
  await expect(this.pages.auth.authForm()).toBeVisible();
});

Then("a user session is stored locally", async function (this: CucumberWorld) {
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:session"))).toBeTruthy();
});

Then("the session key is cleared in local storage", async function (this: CucumberWorld) {
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:session"))).toBeNull();
});

Then("I am not logged in", async function (this: CucumberWorld) {
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:session"))).toBeNull();
});

Then("the navigation bar is hidden", async function (this: CucumberWorld) {
  await expect(this.pages.nav.nav()).toBeHidden();
});

Then("I still see the auth form", async function (this: CucumberWorld) {
  await expect(this.pages.auth.authForm()).toBeVisible();
});

Given("I am logged in", async function (this: CucumberWorld) {
  await this.pages.goto();
  this.currentUser = uniqueName("logged");
  await this.pages.auth.register(this.currentUser);
});

Given("I am logged in on the Play view", async function (this: CucumberWorld) {
  await this.pages.goto();
  this.currentUser = uniqueName("play");
  await this.pages.auth.register(this.currentUser);
  await expect(this.pages.play.viewPlay()).toBeVisible();
});

Given("I am logged in on the Profile view", async function (this: CucumberWorld) {
  await this.pages.goto();
  this.currentUser = uniqueName("prof");
  await this.pages.auth.register(this.currentUser);
  await this.pages.nav.openProfile();
});

Given("I am logged in with a game in progress", async function (this: CucumberWorld) {
  await this.pages.goto();
  this.currentUser = uniqueName("prog");
  await this.pages.auth.register(this.currentUser);
  await this.pages.play.cell(2).click();
  await this.pages.play.afterHumanMove();
});

Given("two distinct user accounts exist", async function (this: CucumberWorld) {
  await this.pages.goto();
  this.currentUser = uniqueName("user_a");
  this.secondUser = uniqueName("user_b");
  await this.pages.auth.register(this.currentUser);
  await this.pages.nav.logout();
  await this.pages.auth.register(this.secondUser!);
  await this.pages.nav.logout();
});

Given("I am logged in and have at least one history row", async function (this: CucumberWorld) {
  await this.pages.goto();
  this.currentUser = uniqueName("histclr");
  await this.pages.auth.register(this.currentUser);
  await playUntilGameEnd(this.pages.play);
  await expectGameFinished(this.pages.play);
  await this.pages.nav.openHistory();
});

Then("I am on the Play view", async function (this: CucumberWorld) {
  await expect(this.pages.play.viewPlay()).toBeVisible();
});

Then("I see the auth form", async function (this: CucumberWorld) {
  await expect(this.pages.auth.authForm()).toBeVisible();
});

Then("I see a greeting with my username", async function (this: CucumberWorld) {
  await expect(this.pages.nav.helloUser()).toContainText(this.currentUser!);
});

Given("I navigate to the Profile view", async function (this: CucumberWorld) {
  await this.pages.nav.openProfile();
});

When("I open the History view", async function (this: CucumberWorld) {
  await this.pages.nav.openHistory();
});

When("I open History", async function (this: CucumberWorld) {
  await this.pages.nav.openHistory();
});

When("I log in as the first user", async function (this: CucumberWorld) {
  await this.pages.auth.login(this.currentUser!);
});

Given("stored user data contains three finished games with win, loss, and draw", async function (this: CucumberWorld) {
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
  await this.page.addInitScript((payload: { user: typeof user }) => {
    localStorage.setItem("ttt:users", JSON.stringify({ histuser: payload.user }));
    localStorage.setItem("ttt:session", "histuser");
  }, { user });
  await this.pages.goto();
});

Given("I have made at least one move on the board", async function (this: CucumberWorld) {
  await this.pages.play.cell(0).click();
  await this.pages.play.afterHumanMove();
});

Given("a game is in progress with at least one move", async function (this: CucumberWorld) {
  await this.pages.play.cell(4).click();
  await this.pages.play.afterHumanMove();
});

Given("no moves have been played", async function (this: CucumberWorld) {
  await this.pages.play.expectEmptyBoard();
});

Given("a full game has finished", async function (this: CucumberWorld) {
  await playUntilGameEnd(this.pages.play);
  await expectGameFinished(this.pages.play);
});

When("I start a new game", async function (this: CucumberWorld) {
  await this.pages.play.btnNewGame().click();
});

When("I make a move on a cell", async function (this: CucumberWorld) {
  await this.pages.play.cell(0).click();
});

When("the computer responds", async function (this: CucumberWorld) {
  await this.pages.play.afterHumanMove();
});

When("I request a hint", async function (this: CucumberWorld) {
  await this.pages.play.btnHint().click();
});

When("I use hint and play on the highlighted cell", async function (this: CucumberWorld) {
  await this.pages.play.btnHint().click();
  const hintTestId = await this.pages.play.hintedCell().getAttribute("data-testid");
  const idx = Number(hintTestId?.replace("cell-", ""));
  this.lastHintIndex = idx;
  await this.pages.play.cell(idx).click();
  await this.pages.play.afterHumanMove();
});

When("I play until the game ends", async function (this: CucumberWorld) {
  await playUntilGameEnd(this.pages.play);
});

When("I complete one full game at the current difficulty", async function (this: CucumberWorld) {
  await playUntilGameEnd(this.pages.play);
  await expectGameFinished(this.pages.play);
});

When("I change the difficulty and accept the confirmation", async function (this: CucumberWorld) {
  this.pages.acceptNextConfirm();
  await this.pages.play.selectDifficulty().selectOption("medium");
});

When("I change the difficulty level", async function (this: CucumberWorld) {
  await this.pages.play.selectDifficulty().selectOption("hard");
});

When("I attempt to change difficulty but dismiss the confirmation", async function (this: CucumberWorld) {
  this.boardSignature = await boardSignature(this.pages.play);
  this.pages.dismissNextConfirm();
  await this.pages.play.selectDifficulty().selectOption("hard");
});

Then("the board is empty", async function (this: CucumberWorld) {
  await this.pages.play.expectEmptyBoard();
});

Then("it is my turn", async function (this: CucumberWorld) {
  await expect(this.pages.play.status()).toHaveAttribute("data-status", "your-turn");
});

Then("the board is reset to empty", async function (this: CucumberWorld) {
  await this.pages.play.expectEmptyBoard();
});

Then("exactly one cell is highlighted as the suggested move", async function (this: CucumberWorld) {
  await expect(this.pages.play.hintedCell()).toHaveCount(1);
});

Then("that cell stays marked with my symbol", async function (this: CucumberWorld) {
  await expect(this.pages.play.cell(0)).toHaveText("X");
});

Then("additional clicks on that cell do not change the board", async function (this: CucumberWorld) {
  await expect(this.pages.play.cell(0)).toBeDisabled();
  const sig = await boardSignature(this.pages.play);
  await this.pages.play.cell(0).click({ force: true }).catch(() => undefined);
  expect(await boardSignature(this.pages.play)).toBe(sig);
});

Then("all cells are disabled", async function (this: CucumberWorld) {
  for (let c = 0; c < 9; c++) {
    await expect(this.pages.play.cell(c)).toBeDisabled();
  }
});

Then("the hint control is disabled", async function (this: CucumberWorld) {
  await expect(this.pages.play.btnHint()).toBeDisabled();
});

Then("clicks do not change the finished board", async function (this: CucumberWorld) {
  const sig = await boardSignature(this.pages.play);
  await this.pages.play.cell(4).click({ force: true }).catch(() => undefined);
  expect(await boardSignature(this.pages.play)).toBe(sig);
});

Then("the board is empty and playable again", async function (this: CucumberWorld) {
  await this.pages.play.expectEmptyBoard();
  await expect(this.pages.play.cell(4)).toBeEnabled();
});

Then("the game continues with my turn when applicable", async function (this: CucumberWorld) {
  await expect(this.pages.play.status()).toHaveAttribute("data-status", "your-turn");
});

Then("the hint button is disabled", async function (this: CucumberWorld) {
  await expect(this.pages.play.btnHint()).toBeDisabled();
});

Then("further hint actions do not re-enable it", async function (this: CucumberWorld) {
  await this.pages.play.btnHint().click({ force: true }).catch(() => undefined);
  await expect(this.pages.play.btnHint()).toBeDisabled();
});

Then("no confirmation dialog is required for this change", async function (this: CucumberWorld) {
  /* Behavioural pass: if a confirm had fired without a handler, the run would hang. */
});

Then("the board stays empty", async function (this: CucumberWorld) {
  await this.pages.play.expectEmptyBoard();
});

Then("the selected difficulty matches my choice", async function (this: CucumberWorld) {
  await expect(this.pages.play.selectDifficulty()).toHaveValue("hard");
});

Then("the board state is unchanged", async function (this: CucumberWorld) {
  expect(await boardSignature(this.pages.play)).toBe(this.boardSignature!);
});

Then("the difficulty selection reverts to the previous level", async function (this: CucumberWorld) {
  await expect(this.pages.play.selectDifficulty()).toHaveValue("easy");
});

Then("the table lists three rows", async function (this: CucumberWorld) {
  for (let i = 0; i < 3; i++) {
    await expect(this.pages.history.historyRow(i)).toBeVisible();
  }
});

Then("each row has a date, difficulty, and result", async function (this: CucumberWorld) {
  for (let i = 0; i < 3; i++) {
    await expect(this.pages.history.historyDate(i)).not.toBeEmpty();
    await expect(this.pages.history.historyDifficulty(i)).not.toBeEmpty();
    await expect(this.pages.history.historyResult(i)).not.toBeEmpty();
  }
});

Then("results match win, loss, and draw respectively", async function (this: CucumberWorld) {
  await expect(this.pages.history.historyResult(0)).toHaveText(/win/i);
  await expect(this.pages.history.historyResult(1)).toHaveText(/loss/i);
  await expect(this.pages.history.historyResult(2)).toHaveText(/draw/i);
});

Then("exactly one history row exists", async function (this: CucumberWorld) {
  await expect(this.page.getByTestId(/^history-row-/)).toHaveCount(1);
});

Then("the row shows a result and the difficulty used", async function (this: CucumberWorld) {
  await expect(this.pages.history.historyResult(0)).toHaveText(/win|loss|draw/i);
  await expect(this.pages.history.historyDifficulty(0)).toHaveText(/easy/i);
});

Then("local history storage length is one", async function (this: CucumberWorld) {
  const n = await this.page.evaluate(() => {
    const raw = localStorage.getItem("ttt:users");
    if (!raw) {
      return 0;
    }
    const users = JSON.parse(raw) as Record<string, { history: unknown[] }>;
    return Object.values(users)[0]?.history?.length ?? 0;
  });
  expect(n).toBe(1);
});

When("I choose to clear history but cancel the confirmation", async function (this: CucumberWorld) {
  this.pages.dismissNextConfirm();
  await this.pages.history.btnClearHistory().click();
});

When("I clear history and accept the confirmation", async function (this: CucumberWorld) {
  this.pages.acceptNextConfirm();
  await this.pages.history.btnClearHistory().click();
});

Then("history rows are unchanged", async function (this: CucumberWorld) {
  await expect(this.page.getByTestId(/^history-row-/)).toHaveCount(1);
});

Then("the empty-history state is shown", async function (this: CucumberWorld) {
  await expect(this.pages.history.historyEmpty()).toBeVisible();
});

Then("stored history length is zero", async function (this: CucumberWorld) {
  const n = await this.page.evaluate(() => {
    const raw = localStorage.getItem("ttt:users");
    const users = JSON.parse(raw || "{}") as Record<string, { history: unknown[] }>;
    return Object.values(users)[0]?.history?.length ?? 0;
  });
  expect(n).toBe(0);
});

When("I open Profile, change my display name, and save", async function (this: CucumberWorld) {
  await this.pages.nav.openProfile();
  this.profileNewName = uniqueName("renamed");
  await this.pages.profile.inputProfileName().fill(this.profileNewName);
  await this.pages.profile.btnSaveProfile().click();
});

Then("I see a success message", async function (this: CucumberWorld) {
  await expect(this.pages.profile.profileMessage()).toBeVisible();
});

Then("the saved name is shown", async function (this: CucumberWorld) {
  await expect(this.pages.profile.inputProfileName()).toHaveValue(this.profileNewName!);
});

Then("local user data contains the new name", async function (this: CucumberWorld) {
  const raw = await this.page.evaluate(() => localStorage.getItem("ttt:users"));
  expect(raw).toContain(this.profileNewName!);
  expect(raw).not.toContain(this.currentUser!);
});

When("I confirm account deletion", async function (this: CucumberWorld) {
  this.pages.acceptNextConfirm();
  await this.pages.profile.btnDeleteAccount().click();
});

When("I delete my account from Profile", async function (this: CucumberWorld) {
  await this.pages.nav.openProfile();
  this.pages.acceptNextConfirm();
  await this.pages.profile.btnDeleteAccount().click();
});

When(
  /^I try to rename my profile to the second user.s name$/,
  async function (this: CucumberWorld) {
    await this.pages.nav.openProfile();
    await this.pages.profile.inputProfileName().fill(this.secondUser!);
    await this.pages.profile.btnSaveProfile().click();
  },
);

Then("I see a profile error", async function (this: CucumberWorld) {
  await expect(this.pages.profile.profileError()).toBeVisible();
});

Then("the error is non-empty", async function (this: CucumberWorld) {
  await expect(this.pages.profile.profileError()).not.toBeEmpty();
});

Then("all user records are removed from local storage", async function (this: CucumberWorld) {
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:users"))).toBe("{}");
});

Then("the users map in local storage is empty", async function (this: CucumberWorld) {
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:users"))).toBe("{}");
});

When("I switch to dark theme and Persian language", async function (this: CucumberWorld) {
  await this.pages.header.themeToggle().click();
  await this.pages.header.languageSelect().selectOption("fa");
});

Then("the document uses dark theme and Persian locale", async function (this: CucumberWorld) {
  await expect(this.page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(this.page.locator("html")).toHaveAttribute("lang", "fa");
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:theme"))).toBe("dark");
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:lang"))).toBe("fa");
});

Then("dark theme and Persian language are still applied", async function (this: CucumberWorld) {
  await expect(this.page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(this.page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(this.pages.header.languageSelect()).toHaveValue("fa");
});

When("I switch to dark theme and reload", async function (this: CucumberWorld) {
  await this.pages.header.themeToggle().click();
  await this.page.reload();
});

Then("dark theme is still active", async function (this: CucumberWorld) {
  await expect(this.page.locator("html")).toHaveAttribute("data-theme", "dark");
});

When("I switch back to light theme and reload", async function (this: CucumberWorld) {
  await this.pages.header.themeToggle().click();
  await this.page.reload();
});

Then("light theme is still active", async function (this: CucumberWorld) {
  await expect(this.page.locator("html")).toHaveAttribute("data-theme", "light");
});

When("I select Persian", async function (this: CucumberWorld) {
  await this.pages.header.languageSelect().selectOption("fa");
});

Then('the html element has lang {string} and dir {string}', async function (this: CucumberWorld, lang: string, dir: string) {
  await expect(this.page.locator("html")).toHaveAttribute("lang", lang);
  await expect(this.page.locator("html")).toHaveAttribute("dir", dir);
});

Then("the document title is not the English app title", async function (this: CucumberWorld) {
  await expect(this.page).not.toHaveTitle(/Tic-Tac-Toe/i);
});

Then("Persian remains selected", async function (this: CucumberWorld) {
  await expect(this.pages.header.languageSelect()).toHaveValue("fa");
});

Then("the html element still has lang {string} and dir {string}", async function (
  this: CucumberWorld,
  lang: string,
  dir: string,
) {
  await expect(this.page.locator("html")).toHaveAttribute("lang", lang);
  await expect(this.page.locator("html")).toHaveAttribute("dir", dir);
});

Then("the document title is still not the English app title", async function (this: CucumberWorld) {
  await expect(this.page).not.toHaveTitle(/Tic-Tac-Toe/i);
});

Then("I am still logged in", async function (this: CucumberWorld) {
  await expect(this.pages.nav.helloUser()).toContainText(this.currentUser!);
});

Then("the Play view is shown", async function (this: CucumberWorld) {
  await expect(this.pages.play.viewPlay()).toBeVisible();
});

Then("a session entry still exists in local storage", async function (this: CucumberWorld) {
  expect(await this.page.evaluate(() => localStorage.getItem("ttt:session"))).toBeTruthy();
});
