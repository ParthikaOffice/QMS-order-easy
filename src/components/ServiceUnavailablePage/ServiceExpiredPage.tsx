"use client";

import { useEffect } from "react";
import { AlertOctagon, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

// import { useRouter } from "next/router";

export default function ServiceExpiredPage({
  error,
}: {
  error?: Error & { digest?: string };
  reset?: () => void;
}) {
  const router = useRouter();
  // const pathName = usePathname()
  const goToLoginPage = async() => {
    // await signOut({ callbackUrl: `${LOGIN_REDIRECT}?callbackUrl=${encodeURIComponent(pathName)}` });
    await signOut();
    router.refresh();  };
  useEffect(() => {
    // Log the error to an error reporting service
    if (error){
      console.log(error);
    }
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg text-center">
        <div className="flex justify-center">
          <AlertOctagon className="h-16 w-16 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          Service Unavailable
        </h1>
        <div className="bg-red-50 p-4 rounded-md text-red-800 text-sm">
          <p>
            We&apos;re sorry, but we couldn&apos;t process your request due to
            the service you are looking for have expired .
          </p>
        </div>
        <p className="text-gray-600">Please contact to SUPER ADMIN</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            type="button"
            className="flex  w-auto  justify-start hover:border-destructive"
            variant="ghost"
            onClick={goToLoginPage}
          >
            <LogOut className=" h-5 w-10" />
            <span className="text-lg">Logout</span>
            <br />
          </Button>
        </div>
      </div>
    </div>
  );
}
