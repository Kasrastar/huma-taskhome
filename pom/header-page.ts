import { BasePage } from "./base-page";

export class HeaderPage extends BasePage {
  themeToggle = () => this.byTestId("btn-theme");
  languageSelect = () => this.byTestId("select-language");
  labelLanguage = () => this.byTestId("label-language");
}
