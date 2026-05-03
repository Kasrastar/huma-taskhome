import { BasePage } from "./base-page";

export class HistoryPage extends BasePage {
  viewHistory = () => this.byTestId("view-history");
  historyTitle = () => this.byTestId("history-title");
  historyEmpty = () => this.byTestId("history-empty");
  historyTable = () => this.byTestId("history-table");
  btnClearHistory = () => this.byTestId("btn-clear-history");

  historyRow(index: number) {
    return this.byTestId(`history-row-${index}`);
  }

  historyDate(index: number) {
    return this.byTestId(`history-date-${index}`);
  }

  historyDifficulty(index: number) {
    return this.byTestId(`history-difficulty-${index}`);
  }

  historyResult(index: number) {
    return this.byTestId(`history-result-${index}`);
  }
}
