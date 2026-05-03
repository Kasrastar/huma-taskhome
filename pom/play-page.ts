import { expect } from "@playwright/test";
import { BasePage } from "./base-page";

export class PlayPage extends BasePage {
  viewPlay = () => this.byTestId("view-play");
  board = () => this.byTestId("board");
  status = () => this.byTestId("status");
  toolbar = () => this.byTestId("toolbar");
  selectDifficulty = () => this.byTestId("select-difficulty");
  labelDifficulty = () => this.byTestId("label-difficulty");
  btnNewGame = () => this.byTestId("btn-new");
  btnReset = () => this.byTestId("btn-reset");
  btnHint = () => this.byTestId("btn-hint");

  cell(index: number) {
    return this.byTestId(`cell-${index}`);
  }

  hintedCell() {
    return this.page.locator('[data-testid^="cell-"].is-hint');
  }

  async afterHumanMove(): Promise<void> {
    await expect(this.status()).toHaveAttribute("data-status", "computer-thinking", { timeout: 3000 });
    await expect(this.status()).not.toHaveAttribute("data-status", "computer-thinking", { timeout: 8000 });
  }

  async expectEmptyBoard(): Promise<void> {
    for (let i = 0; i < 9; i++) {
      await expect(this.cell(i)).toHaveText("");
    }
  }
}
