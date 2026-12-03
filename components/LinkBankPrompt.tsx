import PlaidLink from './PlaidLink';

const LinkBankPrompt = ({ text }: { text: string }) => (
  <section className="flex flex-col items-start gap-4 rounded-xl border border-gray-200 bg-tide-25 p-6">
    <h2 className="header-2">Link your first bank</h2>
    <p className="text-16 text-gray-600">{text}</p>
    <PlaidLink variant="primary" />
  </section>
);

export default LinkBankPrompt;
