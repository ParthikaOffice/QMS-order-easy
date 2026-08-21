import { db } from "@/lib/db/db";
import { users } from "@/lib/db/schema";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import NextAuth from "next-auth";
import authProvidersConfig from "./authProvidersConfig";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/auth/login",
    error: "/",
  },
  events: {
    async linkAccount({}) {},
  },
  callbacks: {
    async signIn({ user }) {
      Object.assign(user, {
        ...user,
        id: user.id,
        role: user?.role,
        phone: user.phone,
      });

      return true;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user = {
          ...session.user,
          id: token.sub || session.user.id,
          email: token.email ?? session.user.email,
          name: token.name ?? session.user.name,
          phone: (token.phone || session.user.phone) as string,
          role: (token.role ?? session.user?.role) as never,
        };
      }
      return session;
    },
    async jwt({ token, trigger, session, user }) {
      token.phone = token?.phone || user?.phone;
      token.role = token?.role || user?.role;

      if (trigger === "update") {
        const updatedSession = session;
        try {
          Object.keys(updatedSession).forEach((key) => {
            token[key] = updatedSession[key];
          });
        } catch (error) {
          console.error("Error updating token", error);
        }
      }

      if (!token?.role) {
        const [dbUser] = await db
          .select({ role: users?.role })
          .from(users)
          .where(eq(users.id, token.sub!));
        token.role = dbUser?.role;
      }

      return token;
    },
  },

  adapter: DrizzleAdapter(db),

  session: {
    strategy: "jwt",
  },

  ...authProvidersConfig,
});
