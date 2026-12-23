-- Additive migration: persistent per-account AI Financial Assistant chat threads
CREATE TABLE IF NOT EXISTS "ai_chat_threads" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL DEFAULT 'New chat',
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "context_symbols" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "messages" JSONB NOT NULL DEFAULT '[]'::jsonb,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_chat_threads_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ai_chat_threads_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "ai_chat_threads_user_id_is_pinned_updated_at_idx"
    ON "ai_chat_threads"("user_id", "is_pinned", "updated_at");
