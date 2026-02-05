import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { PractitionerType } from '../entities/user.entity';
import * as crypto from 'crypto';

export interface LoginResponse {
  accessToken: string;
  practitionerType: string;
  userId: string;
  tenantId: string;
  addressId: number | null;
}

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) { }

  /* ================= LOGIN ================= */
  async login(
    email: string,
    password: string,
  ): Promise<LoginResponse> {
    const user = await this.usersService.findByEmailWithPassword(email);

    if (!user || user.password !== password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (
      user.practitionerType !== PractitionerType.PRACTICE &&
      user.practitionerType !== PractitionerType.TEAM_MEMBER
    ) {
      throw new UnauthorizedException(
        'Access denied: practice or team member only',
      );
    }

    // Tenant resolution
    const tenantId =
      user.practitionerType === PractitionerType.PRACTICE
        ? user.id
        : user.tenantId || user.id;

    const addressId =
      user.addresses && user.addresses.length > 0
        ? user.addresses[0].id
        : null;

    return {
      accessToken: 'dummy-token',
      practitionerType: user.practitionerType,
      userId: user.id,
      tenantId,
      addressId,
    };
  }

  /* ================= FORGOT PASSWORD ================= */
  async forgotPassword(
    email: string,
  ): Promise<{ token: string } | null> {
    const user = await this.usersService.findByEmail(email);

    // 🔐 Security best practice: do NOT reveal user existence
    if (!user) {
      return null;
    }

    const token = crypto.randomBytes(32).toString('hex');

    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);

    await this.usersService.update(user.id, user);

    // DEV only
    console.log('RESET TOKEN (DEV ONLY):', token);

    return { token };
  }

  /* ================= RESET PASSWORD ================= */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const user = await this.usersService.findByResetToken(token);

    if (
      !user ||
      !user.resetPasswordExpires ||
      user.resetPasswordExpires < new Date()
    ) {
      throw new BadRequestException('Token invalid or expired');
    }

    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await this.usersService.update(user.id, user);
  }
}
