"use client";

import { useEffect, useState, useMemo, type ChangeEvent } from "react";
import Link from "next/link";
import { ChevronDown, MapPin } from "lucide-react";
import { apiFetch, getProductImageUrl } from "@/lib/api";
import { getUser } from "@/lib/auth";

const PRODUCTS_PER_PAGE = 10;

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ProductMedia {
  id: string;
  original_url?: string;
  url?: string;
}

interface SellerLocation {
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  lat: string | number | null;
  lng: string | number | null;
}

interface ProfileResponse {
  success: boolean;
  data?: {
    peternak_profile?: {
      provinsi?: string | null;
      kabupaten?: string | null;
      kecamatan?: string | null;
      lat?: string | number | null;
      lng?: string | number | null;
    } | null;
  };
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string;
  unit: string;
  stock_kg: string;
  min_order_kg: string;
  jenis_ternak: string;
  kondisi: string | null;
  status: string;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  lat?: string | number | null;
  lng?: string | number | null;
  image_url?: string | null;
  image_urls?: string[];
  media?: ProductMedia[];
  category?: { id: string; name: string };
  peternak_profile?: { user_id: string; nama_peternakan: string };
}

type FormMode = "add" | "edit";

interface ProductForm {
  name: string;
  category_id: string;
  jenis_ternak: string;
  kondisi: string;
  price: string;
  stock_kg: string;
  min_order_kg: string;
  description: string;
}

const EMPTY_FORM: ProductForm = {
  name: "",
  category_id: "",
  jenis_ternak: "sapi",
  kondisi: "",
  price: "",
  stock_kg: "",
  min_order_kg: "1",
  description: "",
};

const EMPTY_LOCATION: SellerLocation = {
  provinsi: "",
  kabupaten: "",
  kecamatan: "",
  lat: null,
  lng: null,
};

const JENIS_OPTIONS = ["sapi", "kambing", "ayam"];

const CATEGORY_PALETTE = [
  "bg-emerald-100 text-emerald-800 border border-emerald-200/80",
  "bg-amber-100 text-amber-800 border border-amber-200/80",
  "bg-sky-100 text-sky-800 border border-sky-200/80",
  "bg-purple-100 text-purple-800 border border-purple-200/80",
  "bg-orange-100 text-orange-800 border border-orange-200/80",
  "bg-teal-100 text-teal-800 border border-teal-200/80",
];

function categoryBadgeClass(name?: string) {
  if (!name) {
    return "bg-[#EAE6E1] text-seller-textsecondary border border-transparent";
  }
  const normalized = name.toLowerCase();
  if (normalized.includes("padat")) {
    return "bg-amber-100 text-amber-800 border border-amber-200/80";
  }
  if (normalized.includes("cair") || normalized.includes("urin")) {
    return "bg-sky-100 text-sky-800 border border-sky-200/80";
  }
  if (normalized.includes("kompos") || normalized.includes("pupuk")) {
    return "bg-emerald-100 text-emerald-800 border border-emerald-200/80";
  }
  if (normalized.includes("biogas") || normalized.includes("energi")) {
    return "bg-purple-100 text-purple-800 border border-purple-200/80";
  }

  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_PALETTE[Math.abs(hash) % CATEGORY_PALETTE.length];
}

function formatRupiah(n: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n));
}

function statusInfo(s: string) {
  switch (s) {
    case "aktif":
      return {
        label: "AKTIF",
        color: "text-seller-semgreen",
        dot: "bg-seller-semgreen",
      };
    case "pending":
    case "menunggu_review":
      return {
        label: "MENUNGGU",
        color: "text-amber-600",
        dot: "bg-amber-500",
      };
    case "ditolak":
      return {
        label: "DITOLAK",
        color: "text-seller-semred",
        dot: "bg-seller-semred",
      };
    default:
      return {
        label: s.toUpperCase(),
        color: "text-seller-textsecondary",
        dot: "bg-seller-textsecondary",
      };
  }
}

function getGallery(p: Product): string[] {
  const fromMedia = (p.media ?? [])
    .map((m) => m.original_url || m.url || "")
    .filter(Boolean);
  if (fromMedia.length > 0) return fromMedia;
  if (p.image_urls && p.image_urls.length > 0) {
    return p.image_urls.filter(Boolean);
  }
  return p.image_url ? [p.image_url] : [];
}

