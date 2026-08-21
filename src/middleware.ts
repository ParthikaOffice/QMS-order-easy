import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import authProvidersConfig from "./config/authProvidersConfig";
import {
    apiPrefixRoutes,
    authRoutes,
    // homeUrl,
    LOGIN_REDIRECT,
    publicRoutes,
} from "./config/routesConfig";

const { auth } = NextAuth({
  ...authProvidersConfig,
  trustHost: true,
});

export default auth((req) => {
  const { nextUrl } = req;
  const isAuthRoute = authRoutes.includes(req.nextUrl.pathname);
  const isLoggedIn = !!req.auth;
  const isApiRoute = req.nextUrl.pathname.startsWith(apiPrefixRoutes);
  const isPublicRoute = publicRoutes.includes(req.nextUrl.pathname);
  // const admin = req.nextUrl.pathname.startsWith(adminRoutes);

  if (isApiRoute) {
    return;
  }

  if (isAuthRoute) {
    if (isLoggedIn) {
      const searchParams = new URLSearchParams(nextUrl.search);
      nextUrl.search = searchParams.toString();
      const callback = nextUrl.searchParams.get("callbackUrl");
      if (callback) {
        return NextResponse.redirect(new URL(`/?callbackUrl=${callback}&isLoggedIn=true`, nextUrl));
      }
      return NextResponse.redirect(new URL(`/`, nextUrl));
    }
    return;
  }

  if (!isPublicRoute && !isLoggedIn) {
    let callback = nextUrl.pathname;
    callback = callback + nextUrl.search;

    return NextResponse.redirect(
      new URL(`${LOGIN_REDIRECT}?callbackUrl=${callback}`, nextUrl)
    );
  }
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/(api|trpc)(.*)"],
};
