import jwt from "jsonwebtoken";
import { injectable } from "tsyringe";
import { env } from "../../config/env";
import { IAuthService, TokenPair } from "../../domain/interfaces/IAuthService";

@injectable()
export class JwtService implements IAuthService {
  generateTokens(userId: string, role: string): TokenPair {
    const payload = { userId, role };
    const accessToken = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);
    const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions);
    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): { userId: string; role: string } {
    return jwt.verify(token, env.JWT_SECRET) as { userId: string; role: string };
  }

  verifyRefreshToken(token: string): { userId: string; role: string } {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string; role: string };
  }
}
