export interface ProductSizeResponse {
  _id: string;
  name: string;
  abbreviation: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductSizeRequest {
  name: string;
  abbreviation: string;
}

export interface UpdateProductSizeRequest {
  name?: string;
  abbreviation?: string;
}
