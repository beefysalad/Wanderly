import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { apiErrorMessage } from "./apiErrorMessage";

const failed = (data: unknown) =>
  new AxiosError("Request failed with status code 400", "ERR_BAD_REQUEST", undefined, undefined, {
    status: 400,
    data,
  } as AxiosResponse);

describe("apiErrorMessage", () => {
  it("uses the message the API sent", () => {
    expect(apiErrorMessage(failed({ error: "Group not found" }), "Try again")).toBe("Group not found");
  });

  it("falls back instead of showing axios's own text or an unusable body", () => {
    for (const data of [undefined, "", "<html>", {}, { error: "" }, { error: { nested: true } }]) {
      expect(apiErrorMessage(failed(data), "Try again")).toBe("Try again");
    }
  });

  it("falls back for errors that didn't come from the API", () => {
    expect(apiErrorMessage(new AxiosError("Network Error"), "Try again")).toBe("Try again");
    expect(apiErrorMessage(new Error("boom"), "Try again")).toBe("Try again");
    expect(apiErrorMessage(null, "Try again")).toBe("Try again");
  });
});
