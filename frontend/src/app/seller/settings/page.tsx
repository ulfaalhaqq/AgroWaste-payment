"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { saveAuth, getToken } from "@/lib/auth";
import TwoFactorModal from "@/components/common/TwoFactorModal";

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

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"profil" | "lokasi" | "keamanan">(
    "profil",
  );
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
  const [lat, setLat] = useState<number | string>("");
  const [lng, setLng] = useState<number | string>("");
  const [bankAccount, setBankAccount] = useState("");

  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [mapInstance, setMapInstance] = useState<LeafletMap | null>(null);
  const [markerInstance, setMarkerInstance] = useState<LeafletMarker | null>(
    null,
  );

  // ---- Ubah Kata Sandi ----
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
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
            setFarmName(u.peternak_profile.nama_kandang || "");
            setDescription(u.peternak_profile.deskripsi || "");
            setProvinsi(u.peternak_profile.provinsi || "");
            setKabupaten(u.peternak_profile.kabupaten || "");
            setKecamatan(u.peternak_profile.kecamatan || "");
            setLat(
              u.peternak_profile.lat !== null &&
                u.peternak_profile.lat !== undefined
                ? u.peternak_profile.lat
                : "",
            );
            setLng(
              u.peternak_profile.lng !== null &&
                u.peternak_profile.lng !== undefined
                ? u.peternak_profile.lng
                : "",
            );
            setBankAccount(u.peternak_profile.bank_account || "");
          }
        } else {
          setErrorMsg("Gagal memuat profil.");
        }
      })
      .catch(() => {
        setErrorMsg("Tidak dapat terhubung ke server.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const cssId = "leaflet-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    const jsId = "leaflet-js";
    if (!document.getElementById(jsId)) {
      const script = document.createElement("script");
      script.id = jsId;
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = () => setLeafletLoaded(true);
      document.body.appendChild(script);
    } else {
      if (window.L) setLeafletLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!leafletLoaded || loading || activeTab !== "lokasi") return;
    const mapElement = document.getElementById("seller-gis-map");
    if (!mapElement) return;
    const L = window.L;
    if (!L) return;

    let initialLat = -7.8924;
    let initialLng = 112.6563;
    if (lat && lng) {
      initialLat = Number(lat);
      initialLng = Number(lng);
    }

    const map = L.map("seller-gis-map").setView([initialLat, initialLng], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    const marker = L.marker([initialLat, initialLng], {
      draggable: true,
    }).addTo(map);

    marker.on("dragend", () => {
      const position = marker.getLatLng();
      setLat(position.lat.toFixed(6));
      setLng(position.lng.toFixed(6));
    });

    map.on("click", (e: LeafletMouseEvent) => {
      const coords = e.latlng;
      marker.setLatLng(coords);
      setLat(coords.lat.toFixed(6));
      setLng(coords.lng.toFixed(6));
    });

    setMapInstance(map);
    setMarkerInstance(marker);

    return () => {
      map.remove();
    };
  }, [leafletLoaded, loading, activeTab]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (
      tabParam === "lokasi" ||
      tabParam === "keamanan" ||
      tabParam === "profil"
    ) {
      setActiveTab(tabParam);
    }
  }, []);

  const handleLatChange = (val: string) => {
    setLat(val);
    const num = Number(val);
    if (
      !isNaN(num) &&
      num >= -90 &&
      num <= 90 &&
      mapInstance &&
      markerInstance
    ) {
      markerInstance.setLatLng([num, markerInstance.getLatLng().lng]);
      mapInstance.panTo([num, markerInstance.getLatLng().lng]);
    }
  };

  const handleLngChange = (val: string) => {
    setLng(val);
    const num = Number(val);
    if (
      !isNaN(num) &&
      num >= -180 &&
      num <= 180 &&
      mapInstance &&
      markerInstance
    ) {
      markerInstance.setLatLng([markerInstance.getLatLng().lat, num]);
      mapInstance.panTo([markerInstance.getLatLng().lat, num]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const body = {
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
      };
      const res = await apiFetch("/profile", {
        method: "PUT",
        body: JSON.stringify(body),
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

  const handleSavePassword = async () => {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Semua kolom kata sandi wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi baru tidak cocok.");
      return;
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
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPasswordError(json.message ?? "Gagal memperbarui kata sandi.");
      }
    } catch {
      setPasswordError("Tidak dapat terhubung ke server.");
    } finally {
      setPasswordSubmitting(false);
    }
  };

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

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse pb-10">
        <div className="h-8 w-56 bg-[#EAE6E1] rounded"></div>
        <div className="h-10 w-full border-b border-seller-hairline"></div>
        <div className="h-72 bg-[#EAE6E1] rounded-2xl"></div>
      </div>
    );
  }

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(farmName || ownerName)}&background=3F4F44&color=fff&rounded=true`;

  const tabs: Array<{ key: "profil" | "lokasi" | "keamanan"; label: string }> =
    [
      { key: "profil", label: "Profil Peternakan" },
      { key: "lokasi", label: "Lokasi & Kontak" },
      { key: "keamanan", label: "Keamanan & 2FA" },
    ];

  return (
    <>
      <div className="space-y-6 animate-fade-in pb-10">
        {/* Header Halaman */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-seller-textprimary">
            Pengaturan Akun Saya
          </h2>
          <p className="text-xs sm:text-sm text-seller-textsecondary mt-1">
            Perbarui informasi profil peternakan, lokasi, dan keamanan akun
            Anda.
          </p>
        </div>

        {errorMsg && (
          <div className="px-4 py-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs sm:text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {/* Tab Navigasi Horizontal (Underline Bar) */}
        <div className="border-b border-seller-hairline overflow-x-auto">
          <nav
            aria-label="Menu Pengaturan Akun"
            className="flex items-center gap-6 sm:gap-8 min-w-max"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative pb-3.5 px-1 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap border-b-2 -mb-px cursor-pointer ${
                    isActive
                      ? "border-[#33463B] text-[#33463B]"
                      : "border-transparent text-seller-textsecondary hover:text-seller-textprimary"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Form Konten Utama */}
        <form
          onSubmit={handleSave}
          className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl p-5 sm:p-7"
        >
          {activeTab === "profil" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-seller-hairline pb-3.5">
                <h3 className="text-base sm:text-lg font-bold text-seller-textprimary">
                  Informasi Dasar
                </h3>
              </div>

              {/* Baris Atas: Avatar + Ringkasan Identitas */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                <div className="relative shrink-0 w-fit">
                  <div className="relative group w-20 h-20 rounded-full bg-seller-warmbg border border-seller-hairline overflow-hidden">
                    <img
                      src={avatarUrl || fallbackAvatar}
                      alt="Avatar"
                      className="w-full h-full object-cover rounded-full"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          fallbackAvatar;
                      }}
                    />
                    <label className="absolute inset-0 rounded-full flex flex-col items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                      {avatarUploading ? (
                        <svg
                          className="animate-spin w-4 h-4 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      )}
                      <span className="text-[9px] text-white font-bold mt-0.5">
                        {avatarUploading ? "Upload..." : "Ganti Foto"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/jpg,image/gif"
                        className="hidden"
                        disabled={avatarUploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAvatarUpload(file);
                        }}
                      />
                    </label>
                  </div>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md z-30 transition-colors cursor-pointer"
                      title="Hapus foto profil"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-seller-textprimary">
                    {ownerName || "Nama Peternak"}
                  </p>
                  <p className="text-xs text-seller-textsecondary mt-0.5">
                    {farmName || "Nama Peternakan"}
                  </p>
                  <p className="text-[11px] text-seller-textsecondary mt-1.5">
                    Klik foto untuk mengubah. Format: JPG, PNG, GIF. Maks 2MB.
                  </p>
                </div>
              </div>

              {/* Grid Kiri-Kanan Sejajar */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                      Nama Pemilik *
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                      Nama Peternakan *
                    </label>
                    <input
                      type="text"
                      required
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                      Deskripsi Singkat
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Ceritakan tentang peternakan Anda..."
                      className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                      Nomor Rekening Penjual
                    </label>
                    <input
                      type="text"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      placeholder="Contoh: BCA 1234567890 a.n. Budi"
                      className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary"
                    />
                    <p className="text-[11px] text-seller-textsecondary mt-1">
                      Digunakan untuk menerima pembayaran manual dari pembeli.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "lokasi" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-seller-hairline pb-3.5">
                <h3 className="text-base sm:text-lg font-bold text-seller-textprimary">
                  Lokasi & Kontak
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    Provinsi *
                  </label>
                  <input
                    type="text"
                    required
                    value={provinsi}
                    onChange={(e) => setProvinsi(e.target.value)}
                    className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    Kabupaten/Kota *
                  </label>
                  <input
                    type="text"
                    required
                    value={kabupaten}
                    onChange={(e) => setKabupaten(e.target.value)}
                    className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    Kecamatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={kecamatan}
                    onChange={(e) => setKecamatan(e.target.value)}
                    className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary font-tabular focus:outline-none focus:ring-1 focus:ring-seller-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    No. Handphone *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary font-tabular focus:outline-none focus:ring-1 focus:ring-seller-primary"
                  />
                </div>
              </div>

              <div className="pt-5 border-t border-seller-hairline">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-5 space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-seller-textprimary mb-1">
                        Koordinat Titik Lokasi GIS Peternakan
                      </h4>
                      <p className="text-xs text-seller-textsecondary leading-relaxed">
                        Geser pin pada peta di samping atau klik lokasi mana pun
                        untuk mengubah koordinat secara instan.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!navigator.geolocation) {
                          alert("Browser Anda tidak mendukung Geolocation.");
                          return;
                        }
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            const newLat = pos.coords.latitude.toFixed(6);
                            const newLng = pos.coords.longitude.toFixed(6);
                            setLat(newLat);
                            setLng(newLng);
                            if (mapInstance && markerInstance) {
                              const latNum = Number(newLat);
                              const lngNum = Number(newLng);
                              markerInstance.setLatLng([latNum, lngNum]);
                              mapInstance.setView([latNum, lngNum], 16);
                            }
                          },
                          (err) =>
                            alert("Gagal mendeteksi lokasi: " + err.message),
                          { enableHighAccuracy: true },
                        );
                      }}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-[#33463B] hover:bg-[#25352c] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Gunakan Lokasi Saya
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-seller-textsecondary mb-1">
                          Latitude (Lintang)
                        </label>
                        <input
                          type="text"
                          value={lat}
                          onChange={(e) => handleLatChange(e.target.value)}
                          readOnly
                          className="w-full px-3.5 py-2 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary font-tabular focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-seller-textsecondary mb-1">
                          Longitude (Bujur)
                        </label>
                        <input
                          type="text"
                          value={lng}
                          onChange={(e) => handleLngChange(e.target.value)}
                          readOnly
                          className="w-full px-3.5 py-2 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm text-seller-textprimary font-tabular focus:outline-none"
                        />
                      </div>
                    </div>

                    <p className="text-[11px] text-seller-textsecondary">
                      * Koordinat dibaca mitra kurir untuk merencanakan rute
                      pengiriman dan penjemputan limbah.
                    </p>
                  </div>

                  <div className="lg:col-span-7 w-full h-72 rounded-xl overflow-hidden border border-seller-hairline relative">
                    {leafletLoaded ? (
                      <div id="seller-gis-map" className="w-full h-full z-0" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-seller-warmbg text-seller-textsecondary text-xs animate-pulse">
                        Memuat Peta...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "keamanan" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-seller-hairline pb-3.5">
                <h3 className="text-base sm:text-lg font-bold text-seller-textprimary">
                  Ubah Kata Sandi
                </h3>
              </div>

              {passwordError && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
                  {passwordError}
                </div>
              )}
              {passwordSuccess && (
                <div className="px-4 py-3 bg-seller-primary-light border border-seller-primary/20 rounded-xl text-xs text-seller-primary font-semibold">
                  {passwordSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    Kata Sandi Sekarang
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#5E9B71] text-seller-textprimary [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      aria-label={
                        showCurrentPassword
                          ? "Sembunyikan kata sandi sekarang"
                          : "Tampilkan kata sandi sekarang"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-seller-textsecondary hover:text-seller-textprimary transition-colors cursor-pointer"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    Kata Sandi Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#5E9B71] text-seller-textprimary [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword
                          ? "Sembunyikan kata sandi baru"
                          : "Tampilkan kata sandi baru"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-seller-textsecondary hover:text-seller-textprimary transition-colors cursor-pointer"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                    Ulangi Sandi Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-seller-warmbg border border-seller-hairline rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#5E9B71] text-seller-textprimary [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Sembunyikan konfirmasi kata sandi baru"
                          : "Tampilkan konfirmasi kata sandi baru"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-seller-textsecondary hover:text-seller-textprimary transition-colors cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSavePassword}
                  disabled={passwordSubmitting}
                  className="px-5 py-2.5 bg-[#33463B] hover:bg-[#25352c] text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {passwordSubmitting ? "Menyimpan..." : "Perbarui Sandi"}
                </button>
              </div>

              <div className="pt-5 border-t border-seller-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-sm sm:text-base font-bold text-seller-textprimary">
                      Autentikasi Dua Langkah (2FA)
                    </h4>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md font-tabular uppercase tracking-wider ${
                        is2FAEnabled
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {is2FAEnabled ? "AKTIF" : "NONAKTIF"}
                    </span>
                  </div>
                  <p className="text-xs text-seller-textsecondary mt-1">
                    Tambahkan lapisan keamanan ekstra saat masuk ke akun toko
                    peternakan Anda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (is2FAEnabled) {
                      setIs2FAEnabled(false);
                    } else {
                      setIs2FAModalOpen(true);
                    }
                  }}
                  className="px-4 py-2 bg-seller-warmbg hover:bg-seller-hairline text-seller-textprimary font-bold text-xs rounded-xl transition-all border border-seller-hairline shrink-0 cursor-pointer"
                >
                  {is2FAEnabled ? "Nonaktifkan 2FA" : "Aktifkan 2FA (Scan QR)"}
                </button>
              </div>
            </div>
          )}

          <TwoFactorModal
            isOpen={is2FAModalOpen}
            userEmail={email || "peternak@agrowaste.id"}
            userName={ownerName || "Peternak AgroWaste"}
            onClose={() => setIs2FAModalOpen(false)}
            onSuccess={() => {
              setIs2FAEnabled(true);
            }}
          />

          {activeTab !== "keamanan" && (
            <div className="mt-7 pt-5 border-t border-seller-hairline flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-[#33463B] text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-[#25352c] transition-colors disabled:opacity-60 flex items-center gap-2 cursor-pointer"
              >
                {submitting && (
                  <svg
                    className="w-4 h-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      strokeWidth="3"
                      strokeOpacity="0.25"
                    />
                    <path
                      d="M12 2a10 10 0 0 1 10 10"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                {submitting ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Pop-up Hapus Foto (melayang tanpa latar gelap/blur) */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
          <div className="bg-seller-surfacewhite w-full max-w-sm rounded-3xl border border-seller-hairline overflow-hidden p-8 text-center space-y-4 animate-fade-in shadow-2xl pointer-events-auto">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-seller-textprimary">
                Hapus Foto Profil?
              </h3>
              <p className="text-sm text-seller-textsecondary mt-2">
                Foto profil Anda akan dihapus dan diganti dengan avatar default.
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 bg-seller-warmbg hover:bg-seller-hairline text-seller-textprimary rounded-xl text-sm font-bold transition-colors border border-seller-hairline cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAvatarDelete}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold transition-colors cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop-up Sukses Simpan (melayang tanpa latar gelap/blur) */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
          <div className="bg-seller-surfacewhite w-full max-w-sm rounded-3xl border border-seller-hairline overflow-hidden p-8 text-center space-y-4 animate-fade-in shadow-2xl pointer-events-auto">
            <div className="w-16 h-16 bg-seller-primary-light text-seller-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-seller-textprimary">
                Berhasil Disimpan
              </h3>
              <p className="text-sm text-seller-textsecondary mt-2">
                Perubahan profil peternakan Anda telah berhasil diperbarui di
                server dan lokal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSuccessModalOpen(false)}
              className="w-full mt-6 py-3 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-xl text-sm font-bold transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
