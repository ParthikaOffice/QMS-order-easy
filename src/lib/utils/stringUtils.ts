import { PageProps } from "@/types";
import { OTP_HASH_NAME } from "./dateUtils";

export const formateVerifyHashString = ({
    phone,
    otp,
  }: {
    phone: string;
    otp: string | number;
  }) => {
    return `${phone}|${otp}`;
  };
  
export const createQueryString = (
  searchParams: PageProps["searchParams"],
  changeParams?: PageProps["searchParams"],
): string => {
  if (changeParams) {
    searchParams = { ...searchParams, ...changeParams };
  }
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (value === "") {
      return;
    }
    params.set(key, value.toString());
  });
  return `?${params.toString()}`;
};
export function searchParamsToObject(
  searchParams: string,
): PageProps["searchParams"] {
  const params = new URLSearchParams(searchParams);
  const obj: Record<string, string> = {};
  params.forEach((value, key) => {
    obj[key] = value;
  });

  return obj;
}
  export const getOtpRedirectUrl = ({
    searchParams,
    phone,
    name,
    hash,
    basePath,
    callbackUrl,
  }: {
    name: string;
    hash: string;
    phone: string;
    searchParams?: string;
    basePath?: string;
    callbackUrl?: string;
  }) => {
    const updateSearchParams = createQueryString(
      searchParamsToObject(searchParams || ""),
      {
        name: name,
        phone: phone,
        [OTP_HASH_NAME]: hash,
        callbackUrl: callbackUrl!,
      },
    );
    return `${basePath || "/"}${updateSearchParams}`;
  };