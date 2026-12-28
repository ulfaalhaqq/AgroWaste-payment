"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
  COUNTED_STATUSES,
  MIN_WITHDRAWAL,
  WITHDRAWAL_COOLDOWN_HOURS,
  WITHDRAWAL_FEE,
  WalletData,
  Withdrawal,
  formatDate,
  formatRupiah,
  withdrawalStatusInfo,
} from "@/components/seller/wallet/walletHelpers";
import { WalletSummaryCards } from "@/components/seller/wallet/WalletSummaryCards";
import { WithdrawalHistorySection } from "@/components/seller/wallet/WithdrawalHistorySection";
import { WalletRulesSidebar } from "@/components/seller/wallet/WalletRulesSidebar";
import {
  WithdrawFormModal,
  WithdrawSuccessModal,
  WithdrawalDetailModal,
} from "@/components/seller/wallet/WalletModals";

const PAGE_SIZE = 10;

export default function SellerWalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<Withdrawal | null>(null);

  const [amount, setAmount] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | Withdrawal["status"]>(
    "",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchWallet = () => {
    apiFetch("/wallet")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success) setWallet(json.data as WalletData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const resetForm = () => {
    setAmount("");
    setBankName("");
    setBankAccountNumber("");
    setBankAccountName("");
    setFormError(null);
  };

  const withdrawals = wallet?.withdrawals ?? [];
  const countedWithdrawals = withdrawals.filter((w) =>
    COUNTED_STATUSES.includes(w.status),
  );

  const filteredWithdrawals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = withdrawals.filter((w) => {
      if (statusFilter && w.status !== statusFilter) return false;
      if (!q) return true;

      const { label } = withdrawalStatusInfo(w.status);
      const haystack = [
        w.bank_name,
        w.bank_account_number,
        w.bank_account_name,
        w.status,
        label,
        w.admin_note ?? "",
        String(w.amount),
        String(w.net_amount),
        formatRupiah(w.amount),
        formatDate(w.created_at),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...filtered].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === "asc" ? diff : -diff;
    });
  }, [withdrawals, searchQuery, statusFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWithdrawals.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedWithdrawals = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredWithdrawals.slice(start, start + PAGE_SIZE);
  }, [filteredWithdrawals, safePage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortOrder, withdrawals.length]);

  const getLastWithdrawal = (): Withdrawal | null => {
    if (countedWithdrawals.length === 0) return null;
    return [...countedWithdrawals].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )[0];
  };

  const withdrawalCountThisMonth = countedWithdrawals.filter((w) => {
    const d = new Date(w.created_at);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  }).length;

  const isNextWithdrawalFree = withdrawalCountThisMonth === 0;
  const estimatedFee = isNextWithdrawalFree ? 0 : WITHDRAWAL_FEE;

  const inProgress = withdrawals.filter(
    (w) => w.status === "pending" || w.status === "diproses",
  );
  const inProgressTotal = inProgress.reduce(
    (acc, w) => acc + Number(w.amount || 0),
    0,
  );
  const done = withdrawals.filter((w) => w.status === "selesai");
  const doneTotal = done.reduce((acc, w) => acc + Number(w.net_amount || 0), 0);

  const handleSubmitWithdraw = async () => {
    setFormError(null);

    if (!amount || !bankName || !bankAccountNumber || !bankAccountName) {
      setFormError("Semua kolom wajib diisi.");
      return;
    }

    const numericAmount = Number(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setFormError("Masukkan nominal penarikan yang valid.");
      return;
    }

    if (numericAmount < MIN_WITHDRAWAL) {
      setFormError(`Minimal penarikan adalah ${formatRupiah(MIN_WITHDRAWAL)}.`);
      return;
    }

    if (wallet && numericAmount > wallet.balance) {
      setFormError(
        `Saldo Anda tidak mencukupi. Saldo tersedia: ${formatRupiah(wallet.balance)}.`,
      );
      return;
    }

    const lastWithdrawal = getLastWithdrawal();
    if (lastWithdrawal) {
      const hoursSinceLast =
        (Date.now() - new Date(lastWithdrawal.created_at).getTime()) /
        (1000 * 60 * 60);
      if (hoursSinceLast < WITHDRAWAL_COOLDOWN_HOURS) {
        const remainingHours = Math.ceil(
          WITHDRAWAL_COOLDOWN_HOURS - hoursSinceLast,
        );
        setFormError(
          `Anda baru bisa menarik saldo lagi dalam ${remainingHours} jam (jeda minimal 24 jam antar penarikan).`,
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/wallet/withdraw", {
        method: "POST",
        body: JSON.stringify({
          amount: numericAmount,
          bank_name: bankName,
          bank_account_number: bankAccountNumber,
          bank_account_name: bankAccountName,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setFormError(json.message ?? "Gagal mengajukan penarikan.");
        return;
      }

      setIsModalOpen(false);
      resetForm();
      fetchWallet();
      setIsSuccessModalOpen(true);
    } catch {
      setFormError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="space-y-6 animate-fade-in pb-10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-seller-textprimary mb-1">
            Saldo &amp; Penarikan
          </h2>
          <p className="text-xs sm:text-sm text-seller-textsecondary">
            Kelola saldo hasil penjualan dan ajukan penarikan ke rekening bank
            Anda.
          </p>
        </div>

        <WalletSummaryCards
          loading={loading}
          balance={wallet?.balance ?? 0}
          withdrawalCountThisMonth={withdrawalCountThisMonth}
          isNextWithdrawalFree={isNextWithdrawalFree}
          estimatedFee={estimatedFee}
          inProgressCount={inProgress.length}
          inProgressTotal={inProgressTotal}
          doneCount={done.length}
          doneTotal={doneTotal}
          onOpenWithdraw={() => setIsModalOpen(true)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <WithdrawalHistorySection
            loading={loading}
            totalRawCount={withdrawals.length}
            filteredCount={filteredWithdrawals.length}
            paginatedWithdrawals={paginatedWithdrawals}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortOrder={sortOrder}
            onToggleSort={() =>
              setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
            }
            safePage={safePage}
            totalPages={totalPages}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            onSelectWithdrawal={setSelectedWithdrawal}
          />

          <WalletRulesSidebar />
        </div>
      </div>

      <WithdrawalDetailModal
        withdrawal={selectedWithdrawal}
        onClose={() => setSelectedWithdrawal(null)}
      />

      <WithdrawFormModal
        isOpen={isModalOpen}
        balance={wallet?.balance ?? 0}
        withdrawalCountThisMonth={withdrawalCountThisMonth}
        isNextWithdrawalFree={isNextWithdrawalFree}
        estimatedFee={estimatedFee}
        amount={amount}
        setAmount={setAmount}
        bankName={bankName}
        setBankName={setBankName}
        bankAccountNumber={bankAccountNumber}
        setBankAccountNumber={setBankAccountNumber}
        bankAccountName={bankAccountName}
        setBankAccountName={setBankAccountName}
        formError={formError}
        submitting={submitting}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        onSubmit={handleSubmitWithdraw}
      />

      <WithdrawSuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
      />
    </>
  );
}