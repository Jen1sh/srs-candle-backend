import { PaginatedResponse } from './api-response.interface';
import { ProductVariantResponse } from './product-variant.interface';

export interface ProductResponse {
  _id: string;
  name: string;
  coverImage: string;
  price: number;
  description: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDetailResponse extends ProductResponse {
  hasVariants: boolean;
  variants: ProductVariantResponse[];
}

export interface CreateProductRequest {
  name: string;
  coverImage: string;
  price: number;
  description: string;
  quantity: number;
}

export interface UpdateProductRequest {
  name?: string;
  coverImage?: string;
  price?: number;
  description?: string;
  quantity?: number;
}

export type ProductListResponse = PaginatedResponse<ProductResponse>;
