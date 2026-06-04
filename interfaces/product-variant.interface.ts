export interface ProductSizeResponse {
  _id: string;
  name: string;
  abbreviation: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariantResponse {
  _id: string;
  product: string;
  productSize: ProductSizeResponse;
  quantity: number;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductVariantRequest {
  productId: string;
  productSizeId: string;
  quantity: number;
  price: number;
}

export interface UpdateProductVariantRequest {
  productId?: string;
  productSizeId?: string;
  quantity?: number;
  price?: number;
}
