import { BasePage } from "./base-page";

export class ProfilePage extends BasePage {
  viewProfile = () => this.byTestId("view-profile");
  profileTitle = () => this.byTestId("profile-title");
  profileForm = () => this.byTestId("profile-form");
  inputProfileName = () => this.byTestId("input-profile-name");
  btnSaveProfile = () => this.byTestId("btn-save-profile");
  profileMessage = () => this.byTestId("profile-message");
  profileError = () => this.byTestId("profile-error");
  profileStats = () => this.byTestId("profile-stats");
  profileWins = () => this.byTestId("profile-wins");
  profileLosses = () => this.byTestId("profile-losses");
  profileDraws = () => this.byTestId("profile-draws");
  profileCreated = () => this.byTestId("profile-created");
  btnDeleteAccount = () => this.byTestId("btn-delete-account");
}
