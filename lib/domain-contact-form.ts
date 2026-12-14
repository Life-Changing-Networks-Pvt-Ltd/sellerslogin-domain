export type ContactForm = {
  firstName: string;
  lastName: string;
  companyName: string;
  eMail: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phoneCountryCode: string;
  phone: string;
};

export function contactFormValues(contact: Partial<ContactForm> = {}): ContactForm {
  return {
    firstName: contact.firstName ?? "",
    lastName: contact.lastName ?? "",
    companyName: contact.companyName ?? "",
    eMail: contact.eMail ?? "",
    address: contact.address ?? "",
    city: contact.city ?? "",
    state: contact.state ?? "",
    postalCode: contact.postalCode ?? "",
    country: contact.country ?? "IN",
    phoneCountryCode: contact.phoneCountryCode ?? "91",
    phone: contact.phone ?? "",
  };
}
