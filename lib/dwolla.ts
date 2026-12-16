import 'server-only';

import { Client } from "dwolla-v2";

const getEnvironment = (): "production" | "sandbox" => {
  const environment = process.env.DWOLLA_ENV as string;

  switch (environment) {
    case "sandbox":
      return "sandbox";
    case "production":
      return "production";
    default:
      throw new Error(
        "Dwolla environment should either be set to `sandbox` or `production`"
      );
  }
};

const dwollaClient = new Client({
  environment: getEnvironment(),
  key: process.env.DWOLLA_KEY as string,
  secret: process.env.DWOLLA_SECRET as string,
});

// Create a Dwolla Funding Source using a Plaid Processor Token
export const createFundingSource = async (
  options: CreateFundingSourceOptions
) => {
  try {
    return await dwollaClient
      .post(`customers/${options.customerId}/funding-sources`, {
        name: options.fundingSourceName,
        plaidToken: options.plaidToken,
      })
      .then((res) => res.headers.get("location"));
  } catch (err) {
    // This customer already added this bank account (same routing and account number), e.g. on an earlier link.
    // Dwolla points to the existing funding source, so reuse it.
    const body = (err as { body?: { code?: string; _links?: { about?: { href?: string } } } })?.body;
    if (body?.code === "DuplicateResource" && body._links?.about?.href) return body._links.about.href;

    console.error("Creating a Funding Source Failed: ", err);
    throw err;
  }
};

export const createOnDemandAuthorization = async () => {
  try {
    const onDemandAuthorization = await dwollaClient.post(
      "on-demand-authorizations"
    );
    const authLink = onDemandAuthorization.body._links;
    return authLink;
  } catch (err) {
    console.error("Creating an On Demand Authorization Failed: ", err);
    throw err;
  }
};

type DwollaFieldError = {
  code: string;
  message: string;
  path: string;
  _links?: { about?: { href?: string } };
};

// dwolla-v2 rejects with an Error whose message is the raw response text and whose body is the parsed JSON.
const dwollaFieldErrors = (err: unknown): DwollaFieldError[] => {
  const body = (err as { body?: { _embedded?: { errors?: DwollaFieldError[] } } })?.body;
  return Array.isArray(body?._embedded?.errors) ? body._embedded.errors : [];
};

// Dwolla paths ("/postalCode") are the sign-up form's field names.
const SIGN_UP_FIELDS: SignUpField[] = [
  "firstName", "lastName", "address1", "city", "state", "postalCode", "dateOfBirth", "ssn", "email",
];

// Turns a Dwolla validation error into a message people can act on, tied to a form field when possible.
export const dwollaErrorToField = (err: unknown): { error: string; field?: SignUpField } | undefined => {
  const first = dwollaFieldErrors(err)[0];
  if (!first) return undefined;

  const field = SIGN_UP_FIELDS.find((name) => first.path === `/${name}`);
  return { error: first.message, field };
};

export const createDwollaCustomer = async (
  newCustomer: NewDwollaCustomerParams
) => {
  try {
    return await dwollaClient
      .post("customers", newCustomer)
      .then((res) => res.headers.get("location"));
  } catch (err) {
    // A customer left over from an earlier sign-up attempt that failed after this step.
    // Supabase has already confirmed no Tidewell account uses this email, so reuse it instead of blocking the email forever.
    const existing = dwollaFieldErrors(err).find(
      (e) => e.code === "Duplicate" && e.path === "/email"
    )?._links?.about?.href;
    if (existing) return existing;

    console.error("Creating a Dwolla Customer Failed: ", err);
    throw err;
  }
};

// Verified customers may change their address but not their name or date of birth.
export const updateDwollaCustomerAddress = async (
  customerUrl: string,
  address: { address1: string; city: string; state: string; postalCode: string }
) => {
  await dwollaClient.post(customerUrl, address);
};

export const createTransfer = async ({
  sourceFundingSourceUrl,
  destinationFundingSourceUrl,
  amount,
}: TransferParams) => {
  try {
    const requestBody = {
      _links: {
        source: {
          href: sourceFundingSourceUrl,
        },
        destination: {
          href: destinationFundingSourceUrl,
        },
      },
      amount: {
        currency: "USD",
        value: amount,
      },
    };
    return await dwollaClient
      .post("transfers", requestBody)
      .then((res) => res.headers.get("location"));
  } catch (err) {
    console.error("Transfer fund failed: ", err);
    throw err;
  }
};

// pending, processed, failed or cancelled.
export const getTransferStatus = async (transferUrl: string): Promise<string | undefined> => {
  const res = await dwollaClient.get(transferUrl);
  return res.body?.status;
};

// Dwolla never deletes a funding source; it marks it removed so no new transfers can use it.
export const removeFundingSource = async (fundingSourceUrl: string) => {
  await dwollaClient.post(fundingSourceUrl, { removed: true });
};

export const addFundingSource = async ({
  dwollaCustomerId,
  processorToken,
  bankName,
}: AddFundingSourceParams) => {
  try {
    // create dwolla auth link
    const dwollaAuthLinks = await createOnDemandAuthorization();

    // add funding source to the dwolla customer & get the funding source url
    const fundingSourceOptions = {
      customerId: dwollaCustomerId,
      fundingSourceName: bankName,
      plaidToken: processorToken,
      _links: dwollaAuthLinks,
    };
    return await createFundingSource(fundingSourceOptions);
  } catch (err) {
    console.error("Transfer fund failed: ", err);
    throw err;
  }
};