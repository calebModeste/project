import { Response, NextFunction } from "express";
import { User } from "../../domain/models/User.js";
import { AuthRequest } from "../../infrastructure/middleware/auth.js";

export class UserController {
  async getAllUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await User.find().select("-password");
      res.status(200).json({
        success: true,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCurrentUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await User.findById(req.user._id).select("-password");
      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateCurrentUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { username, email } = req.body;
      const user = await User.findByIdAndUpdate(
        req.user._id,
        { username, email },
        { new: true, runValidators: true }
      ).select("-password");

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
}
