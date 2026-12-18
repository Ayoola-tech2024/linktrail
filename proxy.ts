import { auth } from "@/lib/auth/server";

export default auth.middleware({
  loginUrl: "/login",
  publicRoutes: ["/login", "/signup"],
});

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
