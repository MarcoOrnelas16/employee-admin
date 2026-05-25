import bcrypt from "bcryptjs";
import { injectable } from "tsyringe";
import { IPasswordHasher } from "../../domain/interfaces/IPasswordHasher";

@injectable()
export class BcryptPasswordHasher implements IPasswordHasher {
  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
