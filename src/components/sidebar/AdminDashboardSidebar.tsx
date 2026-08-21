// "use client";
// import * as React from "react";
// import {
//   Sidebar,
//   SidebarContent,
//   SidebarGroup,
//   SidebarMenu,
//   SidebarMenuItem,
//   SidebarRail,
// } from "@/components/ui/sidebar";
// import { useParams, usePathname } from "next/navigation";
// import Link from "next/link";
// import { Button } from "../ui/button";

// export default function AdminDashboardSidebar({
//   ...props
// }: React.ComponentProps<typeof Sidebar>) {
//   const params = useParams();
//   const pathname = usePathname();

//   // This is sample data.
//   const data = {
//     navMain: [
//       {
//         title: "MENU",
//         url: "#",
//         items: [
//           {
//             title: "Franchise",
//             url: "/admin"
//           },
//           {
//             title: "Home",
//             url: `/home/${params.franchiseId||"48007811-b68d-4746-8450-9642c5e1a31d"}`
//           },
//         ],
//       },
//     ],
//   };
//   return (
//     <Sidebar {...props} className="bg-blue-200 border-blue-500">
    
//       <SidebarContent>
//         <SidebarGroup>
//           <SidebarMenu className="space-y-4">
//             {data.navMain.map((item) => (
//               <SidebarMenuItem key={item.url} className="space-y-2 item relative w-full">
//                 <h1 className="text-lg text-center md:text-black text-white">{item.title}</h1>
//                 {item.items.map((item) => {
//                   return (
//                     <Button
//                       key={`menu_${item.title}`}
//                       className="shadow-xl relative w-full bg-blue-300 border-2 border-blue-500 hover:bg-white/50 text-left"
//                       size="lg"
//                       variant={pathname === item.url ? "secondary" : "ghost"}
//                     >
//                       {item.title}
//                       <Link href={item.url} className="absolute inset-0"></Link>
//                     </Button>
//                   );
//                 })}
//               </SidebarMenuItem>
//             ))}
          
//           </SidebarMenu>
//         </SidebarGroup>
//       </SidebarContent>
//       <SidebarRail />
//     </Sidebar>
//   );
// }
"use client";
import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useParams, usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "../ui/button";

interface AdminDashboardSidebarProps extends React.ComponentProps<typeof Sidebar> {
  role: "ADMIN" | "SUPERADMIN" | "RECEPTIONIST" | "USER";
}

export default function AdminDashboardSidebar({
  role,
  ...props
}: AdminDashboardSidebarProps) {
  const params = useParams();
  const pathname = usePathname();

  const data = {
    navMain: [
      {
        title: "MENU",
        url: "#",
        items: [
          {
            title: "Franchise",
            url: "/admin",
            roles: ["SUPERADMIN"],
          },
          {
            title: "Home",
            url: params.franchiseId ? `/home/${params.franchiseId}` : "/",
            roles: ["SUPERADMIN", "ADMIN"],
          },
        ],
      },
    ],
  };

  return (
    <Sidebar {...props} className="bg-blue-200 border-blue-500">
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="space-y-4">
            {data.navMain.map((group) => (
              <SidebarMenuItem key={group.url} className="space-y-2 item relative w-full">
                <h1 className="text-lg text-center md:text-black text-white">{group.title}</h1>
                {group.items
                  .filter((item) => item.roles.includes(role))
                  .map((item) => (
                    <Button
                      key={`menu_${item.title}`}
                      className="shadow-xl relative w-full bg-blue-300 border-2 border-blue-500 hover:bg-white/50 text-left"
                      size="lg"
                      variant={pathname === item.url ? "secondary" : "ghost"}
                    >
                      {item.title}
                      <Link href={item.url} className="absolute inset-0" />
                    </Button>
                  ))}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
