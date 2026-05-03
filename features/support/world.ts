import { World, type IWorldOptions, setWorldConstructor } from "@cucumber/cucumber";
import type { Browser, BrowserContext, Page } from "playwright";
import { TicTacToePages } from "../../pom/tic-tac-toe-pages";

export class CucumberWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  pages!: TicTacToePages;

  /** Primary username for the scenario (registered / logged-in user). */
  currentUser?: string;
  /** Secondary account (e.g. duplicate-name target). */
  secondUser?: string;
  /** Profile rename target (TC08). */
  profileNewName?: string;
  /** Board signature snapshot (difficulty cancel, game end). */
  boardSignature?: string;
  /** Hint cell index after TC06-style hint. */
  lastHintIndex?: number;

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CucumberWorld);
