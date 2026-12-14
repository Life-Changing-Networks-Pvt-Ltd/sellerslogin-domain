import test from "node:test";
import assert from "node:assert/strict";
import { contactFormValues } from "./domain-contact-form.ts";

test("contact edits send only editable fields from a registrar contact", () => {
  const editable = {
    firstName: "Test", lastName: "Vendor", companyName: "", eMail: "vendor@example.com",
    address: "Example Street", city: "Noida", state: "Uttar Pradesh", postalCode: "201318",
    country: "IN", phoneCountryCode: "91", phone: "9999999999",
  };
  const registrarContact = {
    ...editable, contactType: 0, handle: "example-handle", faxCountryCode: "91", fax: "", discloseFlag: false,
  };
  const draft = contactFormValues(registrarContact);
  assert.deepEqual(draft, editable);
  assert.deepEqual(contactFormValues({ ...registrarContact, ...draft, phone: "8888888888" }), {
    ...editable, phone: "8888888888",
  });
});