function prettyCategory(name?: string) {
  return (name ?? "—")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface SellerOrder {
  id: string;
  status: string;
  product_id?: string;
  product?: { id: string; name: string };
  quantity_kg?: string | number;
  berat_kg?: string | number;
  items?: Array<{
    product_id?: string;
    quantity_kg?: string | number;
    product?: { id: string; name: string };
  }>;
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [sellerLocation, setSellerLocation] =
    useState<SellerLocation>(EMPTY_LOCATION);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("add");
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitLabel, setSubmitLabel] = useState("Menyimpan...");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [addedPopupOpen, setAddedPopupOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [editProductMedia, setEditProductMedia] = useState<ProductMedia[]>([]);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [addQty, setAddQty] = useState<string>("50");
  const [restocking, setRestocking] = useState(false);
  const [restockError, setRestockError] = useState<string | null>(null);

  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [viewImageIdx, setViewImageIdx] = useState(0);

  const myId = getUser()?.id;

  const openView = (p: Product) => {
    setViewProduct(p);
    setViewImageIdx(0);
  };

  const handleOpenRestock = (product: Product) => {
    setRestockProduct(product);
    setAddQty("50");
    setRestockError(null);
  };

  const handleSaveRestock = async () => {
    if (!restockProduct) return;
    const added = Number(addQty);
    if (isNaN(added) || added <= 0) {
      setRestockError("Masukkan jumlah stok yang valid (lebih dari 0).");
      return;
    }

    setRestocking(true);
    setRestockError(null);

    try {
      const currentStock = Number(restockProduct.stock_kg || 0);
      const newStock = currentStock + added;

      const res = await apiFetch(`/products/${restockProduct.id}`, {
        method: "PUT",
        body: JSON.stringify({ stock_kg: String(newStock) }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === restockProduct.id
              ? { ...p, stock_kg: String(newStock) }
              : p,
          ),
        );
        setRestockProduct(null);
      } else {
        setRestockError(json.message ?? "Gagal menambah stok.");
      }
    } catch {
      setRestockError("Terjadi kesalahan jaringan.");
    } finally {
      setRestocking(false);
    }
  };

  useEffect(() => {
    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
        .then((r) => r.json())
        .catch(() => ({ data: [] })),
      apiFetch("/seller/products")
        .then((r) => (r.ok ? r.json() : { data: [] }))
        .catch(() => ({ data: [] })),
      apiFetch("/orders")
        .then((r) => (r.ok ? r.json() : { data: [] }))
        .catch(() => ({ data: [] })),
      apiFetch("/profile")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([catRes, prodRes, ordRes, profRes]) => {
      setCategories(catRes.data ?? []);
      setProducts(prodRes.data ?? []);
      setOrders(ordRes.data ?? []);

      const profJson = profRes as ProfileResponse | null;
      const peternak = profJson?.success
        ? profJson.data?.peternak_profile
        : null;
      if (peternak) {
        setSellerLocation({
          provinsi: peternak.provinsi || "",
          kabupaten: peternak.kabupaten || "",
          kecamatan: peternak.kecamatan || "",
          lat:
            peternak.lat !== null && peternak.lat !== undefined
              ? peternak.lat
              : null,
          lng:
            peternak.lng !== null && peternak.lng !== undefined
              ? peternak.lng
              : null,
        });
      }

      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getEffectiveStock = (p: Product) => {
    const baseStock = Number(p.stock_kg || 0);
    const confirmedOrders = orders.filter((o) =>
      ["dikonfirmasi", "dikirim", "selesai"].includes(o.status),
    );
    let orderedQty = 0;

    confirmedOrders.forEach((o) => {
      if (o.items && Array.isArray(o.items)) {
        o.items.forEach((item) => {
          if (item.product?.id === p.id || item.product_id === p.id) {
            orderedQty += Number(item.quantity_kg || 0);
          }
        });
      } else if (o.product?.id === p.id || o.product_id === p.id) {
        orderedQty += Number(o.quantity_kg || o.berat_kg || 0);
      }
    });

    return Math.max(0, baseStock - orderedQty);
  };

  const visible = useMemo(
    () =>
      products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, search],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, products.length]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PRODUCTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PRODUCTS_PER_PAGE;
    return visible.slice(start, start + PRODUCTS_PER_PAGE);
  }, [visible, safePage]);

  const totalStock = useMemo(
    () => products.reduce((a, p) => a + getEffectiveStock(p), 0),
    [products, orders],
  );

  const totalValue = useMemo(
    () =>
      products.reduce((a, p) => a + Number(p.price) * getEffectiveStock(p), 0),
    [products, orders],
  );

  const clearImages = () => {
    setImagePreviews((prev) => {
      prev.forEach(URL.revokeObjectURL);
      return [];
    });
    setImages([]);
    setFileError(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const files = Array.from(e.target.files ?? []);
    const combined = [...images, ...files];
    const existingCount = formMode === "edit" ? editProductMedia.length : 0;

    if (existingCount + combined.length > 3) {
      setFileError("Maksimal 3 gambar per produk.");
      e.target.value = "";
      return;
    }
    for (const f of files) {
      if (!["image/jpeg", "image/jpg", "image/png"].includes(f.type)) {
        setFileError("Hanya format JPG/JPEG/PNG yang diizinkan.");
        e.target.value = "";
        return;
      }
      if (f.size > 2 * 1024 * 1024) {
        setFileError(`File "${f.name}" melebihi batas 2MB.`);
        e.target.value = "";
        return;
      }
    }
    const newPreviews = files.map((f) => URL.createObjectURL(f));
    setImages(combined);
    setImagePreviews((prev) => [...prev, ...newPreviews]);
    e.target.value = "";
  };

  const removeImage = (idx: number) => {
    URL.revokeObjectURL(imagePreviews[idx]);
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const openAdd = () => {
    setFormMode("add");
    setForm(EMPTY_FORM);
    setEditId(null);
    setEditProductMedia([]);
    setFormError(null);
    setFormSuccess(null);
    clearImages();
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setFormMode("edit");
    setForm({
      name: p.name,
      category_id: p.category?.id ?? "",
      jenis_ternak: p.jenis_ternak,
      kondisi: p.kondisi ?? "",
      price: p.price,
      stock_kg: p.stock_kg,
      min_order_kg: p.min_order_kg,
      description: p.description ?? "",
    });
    setEditId(p.id);
    setEditProductMedia(p.media ?? []);
    setFormError(null);
    setFormSuccess(null);
    clearImages();
    setModalOpen(true);
  };

  const handleDeleteImage = async (mediaId: string) => {
    if (!editId) return;
    if (!confirm("Hapus gambar ini? Tindakan ini tidak bisa dibatalkan."))
      return;
    setDeletingImageId(mediaId);
    setFormError(null);
    try {
      const res = await apiFetch(`/products/${editId}/images/${mediaId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        const updatedMedia = editProductMedia.filter((m) => m.id !== mediaId);
        setEditProductMedia(updatedMedia);
        setProducts((prev) =>
          prev.map((p) =>
            p.id !== editId
              ? p
              : {
                  ...p,
                  media: updatedMedia,
                  image_url:
                    updatedMedia.length > 0
                      ? updatedMedia[0].original_url ||
                        updatedMedia[0].url ||
                        null
                      : null,
                  image_urls: updatedMedia
                    .map((m) => m.original_url || m.url || "")
                    .filter(Boolean),
                },
          ),
        );
      } else {
        setFormError(json.message ?? "Gagal menghapus gambar.");
      }
    } catch {
      setFormError("Tidak dapat terhubung ke server.");
    } finally {
      setDeletingImageId(null);
    }
  };

  const handleSubmit = async () => {
    setFormError(null);
    if (!form.name || !form.category_id || !form.price || !form.stock_kg) {
      setFormError("Nama, kategori, harga, dan stok wajib diisi.");
      return;
    }

    const latNum =
      sellerLocation.lat !== null &&
      sellerLocation.lat !== "" &&
      !isNaN(Number(sellerLocation.lat))
        ? Number(sellerLocation.lat)
        : null;
    const lngNum =
      sellerLocation.lng !== null &&
      sellerLocation.lng !== "" &&
      !isNaN(Number(sellerLocation.lng))
        ? Number(sellerLocation.lng)
        : null;

    setSubmitting(true);
    setSubmitLabel(formMode === "add" ? "Membuat produk..." : "Menyimpan...");
    try {
      const body: Record<string, unknown> = {
        name: form.name,
        category_id: form.category_id,
        jenis_ternak: form.jenis_ternak,
        kondisi: form.kondisi || null,
        price: Number(form.price),
        stock_kg: Number(form.stock_kg),
        min_order_kg: Number(form.min_order_kg) || 1,
        description: form.description || null,
        provinsi: sellerLocation.provinsi || null,
        kabupaten: sellerLocation.kabupaten || null,
        kecamatan: sellerLocation.kecamatan || null,
        lat: latNum,
        lng: lngNum,
      };

      const res =
        formMode === "add"
          ? await apiFetch("/products", {
              method: "POST",
              body: JSON.stringify(body),
            })
          : await apiFetch(`/products/${editId}`, {
              method: "PUT",
              body: JSON.stringify(body),
            });
      const json = await res.json();

      if (!res.ok || !json.success) {
        const msg =
          json.message ??
          (json.errors
            ? Object.values(json.errors).flat().join(" ")
            : "Gagal menyimpan produk.");
        setFormError(String(msg));
        return;
      }

      let uploadedProductData: Product | null = null;

      if (images.length > 0) {
        setSubmitLabel("Mengunggah gambar...");
        const productId = formMode === "add" ? json.data.id : editId;
        try {
          const fd = new FormData();
          images.forEach((f) => fd.append("images[]", f));
          const imgRes = await apiFetch(`/products/${productId}/images`, {
            method: "POST",
            body: fd,
          });
          const imgJson = await imgRes.json();
          if (imgRes.ok && imgJson.success && imgJson.data) {
            uploadedProductData = imgJson.data;
          }
        } catch {
          // Abaikan error upload gambar agar produk tetap tampil dan notifikasi muncul
        }
      }

      const cat = categories.find((c) => c.id === form.category_id);
      const mergedResponse = {
        ...(json.data ?? {}),
        ...(uploadedProductData ?? {}),
      };

      if (formMode === "add") {
        const newProduct: Product = {
          ...mergedResponse,
          name: mergedResponse.name || form.name,
          category: cat
            ? { id: cat.id, name: cat.name }
            : mergedResponse.category,
          provinsi: mergedResponse.provinsi || sellerLocation.provinsi,
          kabupaten: mergedResponse.kabupaten || sellerLocation.kabupaten,
          kecamatan: mergedResponse.kecamatan || sellerLocation.kecamatan,
          lat: mergedResponse.lat ?? latNum,
          lng: mergedResponse.lng ?? lngNum,
          status: mergedResponse.status || "pending",
          peternak_profile: { user_id: myId ?? "", nama_peternakan: "" },
        };
        setProducts((prev) => [newProduct, ...prev]);
        setModalOpen(false);
        setFormSuccess(null);
        clearImages();
        setAddedPopupOpen(true);
      } else {
        setProducts((prev) =>
          prev.map((p) => {
            if (p.id !== editId) return p;
            if (uploadedProductData) {
              return {
                ...p,
                ...uploadedProductData,
                provinsi:
                  uploadedProductData.provinsi || sellerLocation.provinsi,
                kabupaten:
                  uploadedProductData.kabupaten || sellerLocation.kabupaten,
                kecamatan:
                  uploadedProductData.kecamatan || sellerLocation.kecamatan,
                lat: uploadedProductData.lat ?? latNum,
                lng: uploadedProductData.lng ?? lngNum,
              };
            }
            return {
              ...p,
              name: form.name,
              category_id: form.category_id,
              category: cat ? { id: cat.id, name: cat.name } : p.category,
              jenis_ternak: form.jenis_ternak,
              kondisi: form.kondisi || null,
              price: form.price,
              stock_kg: form.stock_kg,
              min_order_kg: form.min_order_kg,
              description: form.description || null,
              provinsi: sellerLocation.provinsi,
              kabupaten: sellerLocation.kabupaten,
              kecamatan: sellerLocation.kecamatan,
              lat: latNum,
              lng: lngNum,
            };
          }),
        );
        setFormSuccess("Produk berhasil diperbarui.");
        setModalOpen(false);
        setFormSuccess(null);
        clearImages();
      }
    } catch {
      setFormError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteModal = (product: Product) => {
    setDeleteError(null);
    setDeleteTarget(product);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleting(id);
    setDeleteError(null);
    try {
      const res = await apiFetch(`/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setDeleteTarget(null);
      } else {
        const json = await res.json().catch(() => null);
        setDeleteError(json?.message ?? "Gagal menghapus produk.");
      }
    } catch {
      setDeleteError("Tidak dapat terhubung ke server.");
    } finally {
      setDeleting(null);
    }
  };

  const field = (
    key: keyof ProductForm,
    label: string,
    type = "text",
    placeholder = "",
  ) => (
    <div>
      <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
      />
    </div>
  );

  const formattedSellerAddress = [
    sellerLocation.kecamatan,
    sellerLocation.kabupaten,
    sellerLocation.provinsi,
  ]
    .filter(Boolean)
    .join(", ");

  const hasSellerCoords =
    sellerLocation.lat !== null &&
    sellerLocation.lat !== "" &&
    sellerLocation.lng !== null &&
    sellerLocation.lng !== "";

  return (
    <>
      <div className="space-y-6 animate-fade-in pb-10">
        {/* Header */}
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-seller-textprimary mb-1">
            Manajemen Inventaris
          </h2>
          <p className="text-sm text-seller-textsecondary">
            Kelola ketersediaan limbah organik peternakan Anda.
          </p>
        </div>

        {/* Stats KPI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-seller-surfacewhite border border-seller-hairline p-5 rounded-2xl">
            <div className="text-seller-primary mb-4">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-seller-textsecondary block mb-1">
              Total Produk
            </span>
            <h3 className="text-xl font-bold text-seller-textprimary font-tabular">
              {loading ? "..." : `${products.length} Produk`}
            </h3>
          </div>

          <div className="bg-seller-surfacewhite border border-seller-hairline p-5 rounded-2xl">
            <div className="text-amber-600 mb-4">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-seller-textsecondary block mb-1">
              Stok Tersedia
            </span>
            <h3 className="text-xl font-bold text-seller-textprimary font-tabular">
              {loading ? "..." : `${totalStock.toLocaleString("id-ID")} kg`}
            </h3>
          </div>

          <div className="bg-seller-surfacewhite border border-seller-hairline p-5 rounded-2xl">
            <div className="text-blue-600 mb-4">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-seller-textsecondary block mb-1">
              Nilai Inventaris
            </span>
            <h3 className="text-xl font-bold text-seller-textprimary font-tabular">
              {loading ? "..." : formatRupiah(totalValue)}
            </h3>
          </div>

          <div className="bg-seller-primary p-5 rounded-2xl text-white shadow-lg shadow-seller-primary/20">
            <div className="text-white mb-4">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-white/90 block mb-1">
              Produk Aktif
            </span>
            <h3 className="text-xl font-bold text-white font-tabular">
              {loading
                ? "..."
                : `${products.filter((p) => p.status === "aktif").length} Aktif`}
            </h3>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 border-b border-seller-hairline flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="relative w-full md:w-64">
              <svg
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-seller-textsecondary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama produk..."
                className="w-full pl-9 pr-4 py-2 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs focus:outline-none focus:ring-1 focus:ring-seller-primary"
              />
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-xl text-xs font-bold transition-colors w-full md:w-auto justify-center"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Tambah Produk
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#F9F8F6] text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider border-b border-seller-hairline">
                <tr>
                  <th className="pl-6 pr-3 py-4 w-16 text-center">No</th>
                  <th className="px-6 py-4">Detail Produk</th>
                  <th className="px-6 py-4">Kategori</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Stok</th>
                  <th className="px-6 py-4">Harga</th>
                  <th className="px-6 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-seller-hairline bg-white">
                {loading && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-seller-textsecondary text-xs animate-pulse"
                    >
                      Memuat produk...
                    </td>
                  </tr>
                )}
                {!loading && visible.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-seller-textsecondary text-xs"
                    >
                      {search
                        ? "Tidak ada produk yang cocok."
                        : 'Belum ada produk. Klik "Tambah Produk" untuk mulai.'}
                    </td>
                  </tr>
                )}
                {!loading &&
                  paginatedProducts.map((p, index) => {
                    const rowNumber =
                      (safePage - 1) * PRODUCTS_PER_PAGE + index + 1;
                    const { label, color, dot } = statusInfo(p.status);
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-seller-warmbg/30 transition-colors"
                      >
                        <td className="pl-6 pr-3 py-4 text-xs font-bold text-seller-textsecondary font-tabular text-center">
                          {rowNumber}
                        </td>
                        <td className="px-6 py-4">
                          <div
                            className="flex items-center gap-4 cursor-pointer"
                            onClick={() => openView(p)}
                            title="Lihat detail produk"
                          >
                            <div className="w-10 h-10 rounded overflow-hidden bg-[#EAE6E1] flex items-center justify-center shrink-0 relative">
                              {p.image_url && (
                                <img
                                  src={getProductImageUrl(p.image_url)}
                                  alt={p.name}
                                  className="absolute inset-0 w-full h-full object-cover"
                                  onError={(e) => {
                                    (
                                      e.currentTarget as HTMLImageElement
                                    ).style.display = "none";
                                  }}
                                />
                              )}
                              <span className="text-[10px] font-bold text-seller-textsecondary">
                                IMG
                              </span>
                            </div>
                            <div>
                              <div className="font-bold text-seller-textprimary text-sm">
                                {p.name}
                              </div>
                              <div className="text-[10px] text-seller-textsecondary mt-0.5 uppercase tracking-wider">
                                {p.jenis_ternak}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${categoryBadgeClass(p.category?.name)}`}
                          >
                            {prettyCategory(p.category?.name)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div
                            className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wider ${color}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${dot}`}
                            />
                            {label}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-seller-textprimary">
                          {getEffectiveStock(p).toLocaleString("id-ID")}{" "}
                          <span className="text-[10px] text-seller-textsecondary font-normal">
                            kg
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-seller-semgreen">
                            {formatRupiah(p.price)}
                          </div>
                          <div className="text-[10px] text-seller-textsecondary">
                            / {p.unit}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openView(p)}
                              className="p-1.5 text-seller-textsecondary hover:text-seller-primary hover:bg-gray-100 rounded-lg transition-colors"
                              title="Lihat Detail Produk"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenRestock(p)}
                              className="px-2 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
                              title="Tambah Stok"
                            >
                              + Stok
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              className="p-1.5 text-seller-textsecondary hover:text-seller-primary hover:bg-gray-100 rounded-lg transition-colors"
                              title="Edit Produk"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(p)}
                              disabled={deleting === p.id}
                              className="p-1.5 text-seller-textsecondary hover:text-seller-semred hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                              title="Hapus Produk"
                            >
                              <svg
                                className="w-4 h-4"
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
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && visible.length > PRODUCTS_PER_PAGE && (
            <div className="px-6 py-4 border-t border-seller-hairline flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-seller-textsecondary">
              <span>
                Menampilkan {(safePage - 1) * PRODUCTS_PER_PAGE + 1}–
                {Math.min(safePage * PRODUCTS_PER_PAGE, visible.length)} dari{" "}
                {visible.length} produk
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="px-3 py-1.5 rounded-lg border border-seller-hairline font-semibold hover:bg-seller-warmbg disabled:opacity-40 disabled:pointer-events-none"
                >
                  Sebelumnya
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-lg font-bold font-tabular transition-colors ${
                        page === safePage
                          ? "bg-seller-primary text-white"
                          : "border border-seller-hairline hover:bg-seller-warmbg"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage >= totalPages}
                  className="px-3 py-1.5 rounded-lg border border-seller-hairline font-semibold hover:bg-seller-warmbg disabled:opacity-40 disabled:pointer-events-none"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-seller-textprimary">
                {formMode === "add" ? "Tambah Produk Baru" : "Edit Produk"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-seller-textsecondary hover:text-seller-textprimary text-sm"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-seller-semred">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-seller-semgreen font-semibold">
                {formSuccess}
              </div>
            )}

            <div className="space-y-3">
              {field(
                "name",
                "Nama Produk *",
                "text",
                "Kotoran Sapi Fermentasi",
              )}

              <div>
                <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                  Kategori *
                </label>
                <div className="relative">
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category_id: e.target.value }))
                    }
                    className="w-full appearance-none pl-3 pr-9 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
                  >
                    <option value="">-- Pilih Kategori --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (ch) => ch.toUpperCase())}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-seller-textsecondary pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                    Jenis Ternak *
                  </label>
                  <div className="relative">
                    <select
                      value={form.jenis_ternak}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, jenis_ternak: e.target.value }))
                      }
                      className="w-full appearance-none pl-3 pr-9 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
                    >
                      {JENIS_OPTIONS.map((j) => (
                        <option key={j} value={j}>
                          {j.charAt(0).toUpperCase() + j.slice(1)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-seller-textsecondary pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                {field("kondisi", "Kondisi", "text", "fermentasi")}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {field("price", "Harga / kg *", "number", "2500")}
                {field("stock_kg", "Stok (kg) *", "number", "500")}
                {field("min_order_kg", "Min Order (kg)", "number", "10")}
              </div>

              <div>
                <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                  Foto Produk (Maks 3 gambar, JPG/PNG, maks 2MB)
                </label>

                {formMode === "edit" && editProductMedia.length > 0 && (
                  <div className="mb-3">
                    <span className="block text-[11px] text-seller-textsecondary mb-1.5">
                      Gambar tersimpan ({editProductMedia.length}/3):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {editProductMedia.map((m) => (
                        <div
                          key={m.id}
                          className="relative w-20 h-20 rounded-lg overflow-hidden border border-seller-hairline bg-seller-warmbg"
                        >
                          <img
                            src={getProductImageUrl(
                              m.original_url || m.url || "",
                            )}
                            alt="Gambar produk"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteImage(m.id)}
                            disabled={deletingImageId === m.id}
                            className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center hover:bg-red-700 disabled:opacity-50"
                            title="Hapus gambar"
                          >
                            {deletingImageId === m.id ? "…" : "×"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  multiple
                  onChange={handleFileChange}
                  disabled={
                    (formMode === "edit" ? editProductMedia.length : 0) +
                      images.length >=
                    3
                  }
                  className="w-full text-xs text-seller-textsecondary file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-seller-hairline file:text-xs file:font-semibold file:bg-seller-warmbg file:text-seller-textprimary hover:file:bg-gray-200 disabled:opacity-50"
                />
                {fileError && (
                  <p className="text-xs text-seller-semred mt-1">{fileError}</p>
                )}
                {imagePreviews.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {imagePreviews.map((url, idx) => (
                      <div
                        key={url}
                        className="relative w-20 h-20 rounded-lg overflow-hidden border border-seller-hairline"
                      >
                        <img
                          src={url}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white text-xs flex items-center justify-center hover:bg-black"
                          title="Hapus gambar"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {field(
                "description",
                "Deskripsi",
                "textarea" as unknown as string,
                "Keterangan produk...",
              )}

              {/* Lokasi otomatis dari Pengaturan Akun & GIS */}
              <div className="p-3.5 rounded-xl bg-seller-warmbg border border-seller-hairline space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-seller-textprimary">
                    <MapPin className="w-3.5 h-3.5 text-seller-primary shrink-0" />
                    Lokasi & Titik GIS Peternakan (Otomatis)
                  </span>
                  <Link
                    href="/seller/settings?tab=lokasi"
                    className="text-[11px] font-bold text-seller-primary hover:underline shrink-0"
                  >
                    Atur di Pengaturan
                  </Link>
                </div>
                <p className="text-xs font-medium text-seller-textprimary">
                  {formattedSellerAddress ||
                    "Lokasi belum diatur di profil akun"}
                </p>
                {hasSellerCoords && (
                  <p className="text-[11px] text-seller-textsecondary font-tabular">
                    Koordinat GIS: {sellerLocation.lat}, {sellerLocation.lng}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-seller-hairline text-xs font-semibold text-seller-textsecondary"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-seller-primary text-white text-xs font-semibold hover:bg-seller-primary-hover disabled:opacity-50"
              >
                {submitting ? submitLabel : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop-up Konfirmasi Hapus Produk */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-full bg-red-100 text-seller-semred flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-seller-textprimary">
                  Hapus Produk?
                </h3>
                <p className="text-xs sm:text-sm text-seller-textsecondary leading-relaxed mt-1">
                  Produk{" "}
                  <span className="font-bold text-seller-textprimary">
                    &ldquo;{deleteTarget.name}&rdquo;
                  </span>{" "}
                  akan dihapus secara permanen. Tindakan ini tidak bisa
                  dibatalkan.
                </p>
              </div>
            </div>

            {deleteError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-seller-semred font-semibold">
                {deleteError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting === deleteTarget.id}
                className="px-4 py-2 rounded-lg border border-seller-hairline text-xs font-bold text-seller-textsecondary hover:bg-seller-warmbg transition-colors disabled:opacity-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting === deleteTarget.id}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {deleting === deleteTarget.id ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop-up Konfirmasi Tambah Produk */}
      {addedPopupOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setAddedPopupOpen(false)}
        >
          <div
            className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-md w-full p-6 shadow-xl text-center space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-seller-semgreen flex items-center justify-center mx-auto">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-seller-textprimary">
              Produk Berhasil Ditambahkan
            </h3>
            <p className="text-sm text-seller-textsecondary leading-relaxed">
              Produk berhasil ditambahkan dan sedang menunggu verifikasi admin.
            </p>
            <button
              type="button"
              onClick={() => setAddedPopupOpen(false)}
              className="w-full py-2.5 px-4 bg-seller-primary hover:bg-seller-primary-hover text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Detail Produk Modal */}
      {viewProduct &&
        (() => {
          const gallery = getGallery(viewProduct);
          const activeImg = gallery[viewImageIdx] ?? gallery[0] ?? null;
          const st = statusInfo(viewProduct.status);
          const displayAddress =
            [viewProduct.kecamatan, viewProduct.kabupaten, viewProduct.provinsi]
              .filter(Boolean)
              .join(", ") || formattedSellerAddress;

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
              onClick={() => setViewProduct(null)}
            >
              <div
                className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4 border-b border-seller-hairline pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${categoryBadgeClass(viewProduct.category?.name)}`}
                      >
                        {prettyCategory(viewProduct.category?.name)}
                      </span>
                      <span
                        className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wider ${st.color}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${st.dot}`}
                        />
                        {st.label}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-seller-textprimary">
                      {viewProduct.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewProduct(null)}
                    className="text-seller-textsecondary hover:text-seller-textprimary text-sm px-2 py-1"
                  >
                    ✕
                  </button>
                </div>

                {/* Galeri Foto */}
                <div className="space-y-2.5">
                  <div className="w-full h-64 rounded-xl bg-seller-warmbg border border-seller-hairline overflow-hidden flex items-center justify-center">
                    {activeImg ? (
                      <img
                        src={getProductImageUrl(activeImg)}
                        alt={viewProduct.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-semibold text-seller-textsecondary">
                        Tidak ada foto produk
                      </span>
                    )}
                  </div>
                  {gallery.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {gallery.map((url, idx) => (
                        <button
                          key={`${url}-${idx}`}
                          type="button"
                          onClick={() => setViewImageIdx(idx)}
                          className={`w-16 h-16 rounded-lg overflow-hidden border shrink-0 transition-all ${
                            idx === viewImageIdx
                              ? "border-seller-primary ring-2 ring-seller-primary/30"
                              : "border-seller-hairline opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={getProductImageUrl(url)}
                            alt={`${viewProduct.name} ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Informasi Utama */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-seller-warmbg border border-seller-hairline">
                    <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
                      Harga
                    </span>
                    <span className="text-sm font-bold text-seller-semgreen font-tabular">
                      {formatRupiah(viewProduct.price)} / {viewProduct.unit}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-seller-warmbg border border-seller-hairline">
                    <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
                      Stok Tersedia
                    </span>
                    <span className="text-sm font-bold text-seller-textprimary font-tabular">
                      {getEffectiveStock(viewProduct).toLocaleString("id-ID")}{" "}
                      kg
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-seller-warmbg border border-seller-hairline">
                    <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
                      Min. Order
                    </span>
                    <span className="text-sm font-bold text-seller-textprimary font-tabular">
                      {Number(viewProduct.min_order_kg || 1).toLocaleString(
                        "id-ID",
                      )}{" "}
                      kg
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-seller-warmbg border border-seller-hairline">
                    <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
                      Jenis Ternak
                    </span>
                    <span className="text-sm font-bold text-seller-textprimary capitalize">
                      {viewProduct.jenis_ternak || "—"}
                    </span>
                  </div>
                </div>

                {/* Detail Tambahan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-seller-hairline">
                    <span className="font-semibold text-seller-textsecondary block mb-0.5">
                      Kondisi
                    </span>
                    <span className="text-seller-textprimary font-medium">
                      {viewProduct.kondisi || "—"}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl border border-seller-hairline">
                    <span className="font-semibold text-seller-textsecondary block mb-0.5">
                      Lokasi
                    </span>
                    <span className="text-seller-textprimary font-medium">
                      {displayAddress || "—"}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-seller-hairline text-xs">
                  <span className="font-semibold text-seller-textsecondary block mb-1">
                    Deskripsi
                  </span>
                  <p className="text-seller-textprimary whitespace-pre-line leading-relaxed">
                    {viewProduct.description || "Tidak ada deskripsi."}
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-seller-hairline">
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewProduct;
                      setViewProduct(null);
                      openEdit(target);
                    }}
                    className="px-4 py-2 rounded-lg border border-seller-hairline text-xs font-semibold text-seller-textprimary hover:bg-seller-warmbg"
                  >
                    Edit Produk
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewProduct(null)}
                    className="px-4 py-2 rounded-lg bg-seller-primary text-white text-xs font-semibold hover:bg-seller-primary-hover"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Restock Modal */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              Tambah Stok Produk
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Produk:{" "}
              <span className="font-semibold text-gray-800">
                {restockProduct.name}
              </span>
            </p>

            <div className="bg-gray-50 rounded-lg p-3 mb-4 flex justify-between items-center text-sm">
              <span className="text-gray-600">Stok Saat Ini:</span>
              <span className="font-bold text-gray-900">
                {Number(restockProduct.stock_kg || 0)} kg
              </span>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jumlah Tambahan Stok (kg)
              </label>
              <input
                type="number"
                min="1"
                step="any"
                value={addQty}
                onChange={(e) => setAddQty(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="Contoh: 50"
              />
              {restockError && (
                <p className="text-red-500 text-xs mt-1">{restockError}</p>
              )}
            </div>

            <div className="bg-emerald-50 rounded-lg p-3 mb-5 flex justify-between items-center text-sm">
              <span className="text-emerald-800 font-medium">
                Total Stok Baru:
              </span>
              <span className="font-bold text-emerald-700 text-base">
                {Number(restockProduct.stock_kg || 0) + (Number(addQty) || 0)}{" "}
                kg
              </span>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRestockProduct(null)}
                disabled={restocking}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveRestock}
                disabled={restocking}
                className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                {restocking ? "Menyimpan..." : "Simpan Stok"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
