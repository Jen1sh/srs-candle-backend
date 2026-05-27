import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../../../../apps/user-api/src/user/user.service';
import { LoginDto } from './dtos/login.dto';
import { RegisterDto } from './dtos/register.dto';
import * as bcrypt from 'bcrypt';
import { User } from '../../../../apps/user-api/src/user/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async register(registerDto: RegisterDto): Promise<User> {
    return await this.userService.create(registerDto);
  }

  async login(loginDto: LoginDto): Promise<{ user: User; message: string }> {
    const { email, password } = loginDto;

    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const userObject = user.toObject();
    delete userObject.password;

    return {
      user: userObject as User,
      message: 'Login successful',
    };
  }
}
