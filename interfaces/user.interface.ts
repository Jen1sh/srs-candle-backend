export interface UserResponse {
  _id: string;
  name: string;
  email: string;
  username: string;
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  username: string;
  password: string;
  role?: 'user' | 'admin';
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  username?: string;
  password?: string;
  role?: 'user' | 'admin';
}
