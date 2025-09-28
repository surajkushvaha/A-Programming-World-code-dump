import { Request, Response, NextFunction } from 'express';

export function flashMiddleware(req: Request, res: Response, next: NextFunction) {
  res.locals.flash = (req.session as any)?.flash;
  delete (req.session as any)?.flash;
  next();
}