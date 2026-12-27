"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ShieldCheck, UserCog } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getToken, saveAuth } from "@/lib/auth";
import TwoFactorModal from "@/components/common/TwoFactorModal";
import { VehicleType } from "@/components/courier/settings/CustomVehicleDropdown";
import { ProfileAvatarCard } from "@/components/courier/settings/ProfileAvatarCard";
import { CourierProfileForm } from "@/components/courier/settings/CourierProfileForm";
import { CourierSecurityTab } from "@/components/courier/settings/CourierSecurityTab";
import {
  DeleteAvatarModal,
  SuccessModal,
} from "@/components/courier/settings/SettingsModals";

const CourierLiveLocationCard = dynamic(
  () => import("@/components/courier/settings/CourierLiveLocationCard"),
  {
    ssr: false,
    loading: () => (
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-5 h-64 flex items-center justify-center text-xs text-courier-textsecondary animate-pulse">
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
    logistik_profile?: {
      company_name: string | null;
      vehicle_plate: string | null;
      vehicle_type?: string | null;
      lat?: number | string | null;
      lng?: number | string | null;
      alamat_posisi?: string | null;
      kecamatan?: string | null;
      kabupaten?: string | null;
      provinsi?: string | null;
    };
  };
}

export default function CourierSettings() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"profil" | "keamanan">("profil");
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("Mobil Pick-up");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarDeleting, setAvatarDeleting] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [alamatPosisi, setAlamatPosisi] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [provinsi, setProvinsi] = useState("");
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedVehicle = localStorage.getItem(
        "agrowaste_courier_vehicle_type",
      );
      if (savedVehicle === "Motor" || savedVehicle === "Mobil Pick-up") {
        setVehicleType(savedVehicle);
      }
    }

    apiFetch("/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: ProfileResponse | null) => {
        if (json?.success && json?.data) {
          const u = json.data;
          setFullName(u.name || "");
          setPhone(u.phone || "");
          setEmail(u.email || "");
          setAvatarUrl(u.avatar_url || "");
          if (u.logistik_profile) {
            const p = u.logistik_profile;
            setCompanyName(p.company_name || "");
            setVehiclePlate(p.vehicle_plate || "");
            setLat(p.lat ? String(p.lat) : "");
            setLng(p.lng ? String(p.lng) : "");
            setAlamatPosisi(p.alamat_posisi || "");
            setKecamatan(p.kecamatan || "");
            setKabupaten(p.kabupaten || "");
            setProvinsi(p.provinsi || "");
            if (
              p.vehicle_type === "Motor" ||
              p.vehicle_type === "Mobil Pick-up"
            ) {
              setVehicleType(p.vehicle_type);
            }
          }
        } else {
          setErrorMsg("Gagal memuat profil kurir.");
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
        setErrorMsg(json.message || "Gagal mengupload foto profil.");
      }
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server saat upload foto.");
    } finally {
      setAvatarUploading(false);
    }
  };

  const confirmAvatarDelete = async () => {
    setIsDeleteConfirmOpen(false);
    setAvatarDeleting(true);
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
      } else {
        setErrorMsg(json.message || "Gagal menghapus foto profil.");
      }
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server saat menghapus foto.");
    } finally {
      setAvatarDeleting(false);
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
        setLat(pos.coords.latitude.toFixed(7));
        setLng(pos.coords.longitude.toFixed(7));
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

    if (typeof window !== "undefined") {
      localStorage.setItem("agrowaste_courier_vehicle_type", vehicleType);
    }

    try {
      const res = await apiFetch("/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: fullName,
          email,
          phone,
          avatar_url: avatarUrl || null,
          company_name: companyName,
          vehicle_plate: vehiclePlate,
          vehicle_type: vehicleType,
          lat: lat ? Number(lat) : null,
          lng: lng ? Number(lng) : null,
          alamat_posisi: alamatPosisi || null,
          kecamatan: kecamatan || null,
          kabupaten: kabupaten || null,
          provinsi: provinsi || null,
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
      setErrorMsg("Terjadi kesalahan koneksi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center animate-pulse text-courier-textsecondary">
        Memuat form pengaturan profil...
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 sm:space-y-7 pb-20">
        {/* Header */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-courier-primary mb-1.5">
            Pengaturan Profil
          </h2>
          <p className="text-xs sm:text-sm text-courier-textsecondary">
            Kelola informasi pribadi, detail kendaraan, dan keamanan akun kamu.
          </p>
        </div>

        {/* Line Slide Menu */}
        <div className="border-b border-courier-hairline flex items-center gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("profil")}
            className={`relative inline-flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "profil"
                ? "text-courier-primary"
                : "text-courier-textsecondary hover:text-courier-textprimary"
            }`}
          >
            <UserCog className="w-4 h-4" />
            <span>Profil &amp; Kendaraan</span>
            {activeTab === "profil" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-courier-primary transition-all" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("keamanan")}
            className={`relative inline-flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "keamanan"
                ? "text-courier-primary"
                : "text-courier-textsecondary hover:text-courier-textprimary"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Keamanan &amp; 2FA</span>
            {activeTab === "keamanan" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-courier-primary transition-all" />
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
            <ProfileAvatarCard
              fullName={fullName}
              companyName={companyName}
              vehicleType={vehicleType}
              vehiclePlate={vehiclePlate}
              kabupaten={kabupaten}
              kecamatan={kecamatan}
              is2FAEnabled={is2FAEnabled}
              avatarUrl={avatarUrl}
              avatarUploading={avatarUploading}
              avatarDeleting={avatarDeleting}
              onUpload={handleAvatarUpload}
              onDelete={() => avatarUrl && setIsDeleteConfirmOpen(true)}
            />

            <CourierLiveLocationCard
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
              <CourierProfileForm
                fullName={fullName}
                setFullName={setFullName}
                phone={phone}
                setPhone={setPhone}
                email={email}
                setEmail={setEmail}
                companyName={companyName}
                setCompanyName={setCompanyName}
                vehiclePlate={vehiclePlate}
                setVehiclePlate={setVehiclePlate}
                vehicleType={vehicleType}
                setVehicleType={setVehicleType}
                lat={lat}
                setLat={setLat}
                lng={lng}
                setLng={setLng}
                kecamatan={kecamatan}
                setKecamatan={setKecamatan}
                kabupaten={kabupaten}
                setKabupaten={setKabupaten}
                provinsi={provinsi}
                setProvinsi={setProvinsi}
                isDetectingGps={isDetectingGps}
                onDetectGps={handleDetectGPS}
                submitting={submitting}
                onSubmit={handleSave}
              />
            ) : (
              <CourierSecurityTab
                is2FAEnabled={is2FAEnabled}
                onPasswordSuccess={() => setIsSuccessModalOpen(true)}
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

      <DeleteAvatarModal
        isOpen={isDeleteConfirmOpen}
        onCancel={() => setIsDeleteConfirmOpen(false)}
        onConfirm={confirmAvatarDelete}
      />

      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
      />

      <TwoFactorModal
        isOpen={is2FAModalOpen}
        userEmail={email || "kurir@agrowaste.id"}
        userName={fullName || "Mitra Logistik"}
        onClose={() => setIs2FAModalOpen(false)}
        onSuccess={() => {
          setIs2FAEnabled(true);
          setIsSuccessModalOpen(true);
        }}
      />
    </>
  );
}