import { expect } from "@playwright/test";
import { BasePage } from "./base-page";

export class NavPage extends BasePage {
  nav = () => this.byTestId("nav");
  navPlay = () => this.byTestId("nav-play");
  navProfile = () => this.byTestId("nav-profile");
  navHistory = () => this.byTestId("nav-history");
  btnLogout = () => this.byTestId("btn-logout");
  helloUser = () => this.byTestId("hello-user");

  async openPlay(): Promise<void> {
    await this.navPlay().click();
    await expect(this.byTestId("view-play")).toBeVisible();
  }

  async openProfile(): Promise<void> {
    await this.navProfile().click();
    await expect(this.byTestId("view-profile")).toBeVisible();
  }

  async openHistory(): Promise<void> {
    await this.navHistory().click();
    await expect(this.byTestId("view-history")).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.btnLogout().click();
    await expect(this.byTestId("auth-form")).toBeVisible();
  }
}
