-- CreateTable
CREATE TABLE "portfolio_daily_snapshots" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "total_portfolio_value" DECIMAL(18,2) NOT NULL,
    "cash_balance" DECIMAL(18,2) NOT NULL,
    "stocks_market_value" DECIMAL(18,2) NOT NULL,
    "period_return_pct" DECIMAL(10,4),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "portfolio_daily_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "portfolio_daily_snapshots_user_id_snapshot_date_idx" ON "portfolio_daily_snapshots"("user_id", "snapshot_date");

-- CreateIndex
CREATE UNIQUE INDEX "uq_portfolio_snapshot_user_date" ON "portfolio_daily_snapshots"("user_id", "snapshot_date");

-- AddForeignKey
ALTER TABLE "portfolio_daily_snapshots" ADD CONSTRAINT "portfolio_daily_snapshots_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

