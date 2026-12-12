import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  FileText,
  Download,
  Mail,
  CreditCard,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { fetchAccounts, setSelectedAccount } from '../../features/accounts/accountSlice';
import {
  fetchStatementSummary,
  fetchAccountStatement,
  fetchMiniStatement,
  emailStatement,
  downloadCSVStatement,
  downloadPDFStatement,
} from '../../features/statements/statementSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatCurrency, formatDateTime, formatDateOnly, maskAccountNumber } from '../../utils/formatters';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const StatementsPage = () => {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);
  const { accounts, selectedAccount } = useSelector((state) => state.accounts);
  const { summary, miniStatement, statementData, isLoading, isEmailing, emailSuccess } = useSelector(
    (state) => state.statements
  );

  const [activeTab, setActiveTab] = useState('full'); // 'full' | 'mini'
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(user?.email || '');
  const [emailError, setEmailError] = useState('');
  const [isDownloadingCSV, setIsDownloadingCSV] = useState(false);
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);

  useEffect(() => {
    dispatch(fetchAccounts());
  }, [dispatch]);

  const activeAccount =
    selectedAccount || (accounts && accounts.length > 0 ? accounts[0] : null);
  const activeAccountId = activeAccount ? activeAccount.id || activeAccount._id : null;

  useEffect(() => {
    if (user?.email) {
      setRecipientEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (activeAccountId) {
      dispatch(fetchStatementSummary(activeAccountId));
      dispatch(fetchMiniStatement(activeAccountId));
      dispatch(fetchAccountStatement({ accountId: activeAccountId, page: 1, limit: 30 }));
    }
  }, [dispatch, activeAccountId]);

  const handleAccountChange = (e) => {
    const acc = accounts.find((a) => (a.id || a._id) === e.target.value);
    if (acc) {
      dispatch(setSelectedAccount(acc));
    }
  };

  const handleDownloadCSV = async () => {
    if (!activeAccountId) return;
    setIsDownloadingCSV(true);
    try {
      await downloadCSVStatement(activeAccountId, activeAccount?.accountNumber);
      dispatch(
        addToast({
          type: 'success',
          title: 'CSV Downloaded',
          message: 'Account statement CSV has been saved to your downloads.',
        })
      );
    } catch (err) {
      dispatch(
        addToast({
          type: 'error',
          title: 'Download Failed',
          message: err.message || 'Unable to download CSV statement',
        })
      );
    } finally {
      setIsDownloadingCSV(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!activeAccountId) return;
    setIsDownloadingPDF(true);
    try {
      await downloadPDFStatement(activeAccountId, activeAccount?.accountNumber);
      dispatch(
        addToast({
          type: 'success',
          title: 'PDF Downloaded',
          message: 'Official PDF statement has been generated and downloaded.',
        })
      );
    } catch (err) {
      dispatch(
        addToast({
          type: 'error',
          title: 'Download Failed',
          message: err.message || 'Unable to download PDF statement',
        })
      );
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!recipientEmail.trim()) return;
    setEmailError('');

    const result = await dispatch(
      emailStatement({
        accountId: activeAccountId,
        email: recipientEmail.trim(),
      })
    );

    if (emailStatement.fulfilled.match(result)) {
      dispatch(
        addToast({
          type: 'success',
          title: 'Statement Emailed',
          message: `Account statement dispatched to ${recipientEmail.trim()}.`,
        })
      );
      setIsEmailModalOpen(false);
      setEmailError('');
    } else {
      const msg = result.payload || 'Unable to email account statement.';
      setEmailError(msg);
      dispatch(
        addToast({
          type: 'error',
          title: 'Email Dispatch Failed',
          message: msg,
        })
      );
    }
  };

  const transactionsToDisplay =
    activeTab === 'mini' ? miniStatement : statementData.transactions;

  return (
    <div className="space-y-6 select-none">
      {/* Top Header & Account Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F7FAFF] tracking-tight">
            Account Statements
          </h2>
          <p className="text-xs text-[#94B4DB] mt-0.5">
            Download verified account statements or email digital copies.
          </p>
        </div>

        {accounts.length > 0 && (
          <div className="flex items-center gap-2 bg-[#0D274D] px-3 py-2 rounded-xl border border-[#1E4578] shadow-sm">
            <CreditCard className="w-4 h-4 text-[#D62839]" />
            <select
              value={activeAccountId || ''}
              onChange={handleAccountChange}
              className="text-xs font-semibold text-[#F7FAFF] bg-[#0D274D] focus:outline-none cursor-pointer"
            >
              {accounts.map((acc) => (
                <option key={acc.id || acc._id} value={acc.id || acc._id} className="bg-[#081526] text-[#F7FAFF]">
                  {acc.accountType} — {maskAccountNumber(acc.accountNumber)} ({formatCurrency(acc.balance)})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Summary Stat Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94B4DB] block">
              Total Deposits (CR)
            </span>
            <div className="text-xl font-extrabold text-emerald-400 mt-1">
              +{formatCurrency(summary.totalCredits || 0)}
            </div>
            <span className="text-[10px] text-[#94B4DB] mt-1 block">
              {summary.creditCount || 0} Inward credits
            </span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94B4DB] block">
              Total Withdrawals (DR)
            </span>
            <div className="text-xl font-extrabold text-[#D62839] mt-1">
              -{formatCurrency(summary.totalDebits || 0)}
            </div>
            <span className="text-[10px] text-[#94B4DB] mt-1 block">
              {summary.debitCount || 0} Outward debits
            </span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94B4DB] block">
              Net Cash Flow
            </span>
            <div
              className={`text-xl font-extrabold mt-1 ${(summary.netCashFlow ?? summary.netChange ?? 0) >= 0 ? 'text-emerald-400' : 'text-[#D62839]'
                }`}
            >
              {(summary.netCashFlow ?? summary.netChange ?? 0) >= 0 ? '+' : ''}
              {formatCurrency(summary.netCashFlow ?? summary.netChange ?? 0)}
            </div>
            <span className="text-[10px] text-[#94B4DB] mt-1 block">During period</span>
          </Card>

          <Card className="p-4 bg-[#12325E] border-[#D62839]/40">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F7FAFF] block">
              Closing Balance
            </span>
            <div className="text-xl font-extrabold text-[#F7FAFF] mt-1">
              {formatCurrency(summary.closingBalance || activeAccount?.balance || 0)}
            </div>
            <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">
              Verified Ledger
            </span>
          </Card>
        </div>
      )}

      {/* Action Toolbar: CSV / PDF / Email */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#0D274D] rounded-xl border border-[#1E4578] shadow-sm">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-[#081526] rounded-lg border border-[#1E4578]">
          <button
            type="button"
            onClick={() => setActiveTab('full')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'full'
              ? 'bg-[#D62839] text-white shadow-sm'
              : 'text-[#94B4DB] hover:text-white'
              }`}
          >
            Full Statement
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mini')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'mini'
              ? 'bg-[#D62839] text-white shadow-sm'
              : 'text-[#94B4DB] hover:text-white'
              }`}
          >
            Mini Statement (Latest 5)
          </button>
        </div>

        {/* Download & Email Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadCSV}
            isLoading={isDownloadingCSV}
            icon={FileSpreadsheet}
            className="text-xs"
          >
            Export CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadPDF}
            isLoading={isDownloadingPDF}
            icon={Download}
            className="text-xs"
          >
            Download PDF
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEmailError('');
              setIsEmailModalOpen(true);
            }}
            icon={Mail}
            className="text-xs"
          >
            Email Statement
          </Button>
        </div>
      </div>

      {/* Statement Table Card */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>
              {activeTab === 'mini' ? 'Mini Statement (Recent 5)' : 'Detailed Account Ledger'}
            </CardTitle>
            <CardDescription>
              Account: {maskAccountNumber(activeAccount?.accountNumber)} ({activeAccount?.accountType})
            </CardDescription>
          </div>
          <span className="text-xs text-brand-muted">
            {transactionsToDisplay.length} Transaction(s)
          </span>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading && transactionsToDisplay.length === 0 ? (
            <LoadingSpinner message="Generating statement view..." />
          ) : transactionsToDisplay.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No statement transactions found"
              description="No entries exist in the selected account statement period."
              className="m-6"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#081526]/70 text-[11px] uppercase tracking-wider text-[#94B4DB] border-b border-[#1E4578]">
                    <th className="py-3 px-5 font-semibold">Value Date</th>
                    <th className="py-3 px-5 font-semibold">Transaction Particulars</th>
                    <th className="py-3 px-5 font-semibold">Type</th>
                    <th className="py-3 px-5 font-semibold text-right">Debit (DR)</th>
                    <th className="py-3 px-5 font-semibold text-right">Credit (CR)</th>
                    <th className="py-3 px-5 font-semibold text-right">Closing Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E4578] text-xs">
                  {transactionsToDisplay.map((tx) => {
                    const isCredit =
                      tx.type === 'DEPOSIT' ||
                      tx.type === 'REFUND' ||
                      tx.type === 'REVERSAL' ||
                      tx.type === 'TRANSFER_IN' ||
                      tx.type === 'INTEREST' ||
                      (tx.type === 'TRANSFER' &&
                        (tx.reference?.endsWith('-CR') ||
                          (tx.balanceAfter != null &&
                            tx.balanceBefore != null &&
                            Number(tx.balanceAfter) > Number(tx.balanceBefore))));

                    return (
                      <tr
                        key={tx.id || tx._id || tx.transactionId}
                        className="hover:bg-[#12325E]/60 transition-colors"
                      >
                        <td className="py-3.5 px-5 text-[#94B4DB] whitespace-nowrap">
                          {formatDateOnly(tx.createdAt)}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-[#F7FAFF] max-w-sm truncate">
                          {tx.description || 'Transaction'}
                        </td>
                        <td className="py-3.5 px-5 text-[#94B4DB] text-[11px]">
                          {tx.type?.replace('_', ' ')}
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-[#D62839] whitespace-nowrap">
                          {!isCredit ? formatCurrency(tx.amount) : '—'}
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-emerald-400 whitespace-nowrap">
                          {isCredit ? formatCurrency(tx.amount) : '—'}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono font-bold text-[#F7FAFF] whitespace-nowrap">
                          {tx.balanceAfter !== undefined ? formatCurrency(tx.balanceAfter) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal: Email Statement */}
      <Modal
        isOpen={isEmailModalOpen}
        onClose={() => {
          setIsEmailModalOpen(false);
          setEmailError('');
        }}
        title="Email Account Statement"
        description="Receive an official digital copy of your statement directly in your inbox."
      >
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {emailError && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-2.5">
              <p className="font-semibold leading-relaxed">{emailError}</p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="px-3 py-1.5 rounded-lg bg-[#D62839] hover:bg-[#BA1E2E] text-white font-bold transition-colors cursor-pointer"
                >
                  Download Official PDF Now
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCSV}
                  className="px-3 py-1.5 rounded-lg bg-[#081526] border border-[#1E4578] hover:border-[#D62839] text-[#F7FAFF] font-semibold transition-colors cursor-pointer"
                >
                  Export CSV
                </button>
              </div>
            </div>
          )}

          <Input
            label="Recipient Email Address"
            type="email"
            value={recipientEmail}
            onChange={(e) => {
              setRecipientEmail(e.target.value);
              if (emailError) setEmailError('');
            }}
            icon={Mail}
            helperText="Uses HTTPS email API (if configured) or Gmail SMTP; PDF download always works"
            required
          />

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                setIsEmailModalOpen(false);
                setEmailError('');
              }}
              disabled={isEmailing}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" isLoading={isEmailing}>
              Send Statement Email
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StatementsPage;
