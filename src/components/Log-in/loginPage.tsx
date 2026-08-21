"use client";

// import { Button } from "@/components/ui/button";
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from "@/components/ui/form";
// import { Input } from "@/components/ui/input";
// import { client } from "@/rpc";
// import { LoginVerificationStage } from "@/types/enum";
// import { loginSchema } from "@/zodSchema/authSchema";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { signIn } from "next-auth/react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { useForm } from "react-hook-form";

// import { InferRequestType, InferResponseType } from "hono";
// import { z } from "zod";

// import { OTP_HASH_NAME } from "@/lib/utils/dateUtils";
// import { useMutation } from "@tanstack/react-query";
// import { Pencil } from "lucide-react";
// import { useSession } from "next-auth/react";
// import Link from "next/link";
// import { toast } from "sonner";
// import Image from "next/image";

// const api = client.api.main.auth.login.$post;
// type ResponseType = InferResponseType<typeof api, 200>;
// type RequestType = InferRequestType<typeof api>;

// const LoginPage = () => {
//   const { refresh } = useRouter();
//   const searchParams = useSearchParams();
//   // const [showOtp, setShowOtp] = useState(false); // Toggle OTP section
//   const id = "login";
//   const session = useSession();
//   const { replace } = useRouter();
//   const callbackUrl = searchParams.get("callbackUrl");

//   const form = useForm<z.infer<typeof loginSchema>>({
//     resolver: zodResolver(loginSchema),
//     defaultValues: {
//       name: searchParams.get("name") || "",
//       phoneNumber: searchParams.get("phone") || "+91",
//       stage: searchParams.get(OTP_HASH_NAME)
//         ? LoginVerificationStage.OTPVerify
//         : LoginVerificationStage.Initial,
//       hash: searchParams.get(OTP_HASH_NAME) || "",
//       otp: "",
//       callbackUrl: callbackUrl||"",
//     },
//   });

//   const { mutate } = useMutation<ResponseType, Error, RequestType>({
//     mutationFn: async ({ json }) => {
//       const res = await api({ json });
//       if (!res.ok) {
//         throw await res.json();
//       }
//       const data = await res.json();
//       if (data.stage === LoginVerificationStage.OTPSent) {
//         form.setValue("stage", LoginVerificationStage.OTPVerify);
//         form.setValue("hash", data.data.hash || "failed to Login");
//       }
//       toast.success(data.message, {
//         id,
//       });

//       return data;
//     },
//     onSuccess: (data) => {
//       if (data.stage === LoginVerificationStage.OTPVerified) {
//         session.update();
//       }
//       replace(`${data.data.redirect}`);
//     },
//     onError: (error) => {
//       toast.error(error.message || "Failed to login", {
//         id,
//       });
//     },
//   });
//   const isotpsent =
//     form.getValues("stage") === LoginVerificationStage.OTPVerify;

//   const onSubmit = (values: z.infer<typeof loginSchema>) => {
//     console.log("values", values);
//     mutate({ json: { ...values, callbackUrl: callbackUrl || "" } });

//   };
// console.log(callbackUrl)
//   return (
//     <div className="flex justify-center items-center h-screen bg-gradient-to-br from-[#0093E9] to-[#80D0C7] p-5">
//       <div className="w-full flex justify-center items-center bg-blur">
//         <Form {...form}>
//           <form
//             onSubmit={form.handleSubmit(onSubmit)}
//             className="max-w-md w-full rounded-lg shadow-lg bg-gradient-to-br from-[#A1C4FD] to-[#C2E9FB] space-y-8 p-10"
//           >
//             <h1 className="flex justify-center items-center font-custom font-black italic text-gray-800">
//               Hungry? Let&apos;s get you in
//             </h1>
//             <FormField
//               control={form.control}
//               name="name"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Enter Your Name</FormLabel>
//                   <FormControl>
//                     <Input

