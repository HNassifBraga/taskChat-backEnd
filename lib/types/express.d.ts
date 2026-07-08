import type { JwtPayload } from '../interfaces/interfacesUser';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export {};
