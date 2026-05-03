import type { Page } from "@playwright/test";
import { AppShellPage } from "./app-shell-page";
import { AuthPage } from "./auth-page";
import { HeaderPage } from "./header-page";
import { HistoryPage } from "./history-page";
import { NavPage } from "./nav-page";
import { PlayPage } from "./play-page";
import { ProfilePage } from "./profile-page";

export class TicTacToePages {
  readonly shell: AppShellPage;
  readonly header: HeaderPage;
  readonly auth: AuthPage;
  readonly nav: NavPage;
  readonly play: PlayPage;
  readonly profile: ProfilePage;
  readonly history: HistoryPage;

  constructor(readonly page: Page) {
    this.shell = new AppShellPage(page);
    this.header = new HeaderPage(page);
    this.auth = new AuthPage(page);
    this.nav = new NavPage(page);
    this.play = new PlayPage(page);
    this.profile = new ProfilePage(page);
    this.history = new HistoryPage(page);
  }

  async goto(): Promise<void> {
    await this.shell.gotoApp();
  }

  acceptNextConfirm(): void {
    this.shell.acceptNextConfirm();
  }

  dismissNextConfirm(): void {
    this.shell.dismissNextConfirm();
  }
}
