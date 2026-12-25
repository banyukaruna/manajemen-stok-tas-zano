export interface ColorVariant {
  id: string;
  color: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  image_url: string | null;
  variants: ColorVariant[];
  created_at: string;
  updated_at: string;
}

type ProductRow = {
  id: string;
  name: string;
  image_url: string | null;
  variants: ColorVariant[];
  created_at: string;
  updated_at: string;
};

export interface Database {
  public: {
    Tables: {
      products: {
        Row: ProductRow;
        Insert: {
          id?: string;
          name?: string;
          image_url?: string | null;
          variants?: ColorVariant[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          image_url?: string | null;
          variants?: ColorVariant[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
