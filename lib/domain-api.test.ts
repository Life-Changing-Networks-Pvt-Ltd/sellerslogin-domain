import test from "node:test";
import assert from "node:assert/strict";
import { contactActionErrorMessage, DomainApiError, sellersLoginErrorMessage } from "./domain-api.ts";

test("contact actions show friendly copy for validation and unexpected errors", () => {
  const fallback = "We could not request the contact update. Please try again.";
  const validationMessage = "Please check your contact details and try again.";
  assert.equal(contactActionErrorMessage(new DomainApiError("Unrecognized keys: contactType", 400, "DOMAIN_VALIDATION_ERROR"), fallback, validationMessage), validationMessage);
  assert.equal(contactActionErrorMessage(new DomainApiError("Unrecognized keys: contactType", 500), fallback), fallback);
  assert.equal(contactActionErrorMessage(new DomainApiError("internal details", 409, "DOMAIN_CONTACT_CHANGE_PENDING"), fallback),
    "A contact update is already awaiting approval. Approve, cancel or wait for it to expire.");
});

test("replaces technical service errors with simple vendor copy", () => {
  const fallback = "This request could not be completed. Please try again.";
  assert.equal(sellersLoginErrorMessage("HTTP 500 DomainNameAPI upstream exception", fallback), fallback);
  assert.equal(sellersLoginErrorMessage("MongoDB connection timed out", fallback), fallback);
});

test("uses clear action-specific messages for known errors", () => {
  assert.equal(
    sellersLoginErrorMessage("ignored", "fallback", "INSUFFICIENT_DOMAIN_CREDITS"),
    "You do not have enough credits for this action. Add credits and try again.",
  );
});

test("keeps short non-technical guidance", () => {
  assert.equal(
    sellersLoginErrorMessage("Enter at least two nameservers and try again.", "fallback"),
    "Enter at least two nameservers and try again.",
  );
});
