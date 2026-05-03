import { BasePage } from "./base-page";

export class AppShellPage extends BasePage {
  app = () => this.byTestId("app");
  appHeader = () => this.byTestId("app-header");
  root = () => this.byTestId("root");
  title = () => this.byTestId("title");
  subtitle = () => this.byTestId("subtitle");
}
