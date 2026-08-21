import LoginPage from "@/components/Log-in/loginPage";
import { Suspense } from "react";

const page = () => {
  return (
    <Suspense>
      <LoginPage/>
    </Suspense>
  );
};

export default page;
