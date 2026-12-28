"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ShieldCheck, UserCog } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getToken, saveAuth } from "@/lib/auth";
import TwoFactorModal from "@/components/common/TwoFactorModal";
import { SellerAvatarCard } from "@/components/seller/settings/SellerAvatarCard";
import { SellerProfileForm } from "@/components/seller/settings/SellerProfileForm";
import { SellerSecurityTab } from "@/components/seller/settings/SellerSecurityTab";
import {
  SellerDeleteAvatarModal,
  SellerSuccessModal,
} from "@/components/seller/settings/SellerSettingsModals";

const SellerLiveLocationCard = dynamic(
  () => import("@/components/seller/settings/SellerLiveLocationCard"),
  {
    ssr: false,
    loading: () => (
      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl p-5 h-64 flex items-center justify-center text-xs text-seller-textsecondary animate-pulse">
        Memuat live location...
      </div>
    ),
  },
);

interface ProfileResponse {
  success: boolean;
  data: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    role: string;
    peternak_profile?: {
      nama_kandang: string;
      deskripsi: string | null;
      provinsi: string;
      kabupaten: string;
      kecamatan: string;
      lat: string | number | null;
      lng: string | number | null;
      bank_account: string | null;
    };
  };
}

export default function SellerSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"profil" | "keamanan">("profil");
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);

  const [ownerName, setOwnerName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [provinsi, setProvinsi] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam === "keamanan" || tabParam === "profil") {
      setActiveTab(tabParam);
    }

    apiFetch("/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: ProfileResponse | null) => {
        if (json?.success && json?.data) {
          const u = json.data;
          setOwnerName(u.name || "");
          setEmail(u.email || "");
          setPhone(u.phone || "");
          setAvatarUrl(u.avatar_url || "");
          if (u.peternak_profile) {
            const p = u.peternak_profile;
            setFarmName(p.nama_kandang || "");
            setDescription(p.deskripsi || "");
            setProvinsi(p.provinsi || "");
            setKabupaten(p.kabupaten || "");
            setKecamatan(p.kecamatan || "");
            setLat(p.lat !== null && p.lat !== undefined ? String(p.lat) : "");
            setLng(p.lng !== null && p.lng !== undefined ? String(p.lng) : "");
            setBankAccount(p.bank_account || "");
          }
        } else {
          setErrorMsg("Gagal memuat profil.");
        }
      })
      .catch(() => setErrorMsg("Tidak dapat terhubung ke server."))
      .finally(() => setLoading(false));
  }, []);

  const handleAvatarUpload = async (file: File) => {
    setAvatarUploading(true);
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      const token = getToken();
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000"}/profile/avatar`,
        {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        },
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setAvatarUrl(json.data?.avatar_url ?? "");
      } else {
        setErrorMsg(json.message ?? "Gagal mengunggah foto.");
      }
    } catch {
      setErrorMsg("Gagal terhubung ke server saat upload foto.");
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleAvatarDelete = async () => {
    setAvatarUploading(true);
    setShowDeleteConfirm(false);
    try {
      const token = getToken();
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000"}/profile/avatar`,
        {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setAvatarUrl("");
      }
    } catch {
      // silent fail
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      alert("Browser Anda tidak mendukung Geolocation.");
      return;
    }
    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setIsDetectingGps(false);
      },
      (err) => {
        alert("Gagal mendeteksi lokasi GPS: " + err.message);
        setIsDetectingGps(false);
      },
      { enableHighAccuracy: true },
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch("/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: ownerName,
          email,
          phone,
          avatar_url: avatarUrl || null,
          nama_kandang: farmName,
          deskripsi: description || null,
          provinsi,
          kabupaten,
          kecamatan,
          lat: lat !== "" ? Number(lat) : null,
          lng: lng !== "" ? Number(lng) : null,
          bank_account: bankAccount || null,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        const token = getToken();
        if (token && json.data) {
          saveAuth(token, {
            id: json.data.id,
            name: json.data.name,
            email: json.data.email,
            role: json.data.role,
          });
        }
        setIsSuccessModalOpen(true);
      } else {
        setErrorMsg(json.message || "Gagal memperbarui profil.");
      }
    } catch {
      setErrorMsg("Terjadi kesalahan koneksi server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<boolean> => {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Semua kolom kata sandi wajib diisi.");
      return false;
    }
    if (newPassword.length < 8) {
      setPasswordError("Kata sandi baru minimal 8 karakter.");
      return false;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi baru tidak cocok.");
      return false;
    }

    setPasswordSubmitting(true);
    try {
      const res = await apiFetch("/profile/password", {
        method: "PUT",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setPasswordSuccess(json.message ?? "Kata sandi berhasil diperbarui.");
        return true;
      } else {
        setPasswordError(json.message ?? "Gagal memperbarui kata sandi.");
        return false;
      }
    } catch {
      setPasswordError("Tidak dapat terhubung ke server.");
      return false;
    } finally {
      setPasswordSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center animate-pulse text-seller-textsecondary">
        Memuat pengaturan profil peternakan...
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 sm:space-y-7 pb-20">
        {/* Header */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#33463B] mb-1.5">
            Pengaturan Profil
          </h2>
          <p className="text-xs sm:text-sm text-seller-textsecondary">
            Kelola informasi pribadi, detail peternakan, lokasi, dan keamanan
            akun kamu.
          </p>
        </div>

        {/* Line Slide Menu */}
        <div className="border-b border-seller-hairline flex items-center gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("profil")}
            className={`relative inline-flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "profil"
                ? "text-[#33463B]"
                : "text-seller-textsecondary hover:text-seller-textprimary"
            }`}
          >
            <UserCog className="w-4 h-4" />
            <span>Profil &amp; Peternakan</span>
            {activeTab === "profil" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#33463B] transition-all" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("keamanan")}
            className={`relative inline-flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "keamanan"
                ? "text-[#33463B]"
                : "text-seller-textsecondary hover:text-seller-textprimary"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Keamanan &amp; 2FA</span>
            {activeTab === "keamanan" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#33463B] transition-all" />
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Layout 2 Kolom Simetris & Sticky */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-6 space-y-5">
            <SellerAvatarCard
              ownerName={ownerName}
              farmName={farmName}
              kabupaten={kabupaten}
              kecamatan={kecamatan}
              is2FAEnabled={is2FAEnabled}
              avatarUrl={avatarUrl}
              avatarUploading={avatarUploading}
              onUpload={handleAvatarUpload}
              onDelete={() => avatarUrl && setShowDeleteConfirm(true)}
            />

            <SellerLiveLocationCard
              lat={lat}
              lng={lng}
              kecamatan={kecamatan}
              kabupaten={kabupaten}
              isDetectingGps={isDetectingGps}
              onDetectGps={handleDetectGPS}
            />
          </div>

          <div className="lg:col-span-8">
            {activeTab === "profil" ? (
              <SellerProfileForm
                ownerName={ownerName}
                setOwnerName={setOwnerName}
                farmName={farmName}
                setFarmName={setFarmName}
                description={description}
                setDescription={setDescription}
                bankAccount={bankAccount}
                setBankAccount={setBankAccount}
                email={email}
                setEmail={setEmail}
                phone={phone}
                setPhone={setPhone}
                provinsi={provinsi}
                setProvinsi={setProvinsi}
                kabupaten={kabupaten}
                setKabupaten={setKabupaten}
                kecamatan={kecamatan}
                setKecamatan={setKecamatan}
                lat={lat}
                setLat={setLat}
                lng={lng}
                setLng={setLng}
                isDetectingGps={isDetectingGps}
                onDetectGps={handleDetectGPS}
                submitting={submitting}
                onSubmit={handleSave}
              />
            ) : (
              <SellerSecurityTab
                is2FAEnabled={is2FAEnabled}
                passwordSubmitting={passwordSubmitting}
                passwordError={passwordError}
                passwordSuccess={passwordSuccess}
                onSavePassword={handleSavePassword}
                onToggle2FA={() =>
                  is2FAEnabled
                    ? setIs2FAEnabled(false)
                    : setIs2FAModalOpen(true)
                }
              />
            )}
          </div>
        </div>
      </div>

      <SellerDeleteAvatarModal
        isOpen={showDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={handleAvatarDelete}
      />

      <SellerSuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
      />

      <TwoFactorModal
        isOpen={is2FAModalOpen}
        userEmail={email || "peternak@agrowaste.id"}
        userName={ownerName || "Peternak AgroWaste"}
        onClose={() => setIs2FAModalOpen(false)}
        onSuccess={() => {
          setIs2FAEnabled(true);
          setIsSuccessModalOpen(true);
        }}
      />
    </>
  );
}