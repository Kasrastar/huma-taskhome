import { expect } from "@playwright/test";
import { BasePage } from "./base-page";

export class AuthPage extends BasePage {
  authForm = () => this.byTestId("auth-form");
  authTitle = () => this.byTestId("auth-title");
  authSubtitle = () => this.byTestId("auth-subtitle");
  nameInput = () => this.byTestId("input-name");
  authError = () => this.byTestId("auth-error");
  btnRegister = () => this.byTestId("btn-register");
  btnLogin = () => this.byTestId("btn-login");
  btnSwitchAuthMode = () => this.byTestId("btn-switch-mode");

  async register(name: string): Promise<void> {
    await this.nameInput().fill(name);
    await this.btnRegister().click();
    await expect(this.byTestId("nav-play")).toBeVisible();
  }

  async switchToLogin(): Promise<void> {
    await this.btnSwitchAuthMode().click();
    await expect(this.btnLogin()).toBeVisible();
  }

  async login(name: string): Promise<void> {
    await this.switchToLogin();
    await this.nameInput().fill(name);
    await this.btnLogin().click();
    await expect(this.byTestId("nav-play")).toBeVisible();
  }
}