//                       className="bg-transparent border-black"
//                       disabled={isotpsent}
//                       placeholder="Name"
//                       {...field}
//                     />
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//             <FormField
//               control={form.control}
//               name="phoneNumber"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Enter Your Mobile no.</FormLabel>
//                   <FormControl>
//                     <Input
//                       className=" bg-transparent border-black "
//                       disabled={isotpsent}
//                       type="tel"
//                       placeholder="Mobile Number"
//                       {...field}
//                     />
//                   </FormControl>
//                   {isotpsent && (
//                     <Button
//                       type="button"
//                       asChild
//                       onClick={() => {
//                         form.reset();
//                         refresh();
//                       }}
//                       variant={"ghost"}
//                       size="icon"
//                     >
//                       <Link replace href={"/login/auth"}>
//                         <Pencil />
//                       </Link>
//                     </Button>
//                   )}
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//             {!isotpsent && (
//               <Button
//                 type="submit"
//                 className="text-white w-full bg-black hover:bg-blue-300 hover:text-black "
//               >
//                 <span className="font-bold">Get OTP</span>
//               </Button>
//             )}
//             {isotpsent && (
//               <div id="otp-section" className="space-y-4">
//                 <FormField
//                   control={form.control}
//                   name="otp"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Enter OTP</FormLabel>
//                       <FormControl>
//                         <Input
//                           className="bg-transparent border-black"
//                           placeholder="OTP"
//                           {...field}
//                         />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//                 <Button
//                   type="submit"
//                   className="w-full hover:bg-transparent hover:text-black"
//                 >
//                   Verify OTP
//                 </Button>
//               </div>
//             )}
//             <p className="text-center">Or</p>
//             <div className="w-full">
//               <Button
//                 variant="secondary"
//                 className="w-full bg-transparent text-white hover:bg-blue-400  flex items-center justify-center space-x-2"
//                 onClick={() => {
//                   signIn("google", {
//                     callbackUrl: callbackUrl||`${process.env.NEXT_PUBLIC_BASE_URL}/home`,
//                   });
//                 }}
//                 type="button"
//               >
//                 <Image
//                   src="/googleLogo.svg"
//                   width={80}
//                   height={50}
//                   alt="Google Logo"
//                 />
//                 {/* <span>Continue with Google</span> */}
//               </Button>
//             </div>
//           </form>
//         </Form>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { client } from "@/rpc";
import { LoginVerificationStage } from "@/types/enum";
import { loginSchema } from "@/zodSchema/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

import type { InferRequestType, InferResponseType } from "hono";
import type { z } from "zod";

import { OTP_HASH_NAME } from "@/lib/utils/dateUtils";
import { useMutation } from "@tanstack/react-query";
import {
  Pencil,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Coffee,
  Utensils,
  Pizza,
} from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { toast } from "sonner";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const api = client.api.main.auth.login.$post;
type ResponseType = InferResponseType<typeof api, 200>;
type RequestType = InferRequestType<typeof api>;

