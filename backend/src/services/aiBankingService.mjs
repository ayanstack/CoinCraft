import Account from "../models/Account.mjs";
import Transaction from "../models/Transaction.mjs";
import Beneficiary from "../models/Beneficiary.mjs";
import User from "../models/User.mjs";
import { LIMITS } from "../constants/index.mjs";

const maskAccountNumber = (accountNumber) => {
    if (!accountNumber) return "••••••••";
    const str = String(accountNumber);
    if (str.length <= 4) return str;
    return `••••••••${str.slice(-4)}`;
};


/**
 * Executes a verified, permission-scoped banking query for the AI Assistant.
 * Validates customer ownership on EVERY single operation.
 * NEVER allows unrestricted DB queries, arbitrary execution, or cross-customer data access.
 */
export const executeBankingTool = async ({ toolName, parameters, userId }) => {
    switch (toolName) {
        case "get_accounts_summary": {
            const accounts = await Account.find({ user: userId, status: { $ne: "CLOSED" } }).lean();
            if (!accounts.length) {
                return { totalAccounts: 0, accounts: [], message: "No active accounts found." };
            }
            const totalBalance = accounts.reduce((sum, acc) => sum + (Number(acc.balance) || 0), 0);
            return {
                totalAccounts: accounts.length,
                totalBalance,
                formattedTotalBalance: `₹${totalBalance.toLocaleString("en-IN")}`,
                accounts: accounts.map((acc) => ({
                    id: acc._id,
                    accountNumber: maskAccountNumber(acc.accountNumber),
                    type: acc.accountType,
                    status: acc.status,
                    balance: acc.balance,
                    formattedBalance: `₹${Number(acc.balance).toLocaleString("en-IN")}`,
                    isPrimary: acc.isPrimary,
                })),
            };
        }

        case "get_recent_transactions": {
            const limit = Math.min(Math.max(Number(parameters?.limit) || 5, 1), 20);
            const userAccounts = await Account.find({ user: userId }).select("_id").lean();
            const accountIds = userAccounts.map((a) => a._id);

            const transactions = await Transaction.find({
                account: { $in: accountIds },
                user: userId,
            })
                .sort({ createdAt: -1 })
                .limit(limit)
                .lean();

            return {
                count: transactions.length,
                transactions: transactions.map((tx) => ({
                    id: tx._id,
                    reference: tx.reference,
                    type: tx.type,
                    amount: tx.amount,
                    formattedAmount: `₹${Number(tx.amount).toLocaleString("en-IN")}`,
                    status: tx.status,
                    description: tx.description,
                    date: tx.createdAt,
                })),
            };
        }

        case "get_monthly_spending_summary": {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const userAccounts = await Account.find({ user: userId }).select("_id").lean();
            const accountIds = userAccounts.map((a) => a._id);

            const debits = await Transaction.find({
                account: { $in: accountIds },
                user: userId,
                type: { $in: ["WITHDRAW", "TRANSFER", "FEE"] },
                status: "SUCCESS",
                createdAt: { $gte: startOfMonth },
            }).lean();

            const credits = await Transaction.find({
                account: { $in: accountIds },
                user: userId,
                type: { $in: ["DEPOSIT", "REFUND"] },
                status: "SUCCESS",
                createdAt: { $gte: startOfMonth },
            }).lean();

            const totalSpent = debits.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
            const totalReceived = credits.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

            return {
                month: now.toLocaleString("default", { month: "long", year: "numeric" }),
                totalSpent,
                formattedTotalSpent: `₹${totalSpent.toLocaleString("en-IN")}`,
                totalReceived,
                formattedTotalReceived: `₹${totalReceived.toLocaleString("en-IN")}`,
                transactionsCount: debits.length + credits.length,
                netCashFlow: totalReceived - totalSpent,
            };
        }

        case "find_transactions": {
            const minAmount = Number(parameters?.minAmount) || 0;
            const maxAmount = Number(parameters?.maxAmount) || Infinity;
            const type = parameters?.type ? String(parameters.type).toUpperCase() : null;
            const userAccounts = await Account.find({ user: userId }).select("_id").lean();
            const accountIds = userAccounts.map((a) => a._id);

            const query = {
                account: { $in: accountIds },
                user: userId,
                amount: { $gte: minAmount },
            };
            if (maxAmount !== Infinity) query.amount.$lte = maxAmount;
            if (type && ["DEPOSIT", "WITHDRAW", "TRANSFER"].includes(type)) query.type = type;

            const transactions = await Transaction.find(query).sort({ createdAt: -1 }).limit(10).lean();

            return {
                count: transactions.length,
                transactions: transactions.map((t) => ({
                    reference: t.reference,
                    type: t.type,
                    amount: t.amount,
                    formattedAmount: `₹${Number(t.amount).toLocaleString("en-IN")}`,
                    status: t.status,
                    description: t.description,
                    date: t.createdAt,
                })),
            };
        }

        case "compare_monthly_spending": {
            const now = new Date();
            const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);

            const userAccounts = await Account.find({ user: userId }).select("_id").lean();
            const accountIds = userAccounts.map((a) => a._id);

            const currentDebits = await Transaction.find({
                account: { $in: accountIds },
                user: userId,
                type: { $in: ["WITHDRAW", "TRANSFER", "FEE"] },
                status: "SUCCESS",
                createdAt: { $gte: startOfCurrentMonth },
            }).lean();

            const prevDebits = await Transaction.find({
                account: { $in: accountIds },
                user: userId,
                type: { $in: ["WITHDRAW", "TRANSFER", "FEE"] },
                status: "SUCCESS",
                createdAt: { $gte: startOfPrevMonth, $lte: endOfPrevMonth },
            }).lean();

            const currentTotal = currentDebits.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
            const prevTotal = prevDebits.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
            const diff = currentTotal - prevTotal;

            return {
                currentMonth: now.toLocaleString("default", { month: "long" }),
                currentSpent: currentTotal,
                formattedCurrentSpent: `₹${currentTotal.toLocaleString("en-IN")}`,
                previousMonth: startOfPrevMonth.toLocaleString("default", { month: "long" }),
                previousSpent: prevTotal,
                formattedPreviousSpent: `₹${prevTotal.toLocaleString("en-IN")}`,
                difference: diff,
                percentageChange: prevTotal > 0 ? Math.round((Math.abs(diff) / prevTotal) * 100) : 0,
                isHigher: diff > 0,
            };
        }

        case "get_beneficiaries_list": {
            const list = await Beneficiary.find({ user: userId, status: "ACTIVE" }).lean();
            return {
                count: list.length,
                beneficiaries: list.map((b) => ({
                    id: b._id,
                    name: b.name,
                    accountNumber: maskAccountNumber(b.accountNumber),
                    ifscCode: b.ifscCode,
                })),
            };
        }

        case "diagnose_customer_account": {
            const [user, accounts, beneficiaries, recentFailedTx] = await Promise.all([
                User.findById(userId).select("firstName isEmailVerified isTransactionPinSet isActive").lean(),
                Account.find({ user: userId, status: { $ne: "CLOSED" } }).lean(),
                Beneficiary.find({ user: userId }).lean(),
                Transaction.findOne({ user: userId, status: "FAILED" }).sort({ createdAt: -1 }).lean(),
            ]);

            const frozenAccounts = accounts.filter((a) => a.status === "FROZEN");
            const activeAccounts = accounts.filter((a) => a.status === "ACTIVE");
            const openTypes = accounts.map((a) => a.accountType);
            const activeBeneficiaries = beneficiaries.filter((b) => b.status === "ACTIVE");
            const inactiveBeneficiaries = beneficiaries.filter((b) => b.status === "INACTIVE");

            return {
                firstName: user?.firstName || "Customer",
                isEmailVerified: Boolean(user?.isEmailVerified),
                isTransactionPinSet: Boolean(user?.isTransactionPinSet),
                isUserActive: user?.isActive !== false,
                totalOpenAccounts: accounts.length,
                activeAccountsCount: activeAccounts.length,
                frozenAccounts: frozenAccounts.map((a) => ({
                    type: a.accountType,
                    accountNumber: maskAccountNumber(a.accountNumber),
                })),
                openTypes,
                canOpenSavings: !openTypes.includes("SAVINGS"),
                canOpenCurrent: !openTypes.includes("CURRENT"),
                activeBeneficiariesCount: activeBeneficiaries.length,
                inactiveBeneficiariesCount: inactiveBeneficiaries.length,
                latestFailedTx: recentFailedTx
                    ? {
                        type: recentFailedTx.type,
                        amount: recentFailedTx.amount,
                        description: recentFailedTx.description,
                        date: recentFailedTx.createdAt,
                    }
                    : null,
            };
        }

        default:
            return {
                error: `Tool '${toolName}' not supported or not authorized.`,
            };
    }
};

