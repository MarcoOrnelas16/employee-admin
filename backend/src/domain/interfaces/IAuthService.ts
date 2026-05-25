export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthService {
  generateTokens(userId: string, role: string): TokenPair;
  verifyAccessToken(token: string): { userId: string; role: string };
  verifyRefreshToken(token: string): { userId: string; role: string };
}
