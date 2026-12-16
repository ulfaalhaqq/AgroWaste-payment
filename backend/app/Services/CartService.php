<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;

class CartService
{
    /**
     * Ambil semua isi keranjang milik user yang sedang login
     */
    public function getCart()
    {
        return CartItem::with(['product.peternakProfile'])->where('user_id', Auth::id())->get();
    }

    /**
     * Tambah produk ke keranjang. Jika sudah ada, tambahkan quantity-nya.
     */
    public function addToCart(array $data)
    {
        $product = Product::findOrFail($data['product_id']);
        $availableStock = (float) $product->stock_kg;
        $requestedQty = (float) $data['quantity_kg'];

        if ($availableStock <= 0) {
            throw new \DomainException('Stok produk sedang habis.');
        }

        if (isset($product->min_order_kg) && $requestedQty < (float) $product->min_order_kg) {
            throw new \DomainException("Jumlah pesanan di bawah batas minimal ({$product->min_order_kg} kg).");
        }

        $cartItem = CartItem::where('user_id', Auth::id())
            ->where('product_id', $data['product_id'])
            ->first();

        if ($cartItem) {
            $newQty = (float) $cartItem->quantity_kg + $requestedQty;
            if ($newQty > $availableStock) {
                throw new \DomainException("Stok tidak mencukupi. Maksimal tersedia: {$availableStock} kg.");
            }

            $cartItem->quantity_kg = $newQty;
            $cartItem->save();

            return $cartItem->fresh(['product']);
        }

        if ($requestedQty > $availableStock) {
            throw new \DomainException("Stok tidak mencukupi. Sisa stok: {$availableStock} kg.");
        }

        return CartItem::create([
            'user_id'     => Auth::id(),
            'product_id'  => $data['product_id'],
            'quantity_kg' => $requestedQty,
        ]);
    }

    /**
     * Update quantity produk tertentu di keranjang
     */
    public function updateQuantity(string $id, float $quantity)
    {
        $cartItem = CartItem::with('product')
            ->where('user_id', Auth::id())
            ->findOrFail($id);

        $availableStock = (float) ($cartItem->product->stock_kg ?? 0);

        if ($availableStock <= 0 || $quantity > $availableStock) {
            throw new \DomainException("Stok tidak mencukupi. Sisa stok: {$availableStock} kg.");
        }

        $cartItem->update(['quantity_kg' => $quantity]);

        return $cartItem->fresh(['product']);
    }

    /**
     * Hapus satu item dari keranjang
     */
    public function remove(string $id): bool
    {
        $cartItem = CartItem::where('user_id', Auth::id())->findOrFail($id);
        return $cartItem->delete();
    }
}