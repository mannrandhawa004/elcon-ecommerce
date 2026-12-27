export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  orgName: string;
  name: string;
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
