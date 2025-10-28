import { Request, Response, NextFunction } from 'express';

export function ensureAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (process.env.NODE_ENV === 'development' && !req.isAuthenticated()) {
    // In development, allow a demo user
    (req as any).user = { id: 'demo-user', name: 'Demo User' };
    return next();
  }

  if (req.isAuthenticated()) {
    return next();
  }
  
  res.status(401).json({ error: 'Not authenticated' });
}

export function ensureNotAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return res.redirect('/');
  }
  next();
}