import { signIn } from "@/config/authConfig";
import { LOGIN_REDIRECT } from "@/config/routesConfig";
import { db } from "@/lib/db/db";
import { franchise, users } from "@/lib/db/schema";
import { normalizePhoneNumber } from "@/lib/utils/numberUtils";
import {
  formateVerifyHashString,
  getOtpRedirectUrl,
} from "@/lib/utils/stringUtils";
import HashService from "@/service/hashServices";
import otpService from "@/service/otpService";
import SendService from "@/service/sendService";
import { LoginVerificationStage } from "@/types/enum";
import { loginSchema } from "@/zodSchema/authSchema";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { outlets } from "@/lib/db/schema";

const createUser = async (name: string, phone: string, franchiseId: string) => {
  try {
    const [exisingUser] = await db
      .select()
      .from(users)
      .where(eq(users.phone, phone));

    if (exisingUser) {
      return exisingUser;
    }

    return await db
      .insert(users)
      .values({
        name,
        phone,
        franchiseId,
      })
      .onConflictDoNothing();
  } catch (error) {
    throw new Error(`Failed to create user: ${error}`);
  }
};

const authRoute = new Hono().post(
  "/login",
  zValidator("json", loginSchema), // Validate request using loginSchema
  async (c) => {
    const {
      phoneNumber,
      otp,
      hash: otphash,
      stage,
      name,
      callbackUrl,
    } = c.req.valid("json");
    const normalizedPhone = normalizePhoneNumber(phoneNumber, "IN");

    let franchiseId: string | undefined = undefined; // Declare outside
    if (callbackUrl !== "") {
      const pathSegments = callbackUrl.split("/");
      franchiseId = pathSegments.length > 2 ? pathSegments[2] : undefined;
    }
    if (!normalizedPhone) {
      return c.json({ message: "Invalid phone number" }, 400);
    }

    const createOtp = otpService.generateOTP().toString(); // Creates new OTP
    const hash = HashService.generateHash(
      formateVerifyHashString({
        phone: normalizedPhone,
        otp: createOtp,
        // role: role,
      })
    ); // Creates hashed OTP

    const user = {
      phone: normalizedPhone,
      name: name,
      franchiseId: franchiseId,
    };

    switch (stage) {
      case LoginVerificationStage.Initial: {
        const redirectUrl = await getOtpRedirectUrl({
          hash,
          phone: normalizedPhone,
          name: name,
          basePath: LOGIN_REDIRECT,
          callbackUrl: callbackUrl!,
        });

        const isOtpSent = await SendService.sendSMS();

        if (!isOtpSent) {
          return c.json({ message: "Error sending OTP" }, 500);
        }
        return c.json({
          message: `your otp is : ${createOtp}`,
          stage: LoginVerificationStage.OTPSent,
          data: { redirect: redirectUrl, hash },
        });
      }

      case LoginVerificationStage.OTPVerify: {
        if (!otp || !otphash) {
          return c.json(
            { message: "OTP is required in the OTP Verify stage." },
            400
          );
        }

        const normalizedPhone = normalizePhoneNumber(phoneNumber, "IN");
        if (!normalizedPhone) {
          return c.json({ message: "Invalid phone number" }, 400);
        }
        const isValid = otpService.verifyotp(
          otphash,
          formateVerifyHashString({ phone: normalizedPhone, otp })
        );

        if (!isValid) {
          return c.json({ message: "Invalid OTP" }, 400);
        }

        let redirect = "/";
        if (franchiseId) {
          redirect =`/home/${franchiseId}`;
        }
        const existingUser = await createUser(
          user.name,
          user.phone,
          user.franchiseId || ""
        );
        const [isFranchiseAdmin] = await db
        .select()
        .from(franchise)
        .where(eq(franchise.phoneNumber, user.phone));

        if(isFranchiseAdmin){
          await db
          .update(users)
          .set({ role: "ADMIN" }) // Assign ADMIN role
          .where(eq(users.phone, user.phone));
        }


        if ("role" in existingUser && existingUser.role === "ADMIN") {
          const [franchiseAdmin] = await db
          .select({ id: franchise.id, expireAt: franchise.expireAt })
          .from(franchise)
          .where(eq(franchise.phoneNumber, user.phone));
          redirect = `/admin/${franchiseAdmin.id}/outlet`;
          const isExpiringSoon =(franchiseAdmin && new Date(franchiseAdmin.expireAt).getTime() <= new Date().getTime() + 5 * 24 * 60 * 60 * 1000);
          if (isExpiringSoon) {
            redirect = `/admin/${franchiseAdmin.id}/outlet`;
          }
        }

        const outlet = await db
          .select({ id: outlets.id })
          .from(outlets)
          .where(eq(outlets.phoneNumber, user.phone));

        await signIn("credentials", {
          name: user.name,
          phone: user.phone,
          // role: users.role,
          redirect: false,
        });
        if (outlet.length) {
          await db
            .update(users)
            .set({ role: "RECEPTIONIST" }) // Assign RECEPTIONIST role
            .where(eq(users.phone, user.phone));
          redirect = `/admin/${franchiseId}/outlet/o/${outlet[0].id}`;
        }
        if (franchiseId) {
          const [franchiseExpired] = await db
            .select()
            .from(franchise)
            .where(eq(franchise.id, franchiseId!));
          if (franchiseExpired && franchiseExpired.expireAt <= new Date()) {
            redirect = `/serviceexpired?callback=${callbackUrl}`;
          }
        }

        if ("role" in existingUser && existingUser.role === "SUPERADMIN") {
          redirect = `/admin`;
        }
        return c.json({
          message: "OTP verified successfully",
          stage: LoginVerificationStage.OTPVerified,
          data: { redirect: redirect, hash },
        });
      }

      default:
        return c.json({ message: "Invalid stage" }, 400);
    }
  }
);

export default authRoute;
export type AppType = typeof authRoute;