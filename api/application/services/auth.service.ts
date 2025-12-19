import jwt from 'jsonwebtoken';
import { User } from '../../domain/models/User.js';
import { IUser } from '../../domain/models/User.js';

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: Partial<IUser>;
  error?: string;
}

export class AuthService {
  private generateToken(userId: string): string {
    return jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: '7d' });
  }

  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ $or: [{ email }, { username }] });
      if (existingUser) {
        return {
          success: false,
          error: existingUser.email === email ? 'Email already registered' : 'Username already taken'
        };
      }

      // Create new user
      const user = new User({ username, email, password });
      await user.save();

      // Generate token
      const token = this.generateToken(user._id.toString());

      return {
        success: true,
        token,
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Registration failed'
      };
    }
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return {
          success: false,
          error: 'Invalid credentials'
        };
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return {
          success: false,
          error: 'Invalid credentials'
        };
      }

      // Generate token
      const token = this.generateToken(user._id.toString());

      return {
        success: true,
        token,
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Login failed'
      };
    }
  }
}