import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { INDEX_FILE_URL } from "./urls";

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  byTestId(testId: string | RegExp): Locator {
    return this.page.getByTestId(testId);
  }

  async gotoApp(): Promise<void> {
    await this.page.goto(INDEX_FILE_URL);
  }

  acceptNextConfirm(): void {
    this.page.once("dialog", (d) => {
      expect(d.type()).toBe("confirm");
      d.accept();
    });
  }

  dismissNextConfirm(): void {
    this.page.once("dialog", (d) => {
      expect(d.type()).toBe("confirm");
      d.dismiss();
    });
  }
}
