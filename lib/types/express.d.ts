import type { JwtPayload } from '../interfaces/interfacesUser.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export {};
