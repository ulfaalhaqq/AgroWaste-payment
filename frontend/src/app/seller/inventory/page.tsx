"use client";

import { useEffect, useState, useMemo, type ChangeEvent } from "react";
import { apiFetch } from "@/lib/api";
import { getUser } from "@/lib/auth";
import {
  Category,
  EMPTY_FORM,
  EMPTY_LOCATION,
  FormMode,
  PRODUCTS_PER_PAGE,
  Product,
  ProductForm,
  ProductMedia,
  ProfileResponse,
  SellerLocation,
  SellerOrder,
  getEffectiveStock,
} from "@/components/seller/inventory/inventoryHelpers";
import { InventoryStatsCards } from "@/components/seller/inventory/InventoryStatsCards";
import {
  InventoryTable,
  type SortOption,
  type StockFilter,
} from "@/components/seller/inventory/InventoryTable";
import {
  DeleteProductModal,
  InventoryFormModal,
  RestockModal,
  ViewProductModal,
} from "@/components/seller/inventory/InventoryModals";

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [sellerLocation, setSellerLocation] =
    useState<SellerLocation>(EMPTY_LOCATION);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("add");
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitLabel, setSubmitLabel] = useState("Menyimpan...");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [successPopup, setSuccessPopup] = useState<{
    title: string;
    message: string;
  } | null>(null);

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

  const calcStock = (p: Product) => getEffectiveStock(p, orders);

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
  }, []);

  const visible = useMemo(() => {
    const filtered = products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "pending"
            ? p.status === "pending" || p.status === "menunggu_review"
            : p.status === statusFilter;

      const matchCategory =
        categoryFilter === "all" || p.category?.id === categoryFilter;

      const stock = getEffectiveStock(p, orders);
      const matchStock =
        stockFilter === "all"
          ? true
          : stockFilter === "empty"
            ? stock <= 0
            : stock > 0;

      return matchSearch && matchStatus && matchCategory && matchStock;
    });

    if (sortBy === "newest") return filtered;

    return [...filtered].sort((a, b) => {
      if (sortBy === "stock_asc") {
        return getEffectiveStock(a, orders) - getEffectiveStock(b, orders);
      }
      if (sortBy === "stock_desc") {
        return getEffectiveStock(b, orders) - getEffectiveStock(a, orders);
      }
      if (sortBy === "price_asc") {
        return Number(a.price) - Number(b.price);
      }
      if (sortBy === "price_desc") {
        return Number(b.price) - Number(a.price);
      }
      return 0;
    });
  }, [
    products,
    orders,
    search,
    statusFilter,
    categoryFilter,
    stockFilter,
    sortBy,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    statusFilter,
    categoryFilter,
    stockFilter,
    sortBy,
    products.length,
  ]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PRODUCTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PRODUCTS_PER_PAGE;
    return visible.slice(start, start + PRODUCTS_PER_PAGE);
  }, [visible, safePage]);

  const totalStock = useMemo(
    () => products.reduce((a, p) => a + getEffectiveStock(p, orders), 0),
    [products, orders],
  );

  const outOfStockProducts = useMemo(
    () => products.filter((p) => getEffectiveStock(p, orders) <= 0),
    [products, orders],
  );

  const activeCount = useMemo(
    () => products.filter((p) => p.status === "aktif").length,
    [products],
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
    setImages(combined);
    setImagePreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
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
      const newStock = Number(restockProduct.stock_kg || 0) + added;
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
        const productName = restockProduct.name;
        setRestockProduct(null);
        setSuccessPopup({
          title: "Stok Berhasil Ditambahkan",
          message: `Stok "${productName}" berhasil ditambah ${added.toLocaleString("id-ID")} kg. Total stok sekarang ${newStock.toLocaleString("id-ID")} kg.`,
        });
      } else {
        setRestockError(json.message ?? "Gagal menambah stok.");
      }
    } catch {
      setRestockError("Terjadi kesalahan jaringan.");
    } finally {
      setRestocking(false);
    }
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
          // Abaikan error upload gambar agar produk tetap tersimpan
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
        setSuccessPopup({
          title: "Produk Berhasil Ditambahkan",
          message:
            "Produk berhasil ditambahkan dan sedang menunggu verifikasi admin.",
        });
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
        const savedName = form.name;
        setModalOpen(false);
        setFormSuccess(null);
        clearImages();
        setSuccessPopup({
          title: "Produk Berhasil Diperbarui",
          message: `Perubahan pada produk "${savedName}" berhasil disimpan.`,
        });
      }
    } catch {
      setFormError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    const deletedName = deleteTarget.name;
    setDeleting(id);
    setDeleteError(null);
    try {
      const res = await apiFetch(`/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setDeleteTarget(null);
        setSuccessPopup({
          title: "Produk Berhasil Dihapus",
          message: `Produk "${deletedName}" telah dihapus dari inventaris.`,
        });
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
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-seller-textprimary mb-1">
            Manajemen Inventaris
          </h2>
          <p className="text-sm text-seller-textsecondary">
            Kelola ketersediaan limbah organik peternakan Anda.
          </p>
        </div>

        <InventoryStatsCards
          loading={loading}
          totalProducts={products.length}
          totalStock={totalStock}
          activeCount={activeCount}
          outOfStockProducts={outOfStockProducts}
          onRestockFirst={handleOpenRestock}
        />

        <InventoryTable
          loading={loading}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          stockFilter={stockFilter}
          onStockFilterChange={setStockFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          categories={categories}
          visibleCount={visible.length}
          paginatedProducts={paginatedProducts}
          safePage={safePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          deletingId={deleting}
          getEffectiveStock={calcStock}
          onAdd={openAdd}
          onView={(p) => {
            setViewProduct(p);
            setViewImageIdx(0);
          }}
          onRestock={handleOpenRestock}
          onEdit={openEdit}
          onDelete={(p) => {
            setDeleteError(null);
            setDeleteTarget(p);
          }}
        />
      </div>

      <InventoryFormModal
        isOpen={modalOpen}
        formMode={formMode}
        form={form}
        setForm={setForm}
        categories={categories}
        editProductMedia={editProductMedia}
        deletingImageId={deletingImageId}
        images={images}
        imagePreviews={imagePreviews}
        fileError={fileError}
        formError={formError}
        formSuccess={formSuccess}
        submitting={submitting}
        submitLabel={submitLabel}
        sellerLocation={sellerLocation}
        formattedSellerAddress={formattedSellerAddress}
        hasSellerCoords={hasSellerCoords}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        onFileChange={handleFileChange}
        onRemoveImage={removeImage}
        onDeleteExistingImage={handleDeleteImage}
      />

      <DeleteProductModal
        product={deleteTarget}
        deletingId={deleting}
        error={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      {/* Pop-up Sukses untuk semua aksi (Tambah, Edit, + Stok, Hapus) */}
      {successPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSuccessPopup(null)}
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
              {successPopup.title}
            </h3>
            <p className="text-sm text-seller-textsecondary leading-relaxed">
              {successPopup.message}
            </p>
            <button
              type="button"
              onClick={() => setSuccessPopup(null)}
              className="w-full py-2.5 px-4 bg-seller-primary hover:bg-seller-primary-hover text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      <ViewProductModal
        product={viewProduct}
        imageIdx={viewImageIdx}
        setImageIdx={setViewImageIdx}
        formattedSellerAddress={formattedSellerAddress}
        getEffectiveStock={calcStock}
        onClose={() => setViewProduct(null)}
        onEdit={openEdit}
      />

      <RestockModal
        product={restockProduct}
        addQty={addQty}
        setAddQty={setAddQty}
        restocking={restocking}
        error={restockError}
        onClose={() => setRestockProduct(null)}
        onSave={handleSaveRestock}
      />
    </>
  );
}