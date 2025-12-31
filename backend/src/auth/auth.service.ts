import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateGoogleUser(googleUser: {
    googleId: string;
    email: string;
    displayName: string;
    photoUrl?: string;
  }): Promise<User> {
    // Check if user exists by Google ID
    let user = await this.usersService.findByGoogleId(googleUser.googleId);

    if (!user) {
      // Check if user exists by email
      user = await this.usersService.findByEmail(googleUser.email);

      if (user) {
        // Link Google account to existing user
        const updatedUser = await this.usersService.update(user.id, {
          googleId: googleUser.googleId,
          photoUrl: googleUser.photoUrl,
        });
        if (!updatedUser) {
          throw new Error('Failed to update user');
        }
        user = updatedUser;
      } else {
        // Create new user
        user = await this.usersService.create(googleUser);
      }
    }

    return user;
  }

  async login(user: User): Promise<AuthResponseDto> {
    const payload = { sub: user.id, email: user.email };
    
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        photoUrl: user.photoUrl,
      },
    };
  }

  async validateUser(userId: string): Promise<User | null> {
    return this.usersService.findById(userId);
  }
}
