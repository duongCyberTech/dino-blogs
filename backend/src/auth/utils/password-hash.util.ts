import { 
	hash, 
	verify, 
	type HashOptions,
	type VerifyOptions,
	argon2id
} from 'argon2';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PasswordHashUtil {
	private readonly hashOptions: HashOptions;
	private readonly verifyOptions: VerifyOptions

	constructor(
		private readonly config: ConfigService
	) {
    const pepper = this.config.getOrThrow<string>('PASSWORD_PEPPER');

		if (!pepper) {
			throw new Error('PASSWORD_PEPPER must not be empty');
		}

    this.hashOptions 	 = {
      type: argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1
    };

    this.verifyOptions = {
      secret: Buffer.from(pepper,'utf-8')
    };
	}

  async hash(password:string): Promise<string> {
    return hash(password, {
      ...this.hashOptions,
      ...this.verifyOptions
    })
  }

  async verify(storedHash: string, password: string): Promise<boolean> {
    try {
      return await verify(storedHash, password, this.verifyOptions);
    } catch (error) {
      return false;
    }
  }
}