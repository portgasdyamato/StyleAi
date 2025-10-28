DO $$ 
BEGIN
    -- Drop existing tables if they exist
    DROP TABLE IF EXISTS outfits CASCADE;
    DROP TABLE IF EXISTS garments CASCADE;
    DROP TABLE IF EXISTS users CASCADE;

    -- Create tables
    CREATE TABLE "users" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "username" text NOT NULL,
        "password" text NOT NULL,
        "email" text,
        "display_name" text,
        "avatar_url" text,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "users_username_unique" UNIQUE("username")
    );

    CREATE TABLE "garments" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "user_id" varchar NOT NULL,
        "image_url" text NOT NULL,
        "type" text NOT NULL,
        "color" text NOT NULL,
        "pattern" text NOT NULL,
        "formality" text NOT NULL,
        "season" text,
        "brand" text,
        "notes" text,
        "last_worn_date" timestamp,
        "favorite" integer DEFAULT 0 NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
    );

    CREATE TABLE "outfits" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "user_id" varchar NOT NULL,
        "title" text NOT NULL,
        "occasion" text NOT NULL,
        "reasoning" text NOT NULL,
        "garment_ids" text[] NOT NULL,
        "favorite" integer DEFAULT 0 NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
    );
END $$;