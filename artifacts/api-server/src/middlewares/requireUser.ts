import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

/**
 * Drop-in replacement for the deprecated `requireAuth()`.
 * Returns 401 JSON instead of a 302 redirect so the browser
 * and React Query can handle the error gracefully.
 */
export function requireUser() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    next();
  };
}
