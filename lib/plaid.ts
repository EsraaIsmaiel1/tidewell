import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';

const plaidEnv = process.env.PLAID_ENV || 'sandbox';
if (!(plaidEnv in PlaidEnvironments)) {
  throw new Error(`PLAID_ENV must be one of: ${Object.keys(PlaidEnvironments).join(', ')}`);
}

const configuration = new Configuration({
  basePath: PlaidEnvironments[plaidEnv],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

export const plaidClient = new PlaidApi(configuration);
