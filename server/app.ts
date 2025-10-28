import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import createMemoryStore from "memorystore";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { storage } from "./storage";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

// session + passport setup
const MemoryStore = createMemoryStore(session);
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 },
    store: new MemoryStore({ checkPeriod: 24 * 60 * 60 * 1000 }),
  })
);

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user: any, done) => done(null, user.id));
passport.deserializeUser(async (id: string, done) => {
  try {
    const u = await storage.getUser(id);
    done(null, u || null);
  } catch (e) {
    done(e as any);
  }
});

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || "/auth/google/callback",
      },
  async (_accessToken: string, _refreshToken: string, profile: any, done: (err: any, user?: any) => void) => {
        try {
          console.log("Google profile received:", profile);

          const email = profile.emails?.[0]?.value;
          const displayName = profile.displayName || profile.name?.givenName || email?.split('@')[0] || 'Anonymous';
          const avatarUrl = profile.photos?.[0]?.value;
          
          // Find or create user using Google profile
          const user = await storage.findOrCreateUser({
            googleId: profile.id,
            email,
            name: displayName,
            avatar: avatarUrl
          });
          
          console.log("User authenticated:", { id: user.id, displayName });
          
          if (!user) {
            return done(new Error("Failed to create/update user"));
          }

          done(null, {
            ...user,
            displayName: user.displayName || 'Anonymous',
            picture: user.avatar
          });
        } catch (err) {
          console.error("Google auth error:", err);
          done(err as any);
        }
      }
    )
  );

  // auth routes
  app.get("/auth/google", (req, res, next) => {
    console.log("Auth start: /auth/google called");
    return passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
  });

  app.get(
    "/auth/google/callback",
    (req, res, next) => {
      console.log("Auth callback hit: /auth/google/callback");
      return passport.authenticate("google", {
        failureRedirect: "/?auth=failed",
        successRedirect: "/?auth=success",
        failureMessage: true
      })(req, res, next);
    }
  );

  // lightweight debug endpoint to help with troubleshooting
  app.get("/auth/debug", (req, res) => {
    res.json({
      googleConfigured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      callbackUrl: process.env.GOOGLE_CALLBACK_URL || "/auth/google/callback",
      env: {
        NODE_ENV: process.env.NODE_ENV,
      },
    });
  });

  app.post("/auth/logout", (req, res) => {
    req.logOut(() => {
      req.session?.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({ ok: true });
      });
    });
  });

  app.get("/api/auth/user", (req, res) => {
    if (req.user) {
      res.json({ user: req.user });
    } else {
      res.json({ user: null });
    }
  });
} else {
  // fallback auth endpoint when Google env vars are not set
  app.get("/api/auth/user", (_req, res) => res.json({ user: null }));
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