const LoginPage = () => {
  const { refresh } = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const id = "login";
  const session = useSession();
  const { replace } = useRouter();
  const callbackUrl = searchParams.get("callbackUrl");

  const [foodIcons, setFoodIcons] = useState<
    {
      id: number;
      Icon: React.ComponentType;
      x: number;
      y: number;
      size: number;
      opacity: number;
      rotation: number;
      delay: number;
    }[]
  >([]);

  // Generate random food icons for the background
  useEffect(() => {
    const icons = [];
    const iconComponents = [Coffee, Utensils, Pizza];

    for (let i = 0; i < 20; i++) {
      const Icon =
        iconComponents[Math.floor(Math.random() * iconComponents.length)];
      icons.push({
        id: i,
        Icon,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 20 + 10,
        opacity: Math.random() * 0.3 + 10,
        rotation: Math.random() * 360,
        delay: Math.random() * 5,
      });
    }

    setFoodIcons(icons);
  }, []);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      name: searchParams.get("name") || "",
      phoneNumber: searchParams.get("phone") || "+91",
      stage: searchParams.get(OTP_HASH_NAME)
        ? LoginVerificationStage.OTPVerify
        : LoginVerificationStage.Initial,
      hash: searchParams.get(OTP_HASH_NAME) || "",
      otp: "",
      callbackUrl: callbackUrl || "",
    },
  });

  const { mutate } = useMutation<ResponseType, Error, RequestType>({
    mutationFn: async ({ json }) => {
      setIsLoading(true);
      const res = await api({ json });
      if (!res.ok) {
        throw await res.json();
      }
      const data = await res.json();
      if (data.stage === LoginVerificationStage.OTPSent) {
        form.setValue("stage", LoginVerificationStage.OTPVerify);
        form.setValue("hash", data.data.hash || "failed to Login");
      }

      if (data.stage === LoginVerificationStage.OTPVerified) {
        setSuccess(true);
        session.update();
        replace(`${data.data.redirect}`);
      }

      toast.success(data.message, {
        id,
      });

      setIsLoading(false);
      return data;
    },
    onSuccess: (data) => {
      if (data.stage === LoginVerificationStage.OTPVerified) {
        session.update();
      }
      if (data.data.redirect) {
        replace(`${data.data.redirect}`);
      }
    },
    onError: (error) => {
      setIsLoading(false);
      toast.error(error.message || "Failed to login", {
        id,
      });
    },
  });

  const isotpsent =
    form.getValues("stage") === LoginVerificationStage.OTPVerify;

  const onSubmit = (values: z.infer<typeof loginSchema>) => {
    mutate({ json: { ...values, callbackUrl: callbackUrl || "" } });
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      transition: { duration: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  } as const;

  const successVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 100,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 20,
        duration: 0.5,
      },
    },
  } as const;

  return (
    <div className="relative flex justify-center items-center bg-gradient-to-br from-[#0093E9] to-[#80D0C7] min-h-screen overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/10 to-background/5 z-0">
        <div className="absolute inset-0 bg-[url(/images/fast-food.png)] opacity-5"></div>
        {/* Animated Background By Image */}

        {/* Animated Food Icons */}
        {foodIcons.map((icon) => (
          <motion.div
            key={icon.id}
            className="absolute text-primary/20"
            style={{
              top: `${icon.y}%`,
              left: `${icon.x}%`,
              opacity: icon.opacity,
              rotate: icon.rotation,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [icon.rotation, icon.rotation + 10, icon.rotation],
            }}
            transition={{
              duration: 5 + icon.delay,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <icon.Icon />
          </motion.div>
        ))}

        {/* Animated Gradient Circles */}
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-primary/20 rounded-full filter blur-3xl animate-blob"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-secondary/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute top-3/4 left-1/3 w-80 h-80 bg-accent/10 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md px-4">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              variants={successVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="bg-card/80 backdrop-blur-lg rounded-2xl shadow-xl p-8 text-center"
            >
              <div className="flex flex-col items-center justify-center space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ duration: 0.5 }}
                >
                  <CheckCircle2 className="w-20 h-20 text-primary" />
                </motion.div>
                <h2 className="text-2xl font-bold">Login Successful!</h2>
                <p className="text-muted-foreground">
                  Redirecting you to your account...
                </p>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "linear",
                  }}
                >
                  <Loader2 className="w-6 h-6 text-primary" />
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="overflow-hidden"
            >
              <motion.div
                className="bg-card/80 backdrop-blur-lg rounded-2xl shadow-xl overflow-hidden"
                whileHover={{
                  boxShadow:
                    "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                }}
                transition={{ duration: 0.3 }}
              >
                <div className="relative h-32 bg-gradient-to-r from-primary to-primary/60 flex items-center justify-center">
                  <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="absolute -bottom-16 w-32 h-32 rounded-full border-4 border-background bg-card shadow-lg flex items-center justify-center"
                  >
                    <Image
                      src="/images/fast-food.png"
                      width={100}
                      height={100}
                      alt="Logo"
                      className="rounded-full"
                    />
                  </motion.div>
                </div>

                <div className="pt-20 px-8 pb-8 bg-gradient-to-br from-[#A1C4FD] to-[#C2E9FB]">
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-6"
                    >
                      <motion.div variants={itemVariants}>
                        <h1 className="text-2xl font-bold text-center mb-6">
                          {isotpsent
                            ? "Verify Your Identity"
                            : "Hungry? Let's get you in"}
                        </h1>
                      </motion.div>

                      <AnimatePresence mode="wait">
                        {!isotpsent ? (
                          <motion.div
                            key="initial-form"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="space-y-4"
                          >
                            <motion.div variants={itemVariants}>
                              <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Your Name</FormLabel>
                                    <FormControl>
                                      <Input
                                        className="bg-background/50 border-input focus:border-primary transition-all duration-300"
                                        disabled={isotpsent || isLoading}
                                        placeholder="Enter your name"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </motion.div>

                            <motion.div variants={itemVariants}>
                              <FormField
                                control={form.control}
                                name="phoneNumber"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Mobile Number</FormLabel>
                                    <FormControl>
                                      <Input
                                        className="bg-background/50 border-input focus:border-primary transition-all duration-300"
                                        disabled={isotpsent || isLoading}
                                        type="tel"
                                        placeholder="+91 1234567890"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </motion.div>

                            <motion.div variants={itemVariants}>
                              <Button
                                type="submit"
                                className="w-full group"
                                disabled={isLoading}
                              >
                                {isLoading ? (
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                  <>
                                    <span>Get OTP</span>
                                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                  </>
                                )}
                              </Button>
                            </motion.div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="otp-form"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="space-y-4"
                          >
                            <motion.div
                              variants={itemVariants}
                              className="flex items-center gap-2"
                            >
                              <FormField
                                control={form.control}
                                name="phoneNumber"
                                render={({ field }) => (
                                  <FormItem className="flex-1">
                                    <FormLabel>Mobile Number</FormLabel>
                                    <div className="flex items-center">
                                      <Input
                                        className="bg-background/50 border-input"
                                        disabled={true}
                                        type="tel"
                                        {...field}
                                      />
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="ml-2"
                                        onClick={() => {
                                          form.reset();
                                          refresh();
                                        }}
                                      >
                                        <Pencil className="h-4 w-4" />
                                      </Button>
                                    </div>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </motion.div>

                            <motion.div variants={itemVariants}>
                              <FormField
                                control={form.control}
                                name="otp"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>OTP Code</FormLabel>
                                    <FormControl>
                                      <Input
                                        className="bg-background/50 border-input focus:border-primary text-center text-lg tracking-widest"
                                        placeholder="• • • • • •"
                                        autoComplete="one-time-code"
                                        maxLength={6}
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </motion.div>

                            <motion.div variants={itemVariants}>
                              <Button
                                type="submit"
                                className="w-full group"
                                disabled={isLoading}
                              >
                                {isLoading ? (
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                  <>
                                    <span>Verify</span>
                                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                  </>
                                )}
                              </Button>
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <motion.div
                        variants={itemVariants}
                        className="relative flex items-center justify-center"
                      >
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-muted"></div>
                        </div>
                        <div className="relative bg-card px-4 text-sm text-muted-foreground">
                          Or continue with
                        </div>
                      </motion.div>

                      <motion.div variants={itemVariants}>
                        <Button
                          variant="outline"
                          className="w-full relative hover:bg-blue-400 overflow-hidden bg-blue-300 group"
                          onClick={() => {
                            setIsLoading(true);
                            signIn("google", {
                              callbackUrl:
                                callbackUrl ||
                                `${process.env.NEXT_PUBLIC_BASE_URL}`,
                            });
                          }}
                          type="button"
                          disabled={isLoading}
                        >
                          <div className="absolute inset-0 w-0 bg-primary/10 transition-all duration-300 group-hover:w-full"></div>
                          <div className="relative flex items-center justify-center gap-2">
                            <Image
                              src="/googleLogo.svg"
                              width={60}
                              height={60}
                              alt="Google Logo"
                              className="rounded-full"
                            />
                          </div>
                        </Button>
                      </motion.div>
                    </form>
                  </Form>
                </div>
              </motion.div>

              <motion.p
                variants={itemVariants}
                className="text-center text-sm text-muted-foreground mt-4"
              >
                By signing in, you agree to our{" "}
                <Link
                  href="#"
                  className="underline underline-offset-4 hover:text-primary"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="#"
                  className="underline underline-offset-4 hover:text-primary"
                >
                  Privacy Policy
                </Link>
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LoginPage;
