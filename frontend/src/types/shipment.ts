export interface OrderItem {
  id: string;
  quantity_kg?: string | number;
  product?: {
    name: string;
  };
}

export interface Shipment {
  id: string;
  status: string;
  tracking_notes: string | null;
  created_at: string;
  order?: {
    id: string;
    order_number: string | null;
    alamat_pengiriman: string | null;
    total_price: string | number;
    quantity_kg?: string | number;
    user?: {
      name: string;
      phone?: string | null;
    };
    peternak?: {
      name: string;
      peternak_profile?: {
        nama_peternakan: string;
        lat: string | number | null;
        lng: string | number | null;
        kecamatan?: string | null;
        kabupaten?: string | null;
        provinsi?: string | null;
      };
    };
    order_items?: OrderItem[];
  };
}

export interface ProofItem {
  isOngkirPaid: boolean;
  fotoPickup: string | null;
  fotoDelivery: string | null;
}