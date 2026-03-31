import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'fallback_secret', // Secret kalit bo'sh bo'lmasligi kerak
    });
  }

  async validate(payload: { sub: number; email: string }) {
    const user = await this.usersService.findOneByEmail(payload.email);
    if (!user) {
      throw new UnauthorizedException();
    }
    // bu yerda user ni db dan olib keyin keyin return user qilish kerak
    //sababi : agar user ning role yoki nimadrlari ozgargan bolsa aniqlay olamiz, user ochib ketgan bolsa ham aniqlay olamiz.
    //aks holda eski token bilan kirib keta oladi
    return { id: payload.sub, email: payload.email };
  }
}
