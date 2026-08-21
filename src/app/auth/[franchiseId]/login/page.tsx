import LoginPage from "@/components/Log-in/loginPage";
import { Suspense } from "react";


const page = async () => {

  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
};

export default page;
