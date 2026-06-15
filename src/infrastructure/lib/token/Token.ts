// src/auth/token.service.ts
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import type { StringValue } from 'ms'; // optional
import { config } from 'src/config';
import { IPayload } from 'src/common/interface';

const { access_token_key, access_token_time, refresh_token_key, refresh_token_time } = config.Token;

@Injectable()
export class TokenService {
  constructor(private readonly jwt: JwtService) {}

  private normalizeExpiresIn(value: unknown): number | StringValue | undefined {
    if (value === null || value === undefined) return undefined;

    if (typeof value === 'number') return value;

    if (typeof value === 'string') {
      const v = value.trim();
      if (!v) return undefined;
      if (/^\d+$/.test(v)) return Number(v);
      return v as StringValue;
    }

    return undefined;
  }

  async accessToken(payload: IPayload): Promise<string> {
    return this.jwt.signAsync(payload, {
      secret: access_token_key,
      expiresIn: this.normalizeExpiresIn(access_token_time),
    });
  }

  async refreshToken(payload: IPayload): Promise<string> {
    return this.jwt.signAsync(payload, {
      secret: refresh_token_key,
      expiresIn: this.normalizeExpiresIn(refresh_token_time),
    });
  }

  async writeCookie(res: Response, key: string, value: string, hours: number): Promise<void> {
    res.cookie(key, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: hours * 60 * 60 * 1000,
    });
  }

  async clearCookie(res: Response, name: string) {
    res.clearCookie(name, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
  }

  async verifyToken(token: string, secretKey: string): Promise<object> {
    return this.jwt.verifyAsync(token, { secret: secretKey });
  }
}
