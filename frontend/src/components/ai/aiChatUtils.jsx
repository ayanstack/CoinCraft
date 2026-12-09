import React from 'react';

export const AI_PROBLEM_PROMPTS = [
  { label: 'Diagnose My Account', query: 'Check my account for problems' },
  { label: 'Account Frozen / Unfreeze', query: 'My account is frozen, how to unfreeze?' },
  { label: "Can't Open Account (409)", query: "Why can't I open a new account?" },
  { label: 'Transfer Failed / PIN Issue', query: 'My transfer failed or PIN issue' },
  { label: 'Beneficiary Add Problem', query: 'How to add beneficiary or why failed?' },
  { label: 'Download Statement', query: 'How do I download my bank statement?' },
];

export const AI_FINANCE_PROMPTS = [
  { label: 'Check Balance', query: 'What is my available balance?' },
  { label: 'Latest Transactions', query: 'Show my 5 latest transactions' },
  { label: 'Monthly Spending', query: 'Summarize my monthly spending' },
  { label: 'Compare Last Month', query: 'Compare my spending with last month' },
  { label: 'My Beneficiaries', query: 'Who are my registered beneficiaries?' },
];

export const createWelcomeMessage = () => ({
  role: 'assistant',
  text: 'Hello! I am your **CoinCraft AI Copilot**. If you face any issue (frozen account, 409 account limit, failed transfer, PIN setup, statement download) or want live balance and spending insights, ask me below in English or Hinglish.',
  verifiedFacts: true,
  action: { label: 'Run Account Problem Scan', query: 'Check my account for problems' },
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
});

/**
 * Safely renders **bold** and *italic* segments without raw HTML injection.
 */
export const FormattedAiText = ({ text }) => {
  if (!text) return null;
  const lines = String(text).split('\n');

  const renderInline = (line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return tokens.map((token, idx) => {
      if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
        return (
          <strong key={`${lineIdx}-${idx}`} className="font-bold text-white">
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
        return (
          <em key={`${lineIdx}-${idx}`} className="italic text-[#BFD6F2]">
            {token.slice(1, -1)}
          </em>
        );
      }
      if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
        return (
          <code
            key={`${lineIdx}-${idx}`}
            className="px-1.5 py-0.5 rounded bg-[#12325E] text-[#F7FAFF] font-mono text-[11px]"
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={`${lineIdx}-${idx}`}>{token}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-1 leading-relaxed select-text">
      {lines.map((line, idx) => (
        <p key={idx} className={line.trim() === '' ? 'h-1.5' : ''}>
          {renderInline(line, idx)}
        </p>
      ))}
    </div>
  );
};
