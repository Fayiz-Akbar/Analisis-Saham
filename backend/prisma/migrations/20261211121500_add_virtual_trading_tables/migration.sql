-- AlterTable
ALTER TABLE "users" ADD COLUMN     "initial_virtual_capital" DECIMAL(18,2) NOT NULL DEFAULT 10000000,
ADD COLUMN     "virtual_balance" DECIMAL(18,2) NOT NULL DEFAULT 10000000;

-- CreateTable
CREATE TABLE "virtual_holdings" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "symbol" VARCHAR(10) NOT NULL,
    "lots" INTEGER NOT NULL,
    "shares" INTEGER NOT NULL,
    "avg_buy_price" DECIMAL(15,2) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "virtual_holdings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "virtual_transactions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "symbol" VARCHAR(10) NOT NULL,
    "transaction_type" "TransactionType" NOT NULL,
    "lots" INTEGER NOT NULL,
    "shares" INTEGER NOT NULL,
    "price_per_share" DECIMAL(15,2) NOT NULL,
    "total_amount" DECIMAL(18,2) NOT NULL,
    "realized_pnl" DECIMAL(18,2),
    "price_source" VARCHAR(80) NOT NULL DEFAULT 'Yahoo Finance / IDX Cache',
    "price_timestamp" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "transaction_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "virtual_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "virtual_holdings_user_id_idx" ON "virtual_holdings"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_virtual_holding_user_symbol" ON "virtual_holdings"("user_id", "symbol");

-- CreateIndex
CREATE INDEX "virtual_transactions_user_id_transaction_date_idx" ON "virtual_transactions"("user_id", "transaction_date");

-- CreateIndex
CREATE INDEX "virtual_transactions_user_id_symbol_idx" ON "virtual_transactions"("user_id", "symbol");

-- CreateIndex
CREATE INDEX "portfolio_transactions_user_id_transaction_date_idx" ON "portfolio_transactions"("user_id", "transaction_date");

-- CreateIndex
CREATE INDEX "portfolio_transactions_user_id_symbol_idx" ON "portfolio_transactions"("user_id", "symbol");

-- AddForeignKey
ALTER TABLE "virtual_holdings" ADD CONSTRAINT "virtual_holdings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "virtual_holdings" ADD CONSTRAINT "virtual_holdings_symbol_fkey" FOREIGN KEY ("symbol") REFERENCES "stocks"("symbol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "virtual_transactions" ADD CONSTRAINT "virtual_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "virtual_transactions" ADD CONSTRAINT "virtual_transactions_symbol_fkey" FOREIGN KEY ("symbol") REFERENCES "stocks"("symbol") ON DELETE RESTRICT ON UPDATE CASCADE;

