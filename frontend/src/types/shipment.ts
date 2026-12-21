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
    user?: {
      name: string;
    };
    peternak?: {
      name: string;
      peternak_profile?: {
        nama_peternakan: string;
        lat: string | number | null;
        lng: string | number | null;
      };
    };
    order_items?: Array<{
      id: string;
      product?: {
        name: string;
      };
    }>;
  };
}