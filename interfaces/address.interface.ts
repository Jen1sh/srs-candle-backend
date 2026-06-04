export interface AddressResponse {
  _id: string;
  user: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  state: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressRequest {
  name: string;
  email: string;
  phone: string;
  address: string;
  state: string;
  isDefault?: boolean;
}

export interface UpdateAddressRequest {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  state?: string;
  isDefault?: boolean;
}
