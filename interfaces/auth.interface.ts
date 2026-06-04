export interface RegisterRequest {
  name: string;
  email: string;
  username: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    _id: string;
    name: string;
    email: string;
    username: string;
    role: 'user' | 'admin';
    createdAt: string;
    updatedAt: string;
  };
  token: string;
}

export interface LoginResponse extends AuthResponse {
  message: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}
