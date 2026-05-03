import { After, Before, setDefaultTimeout } from "@cucumber/cucumber";
import { chromium } from "playwright";
import { TicTacToePages } from "../../pom/tic-tac-toe-pages";
import type { CucumberWorld } from "./world";
import "./world";

setDefaultTimeout(120_000);

Before(async function (this: CucumberWorld) {
  this.browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
  });
  this.context = await this.browser.newContext();
  this.page = await this.context.newPage();
  this.pages = new TicTacToePages(this.page);
});

After(async function (this: CucumberWorld) {
  await this.context?.close();
  await this.browser?.close();
});
