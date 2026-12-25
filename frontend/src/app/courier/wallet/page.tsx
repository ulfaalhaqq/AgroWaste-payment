"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDownToLine, Upload } from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  AdminBank,
  CodShipment,
  WalletData,
  Withdrawal,
} from "@/types/wallet";
import {
  COD_SORT,
  COUNTED_STATUSES,
  WITHDRAWAL_FEE,
} from "@/utils/walletHelpers";
import { WalletSummaryGrid } from "@/components/courier/wallet/WalletSummaryGrid";
import { CodDepositSection } from "@/components/courier/wallet/CodDepositSection";
import { WithdrawalHistorySection } from "@/components/courier/wallet/WithdrawalHistorySection";
import { WithdrawModal } from "@/components/courier/wallet/WithdrawModal";
import { CodDepositModal } from "@/components/courier/wallet/CodDepositModal";

type WalletTab = "withdraw" | "cod";

export default function CourierWalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [shipments, setShipments] = useState<CodShipment[]>([]);
  const [adminBank, setAdminBank] = useState<AdminBank | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<WalletTab>("withdraw");

  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [depositTarget, setDepositTarget] = useState<CodShipment | null>(null);
  const [depositNotice, setDepositNotice] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    const [walletRes, shipmentRes, bankRes] = await Promise.all([
      apiFetch("/wallet")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      apiFetch("/logistik/shipments")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      apiFetch("/config/admin-bank")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]);

    if (walletRes?.success) setWallet(walletRes.data as WalletData);
    if (shipmentRes?.success && Array.isArray(shipmentRes.data)) {
      setShipments(shipmentRes.data as CodShipment[]);
    }
    if (bankRes?.success) setAdminBank(bankRes.data as AdminBank);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ---------- Setoran COD ----------
  const codShipments = shipments
    .filter((s) => s.cod_deposit_status)
    .sort(
      (a, b) =>
        (COD_SORT[a.cod_deposit_status as string] ?? 9) -
        (COD_SORT[b.cod_deposit_status as string] ?? 9),
    );
  const waitingList = codShipments.filter(
    (s) => s.cod_deposit_status === "menunggu_setor",
  );
  const verifyingList = codShipments.filter(
    (s) => s.cod_deposit_status === "menunggu_verifikasi",
  );
  const warnedCount = waitingList.filter((s) => s.cod_warned_at).length;

  // ---------- Penarikan Saldo ----------
  const countedWithdrawals = (wallet?.withdrawals ?? []).filter((w) =>
    COUNTED_STATUSES.includes(w.status),
  );
  const lastWithdrawal: Withdrawal | null =
    countedWithdrawals.length === 0
      ? null
      : [...countedWithdrawals].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )[0];

  const withdrawalCountThisMonth = countedWithdrawals.filter((w) => {
    const d = new Date(w.created_at);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  }).length;

  const isNextWithdrawalFree = withdrawalCountThisMonth === 0;
  const estimatedFee = isNextWithdrawalFree ? 0 : WITHDRAWAL_FEE;

  return (
    <>
      <div className="space-y-6 pb-20">
        {/* Header */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-courier-textprimary mb-1">
            Wallet Kurir
          </h2>
          <p className="text-xs sm:text-sm text-courier-textsecondary">
            Kelola penarikan saldo ongkir dan kewajiban setoran uang COD Anda
            secara terpisah.
          </p>
        </div>

        {/* Ringkasan Atas */}
        <WalletSummaryGrid
          loading={loading}
          balance={wallet?.balance ?? 0}
          withdrawalCountThisMonth={withdrawalCountThisMonth}
          isNextWithdrawalFree={isNextWithdrawalFree}
          estimatedFee={estimatedFee}
          waitingList={waitingList}
          verifyingList={verifyingList}
          onOpenWithdraw={() => {
            setActiveTab("withdraw");
            setIsWithdrawOpen(true);
          }}
        />

        {/* Navigasi Tab Pemisah Penarikan vs Setoran (Model Line) */}
        <div className="flex items-center gap-6 border-b border-courier-hairline overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("withdraw")}
            className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap border-b-2 transition-all ${
              activeTab === "withdraw"
                ? "border-courier-primary text-courier-primary"
                : "border-transparent text-courier-textsecondary hover:text-courier-textprimary"
            }`}
          >
            <ArrowDownToLine className="w-4 h-4 shrink-0" />
            <span>Penarikan Saldo</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("cod")}
            className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap border-b-2 transition-all ${
              activeTab === "cod"
                ? "border-courier-primary text-courier-primary"
                : "border-transparent text-courier-textsecondary hover:text-courier-textprimary"
            }`}
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>Setoran COD</span>
            {waitingList.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                {waitingList.length}
              </span>
            )}
          </button>
        </div>

        {/* Konten Sesuai Tab Aktif */}
        {activeTab === "withdraw" ? (
          <div className="max-w-4xl">
            <WithdrawalHistorySection
              loading={loading}
              withdrawals={wallet?.withdrawals ?? []}
            />
          </div>
        ) : (
          <div className="max-w-4xl">
            <CodDepositSection
              loading={loading}
              codShipments={codShipments}
              waitingCount={waitingList.length}
              warnedCount={warnedCount}
              adminBank={adminBank}
              depositNotice={depositNotice}
              onDismissNotice={() => setDepositNotice(null)}
              onOpenDeposit={setDepositTarget}
            />
          </div>
        )}
      </div>

      <WithdrawModal
        isOpen={isWithdrawOpen}
        balance={wallet?.balance ?? 0}
        lastWithdrawal={lastWithdrawal}
        withdrawalCountThisMonth={withdrawalCountThisMonth}
        isNextWithdrawalFree={isNextWithdrawalFree}
        estimatedFee={estimatedFee}
        onClose={() => setIsWithdrawOpen(false)}
        onSuccess={() => {
          setIsWithdrawOpen(false);
          fetchAll();
          setIsSuccessOpen(true);
        }}
      />

      {isSuccessOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-courier-surfacewhite w-full max-w-sm rounded-3xl border border-courier-hairline p-8 text-center space-y-4 animate-fade-in shadow-xl">
            <h3 className="text-xl font-bold text-courier-textprimary">
              Pengajuan Terkirim
            </h3>
            <p className="text-sm text-courier-textsecondary leading-relaxed">
              Permintaan penarikan Anda sedang menunggu persetujuan admin.
              Proses ini biasanya memakan waktu hingga 1x24 jam.
            </p>
            <button
              onClick={() => setIsSuccessOpen(false)}
              className="w-full mt-4 py-3 bg-courier-primary hover:bg-green-800 text-white rounded-xl text-sm font-bold transition-colors"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      <CodDepositModal
        target={depositTarget}
        adminBank={adminBank}
        onClose={() => setDepositTarget(null)}
        onSuccess={async () => {
          setDepositTarget(null);
          setDepositNotice(
            "Bukti setoran terkirim. Menunggu verifikasi admin sebelum dana dicairkan.",
          );
          await fetchAll();
        }}
      />
    </>
  );
}