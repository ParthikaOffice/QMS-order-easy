// "use client";

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
// import { LogOut, User } from "lucide-react";
// import { useCurrentUser } from "@/hooks/useCurrentUser";
// import LoginButton from "@/components/buttons/LoginButton";
// import { usePathname, useRouter } from "next/navigation";
// import { Button } from "@/components/ui/button";
// import { signOut } from "next-auth/react";
// import { LOGIN_REDIRECT } from "@/config/routesConfig";

// export const UserButton = () => {
//   const user = useCurrentUser();
//   const router = useRouter();
//   const pathName = usePathname();

//   const onClick = async () => {
//     await signOut({
//       callbackUrl: `${LOGIN_REDIRECT}?callbackUrl=${encodeURIComponent(
//         pathName
//       )}`,
//     });
//     router.refresh();
//   };
//   return (
//     <>
//       {user?.id ? (
//         <DropdownMenu modal={false}>
//           <DropdownMenuTrigger>
//             <Avatar key={user?.image}>
//               <AvatarImage src={user?.image || ""} />
//               <AvatarFallback className="bg-primary">
//                 <User className="text-primary-foreground" />
//               </AvatarFallback>
//             </Avatar>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent className="space-y-2 " align="end">
//   <div
//   >
//     <li>
//       <span className="text-lg">Name: {user.name}</span>
//     </li>
//     {user.phone && (
//       <li>
//         <span className="text-lg">Phone: {user.phone}</span>
//       </li>
//     )}
//     {user.email && (
//       <li>
//         <span className="text-lg">Email: {user.email}</span>
//       </li>
//     )}
//   </div>
//             <DropdownMenuItem
//   onClick={onClick}
//   className="relative z-10 flex flex-col cursor-pointer gap-4 p-2"
// >

//   {/* Logout Button */}
//   <Button
//     type="button"
//     className=" hover:border-black"
//     variant="ghost"
//   >
//     <LogOut className="h-5 w-5 mr-2" />
//     <span className="text-lg">Logout</span>
//   </Button>
// </DropdownMenuItem>

//           </DropdownMenuContent>
//         </DropdownMenu>
//       ) : (
//         <LoginButton />
//       )}
//     </>
//   );
// };
"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, User } from "lucide-react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import LoginButton from "@/components/buttons/LoginButton";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";
import { LOGIN_REDIRECT } from "@/config/routesConfig";

export const UserButton = () => {
  const user = useCurrentUser();
  const router = useRouter();
  const pathName = usePathname();

  const onClick = async () => {
    await signOut({
      callbackUrl: `${LOGIN_REDIRECT}?callbackUrl=${encodeURIComponent(pathName)}`,
    });
    router.refresh();
  };

  return (
    <>
      {user?.id ? (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <div className="cursor-pointer hover:scale-105 transition-transform duration-200">
              <Avatar className="ring-2 ring-primary hover:ring-offset-2 hover:ring-offset-background transition">
                <AvatarImage src={user?.image || ""} />
                <AvatarFallback className="bg-primary text-white">
                  <User className="w-4 h-4" />
                </AvatarFallback>
              </Avatar>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-64 rounded-xl shadow-xl p-4 bg-background border space-y-4 animate-in fade-in slide-in-from-top-1"
          >
            <div className="space-y-1">
              <p className="text-lg font-semibold text-foreground">👋 Hello, {user.name?.split(" ")[0] || "User"}!</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {user.name && <li><span className="block">👤 {user.name}</span></li>}
                {user.phone && <li><span className="block">📞 {user.phone}</span></li>}
                {user.email && <li><span className="block">📧 {user.email}</span></li>}
              </ul>
            </div>

            <DropdownMenuItem asChild>
              <Button
                onClick={onClick}
                variant="destructive"
                className="w-full justify-start gap-2 text-base font-medium"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </Button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <LoginButton />
      )}
    </>
  );
};
