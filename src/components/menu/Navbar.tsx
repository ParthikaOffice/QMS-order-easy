"use client";
import { UserButton } from "@/components/buttons/UserButton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useGetOutletName } from "@/feature/cart/hooks/useGetOutletName";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  ClipboardList,
  Home,
  Menu,
  ReceiptIndianRupee,
  ShieldCheck,
  ShoppingCart,
  Store,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import TokenNotification from "../TokenNotification/TokenNotification";
import { Button } from "../ui/button";
import Image from "next/image";

const Navbar = () => {
  const router = useRouter();
  const params = useParams();
  const user = useCurrentUser();
  const pathname = usePathname();
  const role = user?.role === "ADMIN";
  const outletId = params.outletId as string;
  const superRole = user?.role === "SUPERADMIN";
  const franchiseId = params.franchiseId as string;
  const receptionistRole = user?.role === "RECEPTIONIST";
  const [isTokenSheetOpen, setIsTokenSheetOpen] = useState(false);
  const { data: outletData } = useGetOutletName(
    typeof outletId === "string" ? outletId : ""
  );
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    const handleScroll = () => setScrolled(window.scrollY > 10);

    handleResize(); // Check on initial render
    handleScroll(); // Check initial scroll position

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menu when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isHomePage = pathname === `/home/${franchiseId}`;
  const singleOutlet =
    franchiseId === "3cf1c7bd-b3cb-4fad-89f5-664b6170f69b" ||
    franchiseId === "5405aea4-3c46-49c0-9ade-2a7e237f6514";

  return (
    <div className="w-full sticky top-0 z-50">
      <nav>
        <header
          className={cn(
            "transition-all duration-300 backdrop-blur-md border-b",
            scrolled
              ? "bg-white/90 shadow-md"
              : isHomePage
                ? "bg-blue-600/50"
                : "bg-blue-600/50"
                // ? "bg-gradient-to-r from-blue-50 to-blue-100"
                // : "bg-gradient-to-r from-blue-50 to-blue-100"
          )}
        >
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            {/* Logo/Brand Section */}
            <div className="flex items-center gap-3">
              {isMobile && (
                <Button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="p-1 bg-transparent rounded-full hover:bg-transparent transition-colors"
                  aria-label="Toggle menu"
                >
                  {menuOpen ? (
                    <X className="w-6 h-6 text-blue-600" />
                  ) : (
                    <Menu className="w-6 h-6 text-blue-600" />
                  )}
                </Button>
              )}

              <div className="flex items-center gap-2">
                {isHomePage || pathname === `/home/${franchiseId}/history` ? (
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                    {/* Order Easy */}
                    <Image
                      alt={"qrcode"}
                      src={"/images/white-wings.png"}
                      width={170}
                      height={50}
                      className="bg-blur rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {/* <Store className="h-5 w-5 text-blue-600" /> */}
                    <div className="font-semibold text-gray-800 truncate max-w-[170px] md:max-w-xs">
                      {outletData?.[0]?.name || ""}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Navigation */}
            {!isMobile && (
              <ul className="hidden md:flex space-x-6 items-center">
                {!singleOutlet && !isHomePage && (
                  <li>
                    <Link
                      className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors font-medium"
                      href={`/home/${params.franchiseId}`}
                    >
                      <Home className="w-4 h-4" />
                      <span>Home</span>
                    </Link>
                  </li>
                )}

                {pathname !== `/home/${franchiseId}/${outletId}/menu` &&
                  !isHomePage && (
                    <li>
                      <Link
                        className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
                        href=""
                        onClick={() => router.back()}
                      >
                        Menu
                      </Link>
                    </li>
                  )}


              </ul>
            )}

            {/* Right Side Actions */}
            <div className="flex items-center gap-3 md:gap-4">
              {/* Admin Button for specific roles */}

              {(role || superRole) && isHomePage && !isMobile && (
                <Link
                  href={role ? `/admin/${franchiseId}/outlet` : "/admin"}
                  className="relative group"
                >
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                  >
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    Admin Panel
                  </Button>
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
                </Link>
              )}
              {receptionistRole && (
                <Link
                  href={
                    role
                      ? `/admin/${franchiseId}/outlet/o/${outletId}`
                      : "/admin"
                  }
                  className="relative group"
                >
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                  >
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    Admin Panel
                  </Button>
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
                </Link>
              )}

              {/* Cart Button */}
              {!isHomePage &&
                !isMobile &&
                pathname !== `/home/${franchiseId}/${outletId}/menu/cart` &&
                pathname !== `/home/${franchiseId}/history` && (
                  <Link
                    href={`/home/${franchiseId}/${outletId}/menu/cart/`}
                    className="relative group"
                  >
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                    >
                      <ShoppingCart className="h-5 w-5 text-blue-600" />
                      <span className="text-gray-700">Cart</span>
                    </Button>
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                )}

              {/* Token Notification */}
              {!isMobile && (
                <div className="relative group">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsTokenSheetOpen(true);
                    }}
                    className="flex items-center gap-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                  >
                    <ReceiptIndianRupee className="w-5 h-5 text-blue-600" />
                    View Tokens
                  </Button>
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
                </div>
              )}

              {/* History Link */}
              {!isMobile && pathname !== `/home/${franchiseId}/history` && (
                <Link
                  href={`/home/${franchiseId}/history`}
                  className="relative group flex flex-col items-center"
                >
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          className="flex items-center gap-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                        >
                          <ClipboardList className="h-5 w-5 text-blue-600" />
                          <span className="text-gray-700">History</span>
                          <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Check your order history</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Link>
              )}

              {/* User Button */}
              <div className="ml-1">
                <UserButton />
              </div>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          <AnimatePresence>
            {isMobile && menuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="bg-white border-t border-gray-100 shadow-lg">
                  <ul className="py-3 divide-y divide-gray-100">
                    {!singleOutlet && !isHomePage && (
                      <li>
                        <Link
                          className="flex items-center justify-between px-6 py-3 text-gray-700 hover:bg-blue-50 transition-colors"
                          href={`/home/${franchiseId}`}
                        >
                          <div className="flex items-center gap-3">
                            <Home className="w-5 h-5 text-blue-600" />
                            <span>Home</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </Link>
                      </li>
                    )}

                    {pathname !== `/home/${franchiseId}/${outletId}/menu` &&
                      pathname !== `/home/${franchiseId}/history` &&
                      !isHomePage && (
                        <li>
                          <Link
                            className="flex items-center justify-between px-6 py-3 text-gray-700 hover:bg-blue-50 transition-colors"
                            href=""
                            onClick={() => router.back()}
                          >
                            <div className="flex items-center gap-3">
                              <Store className="w-5 h-5 text-blue-600" />
                              <span>Menu</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          </Link>
                        </li>
                      )}

                    {pathname !== `/home/${franchiseId}/history` && (
                      <li>
                        <Link
                          className="flex items-center justify-between px-6 py-3 text-gray-700 hover:bg-blue-50 transition-colors"
                          href={`/home/${franchiseId}/history`}
                        >
                          <div className="flex items-center gap-3">
                            <ClipboardList className="w-5 h-5 text-blue-600" />
                            <span>Order History</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </Link>
                      </li>
                    )}

                    {pathname !==
                      `/home/${franchiseId}/${outletId}/menu/cart` &&
                      pathname !== `/home/${franchiseId}/history` &&
                      !isHomePage && (
                        <li>
                          <Link
                            className="flex items-center justify-between px-6 py-3 text-gray-700 hover:bg-blue-50 transition-colors"
                            href={`/home/${franchiseId}/${outletId}/menu/cart`}
                          >
                            <div className="flex items-center gap-3">
                              <ShoppingCart className="w-5 h-5 text-blue-600" />
                              <span>Cart</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          </Link>
                        </li>
                      )}

                    <li>
                      {/* Token Notification */}
                      <div
                        className="px-6 flex justify-between py-3"
                        onClick={() => {
                          setIsTokenSheetOpen(true);
                        }}
                      >
                        <span className="flex gap-3">
                          <ReceiptIndianRupee className="w-5 h-5 text-blue-600" />
                          Token
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </li>

                    {(role || superRole || receptionistRole) && (
                      <li>
                        <Link
                          className="flex items-center justify-between px-6 py-3 text-gray-700 hover:bg-blue-50 transition-colors"
                          href={
                            role
                              ? `/admin/${franchiseId}/outlet`
                              : superRole
                                ? "/admin"
                                : `/admin/${franchiseId}/outlet/o/${outletId}`
                          }
                        >
                          <div className="flex items-center gap-3">
                            <ShieldCheck className="w-5 h-5 text-blue-600" />
                            <span>Admin Panel</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </Link>
                      </li>
                    )}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </nav>
      <TokenNotification
        open={isTokenSheetOpen}
        onOpenChange={setIsTokenSheetOpen}
      />
    </div>
  );
};

export default Navbar;
