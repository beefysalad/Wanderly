import { expect, it } from "vitest";
import { googleErrorMessage } from "./googleError";

it("explains what to do, and says nothing when they just changed their mind", () => {
  expect(googleErrorMessage(null)).toBeNull();
  expect(googleErrorMessage("access_denied")).toBeNull();
  expect(googleErrorMessage("account_not_linked")).toContain("choose Forgot once");
  expect(googleErrorMessage("something_new")).toContain("Please try again");
});
