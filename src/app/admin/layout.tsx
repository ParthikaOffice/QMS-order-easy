import { UserButton } from "@/components/buttons/UserButton";
// import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import WhocanaccessSibebar from "@/components/WhocanaccessSibebar/WhocanaccessSibebar";
import { Children } from "@/types";

export default function AdminLayout({ children }: Children) {
 
  return (
    <SidebarProvider >
      <WhocanaccessSibebar/>
      <SidebarInset>
        <header className="bg-blue-200 shadow-md flex h-16 shrink-0 items-center justify-between gap-2 border-b border-blue-500 px-4">
          <div>
            <SidebarTrigger className="left-0" />
            {/* <Separator orientation="vertical" className="mr-2 h-4" /> */}
          </div>
          <div className="right-0">
            <UserButton />
          </div>
        </header>
        <div className="flex-1 bg-blue-200">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
