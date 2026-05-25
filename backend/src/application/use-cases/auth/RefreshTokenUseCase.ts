import { injectable, inject } from "tsyringe";
import { IAuthService, TokenPair } from "../../../domain/interfaces/IAuthService";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class RefreshTokenUseCase {
  constructor(@inject("IAuthService") private authService: IAuthService) {}

  async execute(refreshToken: string): Promise<TokenPair> {
    try {
      const payload = this.authService.verifyRefreshToken(refreshToken);
      return this.authService.generateTokens(payload.userId, payload.role);
    } catch {
      throw new AppError(401, "Invalid or expired refresh token");
    }
  }
}
