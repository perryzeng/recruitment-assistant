import { compare } from "bcryptjs";
import type { AuthOptions } from "next-auth";
import type { Role, UserStatus } from "@prisma/client";
import { db } from "./lib/db";
import { loadNextAuthSecret } from "./lib/env";

type CurrentAuthUser = {
  id: string;
  role: Role;
  status: UserStatus;
};

export async function resolveCurrentAuthUser(
  userId: string,
): Promise<CurrentAuthUser | null> {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      status: true,
    },
  });
}

export async function recordSuccessfulLogin(userId: string) {
  const lastLoginAt = new Date();

  const recorded = await db.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: {
        id: userId,
        status: "ACTIVE",
      },
      data: {
        lastLoginAt,
      },
    });

    if (!updated.count) {
      return false;
    }

    await tx.userAuditLog.create({
      data: {
        targetUserId: userId,
        actorUserId: userId,
        action: "LOGIN",
      },
    });

    return true;
  });

  return recorded ? lastLoginAt : null;
}

export async function authenticateCredentials(credentials: {
  email?: unknown;
  password?: unknown;
}) {
  const email =
    typeof credentials?.email === "string"
      ? credentials.email.trim().toLowerCase()
      : "";
  const password =
    typeof credentials?.password === "string" ? credentials.password : "";

  if (!email || !password) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { email },
  });

  if (!user || user.status === "DISABLED") {
    return null;
  }

  const passwordMatches = await compare(password, user.passwordHash);

  if (!passwordMatches) {
    return null;
  }

  const lastLoginAt = await recordSuccessfulLogin(user.id);

  if (!lastLoginAt) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function buildAuthOptions(): Promise<AuthOptions> {
  const { default: Credentials } = await import(
    "next-auth/providers/credentials"
  );

  return {
    secret: loadNextAuthSecret(),
    pages: {
      signIn: "/login",
    },
    session: {
      strategy: "jwt",
    },
    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          token.id = user.id;
          token.role = user.role;
        }

        return token;
      },
      async session({ session, token }) {
        if (session.user && typeof token.id === "string") {
          const currentUser = await resolveCurrentAuthUser(token.id);

          if (currentUser) {
            session.user.id = currentUser.id;
            session.user.role = currentUser.role;
            (session.user as typeof session.user & { status?: UserStatus }).status =
              currentUser.status;
          }
        }

        return session;
      },
    },
    providers: [
      Credentials({
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Password", type: "password" },
        },
        authorize: async (credentials) => {
          return authenticateCredentials(credentials ?? {});
        },
      }),
    ],
  };
}

export async function auth() {
  const { getServerSession } = await import("next-auth/next");

  const session = await getServerSession(await buildAuthOptions());

  if (!session?.user || typeof session.user.id !== "string") {
    return session;
  }

  const currentUser = await resolveCurrentAuthUser(session.user.id);

  if (!currentUser || currentUser.status === "DISABLED") {
    return null;
  }

  session.user.role = currentUser.role;
  (session.user as typeof session.user & { status?: UserStatus }).status =
    currentUser.status;

  return session;
}

export async function authHandler(...args: any[]) {
  const { default: NextAuth } = await import("next-auth");
  const handler = NextAuth(await buildAuthOptions());

  return handler(...args);
}
