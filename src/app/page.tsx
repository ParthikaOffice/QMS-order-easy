"use client";
import LoadingScreen from "@/components/loadingScreen/LoadingScreen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetFranchise } from "@/feature/admin/franchise/hooks/useGetFranchise";
import { motion, Variants } from "framer-motion";
import { LinkIcon, Store } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: unSortedFranchises, isLoading } = useGetFranchise();

  // Sort franchises alphabetically
  const franchises = Array.isArray(unSortedFranchises)
    ? unSortedFranchises.slice().sort((a, b) => a.name.localeCompare(b.name))
    : [];

  useEffect(() => {
    const callbackUrl = searchParams.get("callbackUrl");
    if (callbackUrl) {
      router.push(
        `${process.env.NEXT_PUBLIC_BASE_URL}/${callbackUrl}?isLoggedIn=true`,
      );
    }
  }, [router, searchParams]);

  // Animation variants
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-white p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Welcome to Order Easy
        </h1>

        {isLoading ? (
          <LoadingScreen />
        ) : !Array.isArray(franchises) || franchises.length === 0 ? (
          <div className="text-center text-gray-600">
            No franchises available at the moment.
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {franchises.map((franchise) => (
              <motion.div key={franchise.id} variants={itemVariants}>
                <Link href={`/home/${franchise.id}`}>
                  <Card className="hover:shadow-lg transition-shadow duration-300 bg-white/80 backdrop-blur">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <Store className="h-6 w-6 text-blue-600" />
                        <CardTitle className="text-xl">
                          {franchise.name}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm text-gray-600">
                        <p>Click to view menu and place orders</p>
                        <div className="flex items-center gap-2 text-blue-600">
                          <span>Visit franchise</span>
                          <LinkIcon className="h-4 w-4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}

        <div className="mt-12">
          <Card className="bg-white/90 backdrop-blur">
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal space-y-3 ml-4">
                <li>Select a franchise from the list above</li>
                <li>Browse their menu and select your items</li>
                <li>Place your order and save time by skipping the queue</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Page;