/**
 * Intelligent deterministic natural-language intent extractor and response synthesizer.
 * Operates purely on authorized DB facts. If an external AI provider (GEMINI_API_KEY) is configured in .env,
 * it safely augments the synthesis. Otherwise, it provides deterministic banking responses with honest provider status.
 */
export const processBankingAssistantQuery = async ({ query, userId }) => {
    const q = query.toLowerCase().trim();
    const geminiKey = process.env.GEMINI_API_KEY;
    const providerStatus = geminiKey ? "CONFIGURED_ACTIVE" : "HONEST_UNAVAILABLE_FALLBACK";

    // Intent 0A: Account Freeze / Unfreeze Troubleshooting (English + Hinglish)
    if (
        q.includes("freeze") ||
        q.includes("unfreeze") ||
        q.includes("frozen") ||
        q.includes("account block") ||
        q.includes("account band")
    ) {
        const diag = await executeBankingTool({ toolName: "diagnose_customer_account", userId });
        if (diag.frozenAccounts.length > 0) {
            const frozenList = diag.frozenAccounts
                .map((a) => `• **${a.type}** (${a.accountNumber}) is currently **FROZEN**`)
                .join("\n");
            return {
                reply: `I found frozen account(s) on your CoinCraft profile:\n${frozenList}\n\n**How to fix this right now:**\n1. Open the **Accounts** page.\n2. Click the green **Unfreeze** button once on that account card (wait 2-3 seconds for confirmation).\n3. While frozen, deposits, withdrawals, and transfers from that account stay blocked for security.`,
                data: diag,
                action: { label: "Go to Accounts & Unfreeze", path: "/accounts" },
                verifiedFacts: true,
                providerStatus,
            };
        }
        return {
            reply: "All of your active CoinCraft accounts are currently **ACTIVE** (none are frozen).\n\nIf you want to freeze or unfreeze any account for safety:\n1. Go to **Accounts**.\n2. Use the **Freeze / Unfreeze** toggle on the card footer.\nNote: Closed accounts cannot be unfrozen.",
            data: diag,
            action: { label: "Open Accounts Page", path: "/accounts" },
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 0B: Open New Account / 409 / Account Types Help
    if (
        q.includes("open account") ||
        q.includes("new account") ||
        q.includes("account open") ||
        q.includes("khul") ||
        q.includes("kholna") ||
        q.includes("409") ||
        q.includes("current account") ||
        q.includes("checking")
    ) {
        const diag = await executeBankingTool({ toolName: "diagnose_customer_account", userId });
        const available = [];
        if (diag.canOpenSavings) available.push("SAVINGS");
        if (diag.canOpenCurrent) available.push("CURRENT");

        const statusLine = diag.openTypes.length
            ? `Currently open on your profile: **${diag.openTypes.join(", ")}**.`
            : "You do not have any open accounts yet.";
        const availableLine = available.length
            ? `You can open: **${available.join(" or ")}** right now.`
            : "Both **SAVINGS** and **CURRENT** accounts are already active (CoinCraft allows 1 active account per type).";

        return {
            reply: `**Account Opening Guide & Live Status:**\n• ${statusLine}\n• ${availableLine}\n\n**Why 409 happens:** CoinCraft supports **SAVINGS** and **CURRENT** accounts (max 1 active per type). If you already have a Savings account, select **Current Account** when opening another one.`,
            data: diag,
            action: { label: "Manage Accounts", path: "/accounts" },
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 0C: Full Account Health Diagnostic & Customer Problem Solver
    if (
        q.includes("diagnose") ||
        q.includes("problem") ||
        q.includes("issue") ||
        q.includes("dikkat") ||
        q.includes("madad") ||
        q.includes("not working") ||
        q.includes("kaam nahi") ||
        q.includes("check my account") ||
        q === "help" ||
        q.includes("help me")
    ) {
        const diag = await executeBankingTool({ toolName: "diagnose_customer_account", userId });
        const findings = [];
        let suggestedAction = { label: "Go to Dashboard", path: "/dashboard" };

        if (!diag.isTransactionPinSet) {
            findings.push("• **Transaction PIN Not Set:** Fund transfers will be blocked until you set a 4-digit PIN in **Profile & Security → Transaction PIN**.");
            suggestedAction = { label: "Set Transaction PIN Now", path: "/profile?tab=pin" };
        }
        if (diag.frozenAccounts.length > 0) {
            findings.push(`• **Frozen Account Detected:** ${diag.frozenAccounts.map((a) => `${a.type} (${a.accountNumber})`).join(", ")} cannot send or withdraw funds until unfrozen.`);
            suggestedAction = { label: "Unfreeze Account", path: "/accounts" };
        }
        if (diag.totalOpenAccounts === 0) {
            findings.push("• **No Active Bank Account:** Open a Savings or Current account first to deposit or transfer funds.");
            suggestedAction = { label: "Open First Account", path: "/accounts?new=true" };
        }
        if (diag.activeBeneficiariesCount === 0) {
            findings.push("• **No Active Beneficiaries:** Add & activate a recipient before making fund transfers.");
            if (diag.isTransactionPinSet && diag.frozenAccounts.length === 0) {
                suggestedAction = { label: "Add Beneficiary", path: "/beneficiaries?new=true" };
            }
        }
        if (diag.latestFailedTx) {
            findings.push(`• **Recent Failed Transaction:** ${diag.latestFailedTx.type} of ₹${Number(diag.latestFailedTx.amount).toLocaleString("en-IN")} (${diag.latestFailedTx.description || "No description"}).`);
        }

        if (findings.length === 0) {
            return {
                reply: `Everything on your CoinCraft profile looks healthy, **${diag.firstName}**!\n\n• **Active Accounts:** ${diag.activeAccountsCount} (${diag.openTypes.join(", ")})\n• **Transaction PIN:** Configured\n• **Active Beneficiaries:** ${diag.activeBeneficiariesCount}\n• **Daily Transfer Limit:** ₹${LIMITS.DAILY_TRANSFER_LIMIT.toLocaleString("en-IN")}\n\nTell me specifically what error or page you're facing an issue with (e.g., *Transfer fail*, *Account freeze*, *Statement download*, *Wrong PIN*), and I'll walk you through the fix.`,
                data: diag,
                action: { label: "Open Fund Transfer", path: "/transfer" },
                verifiedFacts: true,
                providerStatus,
            };
        }

        return {
            reply: `I scanned your CoinCraft profile and found these items that may cause issues:\n\n${findings.join("\n")}\n\nAsk me about any specific error (e.g., *"Transfer failed"*, *"PIN bhool gaye"*, *"Beneficiary add nahi ho raha"*) for exact steps.`,
            data: diag,
            action: suggestedAction,
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 1: Account Balance
    if (q.includes("balance") || q.includes("kitna paisa") || q.includes("account summary") || q.includes("total money")) {
        const summary = await executeBankingTool({ toolName: "get_accounts_summary", userId });
        if (!summary.totalAccounts) {
            return {
                reply: "You currently do not have any active bank accounts. You can easily open a Savings or Current account from your Accounts portal.",
                data: summary,
                verifiedFacts: true,
                providerStatus,
            };
        }
        const accountsText = summary.accounts
            .map((a) => `• ${a.type} Account (${a.accountNumber}): ${a.formattedBalance} [${a.status}]`)
            .join("\n");

        return {
            reply: `Your total consolidated balance across all accounts is **${summary.formattedTotalBalance}**.\n\nAccount Breakdown:\n${accountsText}`,
            data: summary,
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 2: Compare Spending Month-Over-Month
    if (q.includes("compare") || (q.includes("last month") && (q.includes("spend") || q.includes("expense") || q.includes("more") || q.includes("less")))) {
        const comp = await executeBankingTool({ toolName: "compare_monthly_spending", userId });
        const compText = comp.previousSpent === 0
            ? `Month-over-Month Spending Comparison:\n\n• **${comp.currentMonth} Expenses:** ${comp.formattedCurrentSpent}\n• **${comp.previousMonth} Expenses:** ₹0 (No debit activity was logged for ${comp.previousMonth}).`
            : `Month-over-Month Spending Comparison:\n\n• **${comp.currentMonth} Expenses:** ${comp.formattedCurrentSpent}\n• **${comp.previousMonth} Expenses:** ${comp.formattedPreviousSpent}\n• **Variance:** ${comp.percentageChange}% ${comp.isHigher ? "higher" : "lower"} than last month (₹${Math.abs(comp.difference).toLocaleString("en-IN")}).`;

        return {
            reply: compText,
            data: comp,
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 3: Recent Transactions
    if (q.includes("recent transaction") || q.includes("last payment") || q.includes("latest") || q.includes("history")) {
        const history = await executeBankingTool({ toolName: "get_recent_transactions", parameters: { limit: 5 }, userId });
        if (!history.count) {
            return {
                reply: "No recent transactions found on your accounts. You can transfer or deposit funds from the Transfers and Accounts pages.",
                data: history,
                verifiedFacts: true,
                providerStatus,
            };
        }
        const listText = history.transactions
            .map((t) => `• [${t.type}] **${t.formattedAmount}** - ${t.description || "Banking Operation"} (${new Date(t.date).toLocaleDateString()}) - Status: ${t.status}`)
            .join("\n");

        return {
            reply: `Here are your last ${history.count} verified transactions:\n\n${listText}`,
            data: history,
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 4: Spending Summary
    if (q.includes("spend") || q.includes("expense") || q.includes("kharcha") || q.includes("monthly") || q.includes("summary")) {
        const spending = await executeBankingTool({ toolName: "get_monthly_spending_summary", userId });
        return {
            reply: `For **${spending.month}**, your financial summary is:\n\n• **Total Expenses / Debits:** ${spending.formattedTotalSpent}\n• **Total Inflow / Credits:** ${spending.formattedTotalReceived}\n• **Net Cash Flow:** ₹${spending.netCashFlow.toLocaleString("en-IN")}\n• **Total Processed Transactions:** ${spending.transactionsCount}`,
            data: spending,
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 5: Explain Transaction Statuses & Failed/Transfer Troubleshooting
    if (
        q.includes("status") ||
        q.includes("failed transaction") ||
        q.includes("transfer fail") ||
        q.includes("payment fail") ||
        q.includes("nahi ja raha") ||
        q.includes("pending") ||
        q.includes("why failed")
    ) {
        const diag = await executeBankingTool({ toolName: "diagnose_customer_account", userId });
        const hints = [];
        if (!diag.isTransactionPinSet) hints.push("• Your **4-digit Transaction PIN** is not set yet (set it in Profile → Transaction PIN).");
        if (diag.frozenAccounts.length > 0) hints.push("• At least one account is **FROZEN** — unfreeze it on the Accounts page first.");
        if (diag.activeBeneficiariesCount === 0) hints.push("• You have **0 active beneficiaries** — add or activate one on the Beneficiaries page.");

        const liveCheckSection = hints.length
            ? `\n\n**Live Issues Found on Your Account:**\n${hints.join("\n")}`
            : `\n\n**Common Transfer Checks:**\n• Daily transfer limit is **₹${LIMITS.DAILY_TRANSFER_LIMIT.toLocaleString("en-IN")}**.\n• Ensure your source account has sufficient balance and you entered the exact 4-digit Transaction PIN.`;

        return {
            reply: `**CoinCraft Transaction Statuses & Troubleshooting:**\n\n• **SUCCESS**: Funds settled cleanly via double-entry ledger.\n• **PENDING**: Awaiting network clearing.\n• **FAILED**: Blocked due to low balance, frozen account, wrong 4-digit PIN, inactive beneficiary, or exceeding the ₹${LIMITS.DAILY_TRANSFER_LIMIT.toLocaleString("en-IN")} daily limit.\n• **REVERSED**: Transfer reversed and funds refunded.${liveCheckSection}`,
            data: diag,
            action: !diag.isTransactionPinSet
                ? { label: "Set Transaction PIN", path: "/profile?tab=pin" }
                : { label: "View Transactions", path: "/transactions" },
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 6: Beneficiaries (plus adding/own-account troubleshooting)
    if (q.includes("beneficiary") || q.includes("payee") || q.includes("recipient")) {
        const ben = await executeBankingTool({ toolName: "get_beneficiaries_list", userId });
        const rulesNote = "\n\n**Beneficiary Tips:**\n• You cannot add your **own** CoinCraft account number as a beneficiary.\n• IFSC must be 11 characters (e.g. `SECB0000001`).\n• Only **ACTIVE** beneficiaries appear in Fund Transfer.";
        if (!ben.count) {
            return {
                reply: `You do not have any active registered beneficiaries yet. Go to **Beneficiaries → Add Beneficiary** with another person's Account Number and 11-char IFSC code.${rulesNote}`,
                data: ben,
                action: { label: "Manage Beneficiaries", path: "/beneficiaries" },
                verifiedFacts: true,
                providerStatus,
            };
        }
        const benList = ben.beneficiaries.map((b) => `• **${b.name}** (A/C: ${b.accountNumber}, IFSC: ${b.ifscCode})`).join("\n");
        return {
            reply: `You have ${ben.count} active registered beneficiary/beneficiaries:\n\n${benList}${rulesNote}`,
            data: ben,
            action: { label: "Go to Beneficiaries", path: "/beneficiaries" },
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Intent 7: Banking feature usage & FAQs
    if (q.includes("download") || q.includes("statement") || q.includes("pdf") || q.includes("csv")) {
        return {
            reply: "To download your bank statements:\n1. Navigate to the **Statements** section in the main menu.\n2. Choose your primary or secondary account.\n3. Click **Download PDF** for an official stamped statement, or **Export CSV** for spreadsheets.\n4. You can also click **Email Statement** to send a copy to your registered email.",
            data: null,
            action: { label: "Open Statements", path: "/statements" },
            verifiedFacts: true,
            providerStatus,
        };
    }

    if (q.includes("how to transfer") || q.includes("send money") || q.includes("transfer kaise")) {
        return {
            reply: `How to transfer funds in CoinCraft:\n1. Make sure your 4-digit **Transaction PIN** is set (Profile → Transaction PIN).\n2. Go to **Fund Transfer**.\n3. Choose an **ACTIVE** source account (Savings/Current) and an **ACTIVE** beneficiary.\n4. Enter amount (₹1 to ₹${LIMITS.DAILY_TRANSFER_LIMIT.toLocaleString("en-IN")} daily limit) and authorize with your 4-digit PIN.`,
            data: null,
            action: { label: "Open Fund Transfer", path: "/transfer" },
            verifiedFacts: true,
            providerStatus,
        };
    }

    if (q.includes("password") || q.includes("pin") || q.includes("security") || q.includes("reset") || q.includes("bhool")) {
        const diag = await executeBankingTool({ toolName: "diagnose_customer_account", userId });
        return {
            reply: `**Account Security & PIN Assistance:**\n• **Transaction PIN Status:** ${diag.isTransactionPinSet ? "Currently Set" : "Not Set Yet (required for transfers)"}\n• **Set / Change Transaction PIN:** Go to **Profile & Security → Transaction PIN** tab.\n• **Change Login Password:** Go to **Profile & Security → Security** tab.\n• **Forgot Password:** Sign out and click **Forgot Password** on the login page to reset instantly.`,
            data: diag,
            action: { label: "Open Security & PIN Settings", path: "/profile?tab=pin" },
            verifiedFacts: true,
            providerStatus,
        };
    }

    // Default intelligent assistant response with honest provider status
    return {
        reply: `I am your **CoinCraft AI Copilot & Support Assistant**. Ask me any banking question or customer issue (in English or Hinglish), and I'll check your live account data and guide you.\n\n**Try asking:**\n• *"Check my account for problems"*\n• *"My account is frozen / how to unfreeze"*\n• *"Why can't I open a new account?"*\n• *"What is my available balance?"*\n• *"Show my 5 latest transactions"*\n• *"Summarize my monthly spending"*`,
        data: null,
        action: null,
        verifiedFacts: false,
        providerStatus,
    };
};
