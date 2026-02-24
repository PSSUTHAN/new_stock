-- ============================================================
--  new_stock_backend – MySQL Schema
--  Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS stock_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stock_db;

-- ── Users ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    email            VARCHAR(255) NOT NULL UNIQUE,
    username         VARCHAR(100) NOT NULL UNIQUE,
    hashed_password  VARCHAR(255) NOT NULL,
    is_active        TINYINT(1)  NOT NULL DEFAULT 1,
    is_admin         TINYINT(1)  NOT NULL DEFAULT 0,
    created_at       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX ix_users_email (email),
    INDEX ix_users_username (username)
) ENGINE=InnoDB;

-- ── Stocks master ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stocks (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    symbol      VARCHAR(20)  NOT NULL UNIQUE,
    name        VARCHAR(255) NOT NULL,
    exchange    VARCHAR(50),
    sector      VARCHAR(100),
    industry    VARCHAR(100),
    currency    VARCHAR(10)  NOT NULL DEFAULT 'INR',
    description TEXT,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX ix_stocks_symbol (symbol)
) ENGINE=InnoDB;

-- ── Latest / live prices ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_prices (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    symbol       VARCHAR(20) NOT NULL,
    open         DOUBLE,
    high         DOUBLE,
    low          DOUBLE,
    close        DOUBLE,
    volume       BIGINT,
    `change`     DOUBLE,
    change_pct   DOUBLE,
    market_cap   DOUBLE,
    pe_ratio     DOUBLE,
    week_52_high DOUBLE,
    week_52_low  DOUBLE,
    fetched_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX ix_stock_prices_symbol (symbol),
    INDEX ix_stock_prices_symbol_fetched (symbol, fetched_at)
) ENGINE=InnoDB;

-- ── OHLCV history ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_history (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    symbol    VARCHAR(20) NOT NULL,
    `date`    DATETIME    NOT NULL,
    open      DOUBLE,
    high      DOUBLE,
    low       DOUBLE,
    close     DOUBLE,
    volume    BIGINT,
    adj_close DOUBLE,
    INDEX ix_stock_history_symbol (symbol),
    INDEX ix_stock_history_symbol_date (symbol, `date`)
) ENGINE=InnoDB;

-- ── Portfolios ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS portfolios (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL UNIQUE,
    name       VARCHAR(100) NOT NULL DEFAULT 'My Portfolio',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Holdings ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS holdings (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    portfolio_id   INT NOT NULL,
    symbol         VARCHAR(20) NOT NULL,
    stock_name     VARCHAR(255),
    quantity       DOUBLE NOT NULL,
    avg_buy_price  DOUBLE NOT NULL,
    buy_date       DATETIME,
    notes          TEXT,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (portfolio_id) REFERENCES portfolios(id) ON DELETE CASCADE,
    INDEX ix_holdings_symbol (symbol)
) ENGINE=InnoDB;

-- ── Watchlist ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS watchlist (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    symbol     VARCHAR(20) NOT NULL,
    stock_name VARCHAR(255),
    notes      TEXT,
    added_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Price Alerts ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS price_alerts (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    symbol        VARCHAR(20) NOT NULL,
    `condition`   VARCHAR(10) NOT NULL COMMENT 'above | below',
    target_price  DOUBLE NOT NULL,
    is_active     TINYINT(1) NOT NULL DEFAULT 1,
    triggered_at  DATETIME,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX ix_price_alerts_symbol (symbol)
) ENGINE=InnoDB;

-- ── AI Sessions ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_sessions (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT NOT NULL,
    symbol       VARCHAR(20),
    session_type VARCHAR(50) NOT NULL DEFAULT 'general',
    prompt       TEXT NOT NULL,
    response     TEXT NOT NULL,
    model_used   VARCHAR(100) NOT NULL DEFAULT 'gemini-1.5-flash',
    tokens_used  INT DEFAULT 0,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX ix_ai_sessions_user_id (user_id),
    INDEX ix_ai_sessions_created_at (created_at)
) ENGINE=InnoDB;

-- ── Seed: common Indian stocks ────────────────────────────────────────────────
INSERT IGNORE INTO stocks (symbol, name, exchange, sector, currency) VALUES
('RELIANCE.NS', 'Reliance Industries Ltd',        'NSE', 'Energy',          'INR'),
('TCS.NS',      'Tata Consultancy Services Ltd',  'NSE', 'Technology',       'INR'),
('INFY.NS',     'Infosys Ltd',                    'NSE', 'Technology',       'INR'),
('HDFCBANK.NS', 'HDFC Bank Ltd',                  'NSE', 'Financial',        'INR'),
('ICICIBANK.NS','ICICI Bank Ltd',                 'NSE', 'Financial',        'INR'),
('WIPRO.NS',    'Wipro Ltd',                      'NSE', 'Technology',       'INR'),
('SBIN.NS',     'State Bank of India',            'NSE', 'Financial',        'INR'),
('BHARTIARTL.NS','Bharti Airtel Ltd',             'NSE', 'Telecom',          'INR'),
('HINDUNILVR.NS','Hindustan Unilever Ltd',        'NSE', 'Consumer Goods',   'INR'),
('KOTAKBANK.NS','Kotak Mahindra Bank Ltd',         'NSE', 'Financial',        'INR');
