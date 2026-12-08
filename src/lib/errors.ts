import * as Data from "effect/Data";

export class BrowserOperationError extends Data.TaggedError("BrowserOperationError")<{
  readonly operation: string;
  readonly cause: unknown;
}> {
  override get message() {
    return `${this.operation} failed`;
  }
}

export class SearchError extends Data.TaggedError("SearchError")<{ readonly cause: unknown }> {}
