// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { config } from 'src/config';
import { TokenService } from 'src/infrastructure/lib/token/Token';

const { access_token_key, access_token_time } = config.Token;

@Module({
  imports: [
    JwtModule.register({
      secret: access_token_key,
      signOptions: {
        expiresIn: access_token_time, 
      },
    }),
  ],
  providers: [TokenService],
  exports: [TokenService], 
})
export class AuthModule {}
