CREATE TYPE "public"."billstatus" AS ENUM('PAID', 'UNPAID');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'CANCELED');--> statement-breakpoint
CREATE TYPE "public"."UserRole" AS ENUM('SUPERADMIN', 'ADMIN', 'USER', 'RECEPTIONIST');--> statement-breakpoint
CREATE TABLE "OrderItems" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	"image" text NOT NULL,
	"name" text NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"quantity" numeric(10, 2) DEFAULT '1' NOT NULL,
	"orderId" text,
	"userId" text NOT NULL,
	"menuId" text,
	"outletId" text
);
--> statement-breakpoint
CREATE TABLE "account" (
	"userId" text NOT NULL,
	"type" text NOT NULL,
	"provider" text NOT NULL,
	"providerAccountId" text NOT NULL,
	"refresh_token" text,
	"access_token" text,
	"expires_at" integer,
	"token_type" text,
	"scope" text,
	"id_token" text,
	"session_state" text
);
--> statement-breakpoint
CREATE TABLE "franchise" (
	"name" text NOT NULL,
	"expire_at" timestamp NOT NULL,
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "franchiseHistory" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	"name" text NOT NULL,
	"franchiseId" text NOT NULL,
	"lastAllortedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	"status" "status" DEFAULT 'PENDING' NOT NULL,
	"userId" text NOT NULL,
	"outletId" text NOT NULL,
	"totalPrice" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menu" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	"image" text NOT NULL,
	"name" text NOT NULL,
	"fakePrice" numeric(10, 2) NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"outletId" text,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "token" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	"userId" text NOT NULL,
	"outletId" text NOT NULL,
	"token" numeric NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outlet" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	"name" text NOT NULL,
	"description" text NOT NULL,
	"userId" text NOT NULL,
	"image" text NOT NULL,
	"phone" varchar(20) NOT NULL,
	"franchiseId" text NOT NULL,
	"openingTime" varchar(20) NOT NULL,
	"closingTime" varchar(20) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	"outletId" text NOT NULL,
	"userId" text NOT NULL,
	"rating" integer NOT NULL,
	"comment" text
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text,
	"email" text,
	"emailVerified" timestamp,
	"image" text,
	"phone" varchar(20) DEFAULT '',
	"role" "UserRole" DEFAULT 'USER' NOT NULL,
	"franchiseId" text
);
--> statement-breakpoint
ALTER TABLE "OrderItems" ADD CONSTRAINT "OrderItems_orderId_orders_id_fk" FOREIGN KEY ("orderId") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "OrderItems" ADD CONSTRAINT "OrderItems_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "OrderItems" ADD CONSTRAINT "OrderItems_menuId_menu_id_fk" FOREIGN KEY ("menuId") REFERENCES "public"."menu"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "OrderItems" ADD CONSTRAINT "OrderItems_outletId_outlet_id_fk" FOREIGN KEY ("outletId") REFERENCES "public"."outlet"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "franchiseHistory" ADD CONSTRAINT "franchiseHistory_name_franchise_name_fk" FOREIGN KEY ("name") REFERENCES "public"."franchise"("name") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "franchiseHistory" ADD CONSTRAINT "franchiseHistory_franchiseId_franchise_id_fk" FOREIGN KEY ("franchiseId") REFERENCES "public"."franchise"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_outletId_outlet_id_fk" FOREIGN KEY ("outletId") REFERENCES "public"."outlet"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "menu" ADD CONSTRAINT "menu_outletId_outlet_id_fk" FOREIGN KEY ("outletId") REFERENCES "public"."outlet"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "token" ADD CONSTRAINT "token_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "token" ADD CONSTRAINT "token_outletId_outlet_id_fk" FOREIGN KEY ("outletId") REFERENCES "public"."outlet"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "outlet" ADD CONSTRAINT "outlet_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "outlet" ADD CONSTRAINT "outlet_franchiseId_franchise_id_fk" FOREIGN KEY ("franchiseId") REFERENCES "public"."franchise"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_outletId_outlet_id_fk" FOREIGN KEY ("outletId") REFERENCES "public"."outlet"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_franchiseId_franchise_id_fk" FOREIGN KEY ("franchiseId") REFERENCES "public"."franchise"("id") ON DELETE cascade ON UPDATE cascade;