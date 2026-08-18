import type {
  AccountType,
  Direction,
  ForwardTest,
  ForwardTestStatus,
  JournalEntryType,
  PsychologyTags,
  RuleState,
  ScreenshotCategory,
  Setup,
  SetupGrade,
  Strategy,
  StrategyRuleSet,
  StrategyStatus,
  StrategyVersion,
  Trade,
  TradeRuleCheck,
  TradeScreenshot
} from "@/types/domain";

export type StrategyRow = {
  id: string;
  name: string;
  description: string;
  market: string;
  instrument: string;
  timeframe: string;
  trading_session: string;
  entry_rules: string[];
  exit_rules: string[];
  stop_loss_rules: string[];
  take_profit_rules: string[];
  risk_rules: string[];
  filters: string[];
  invalidation_conditions: string[];
  status: StrategyStatus;
  created_at: string;
  updated_at: string;
};

export type StrategyVersionRow = {
  id: string;
  strategy_id: string;
  version_name: string;
  notes: string;
  rules_snapshot: StrategyRuleSet;
  created_at: string;
};

export type SetupRow = {
  id: string;
  strategy_id: string;
  name: string;
  description: string;
  checklist: string[];
  example_screenshots: string[];
  active: boolean;
};

export type ForwardTestRow = {
  id: string;
  name: string;
  strategy_id: string;
  strategy_version_id: string;
  start_date: string;
  end_date: string | null;
  target_trade_count: number | string;
  account_type: AccountType;
  default_risk_percent: number | string;
  status: ForwardTestStatus;
  notes: string;
  created_at: string;
};

export type TradeRuleCheckRow = {
  id: string;
  label: string;
  state: RuleState;
  sort_order?: number;
};

export type TradeScreenshotRow = {
  id: string;
  journal_entry_id: string;
  category: ScreenshotCategory;
  storage_path: string;
  caption: string | null;
  created_at: string;
  signedUrl?: string;
};

export type JournalEntryRow = {
  id: string;
  entry_type: JournalEntryType;
  trade_date: string;
  entry_time: string | null;
  exit_time: string | null;
  symbol: string;
  market: string;
  direction: Direction | null;
  account_type: AccountType;
  forward_test_id: string | null;
  strategy_id: string | null;
  strategy_version_id: string | null;
  setup_id: string | null;
  entry_price: number | string | null;
  stop_price: number | string | null;
  initial_target_price: number | string | null;
  exit_price: number | string | null;
  position_size: number | string | null;
  account_balance: number | string | null;
  risk_percent: number | string | null;
  risk_amount: number | string | null;
  planned_rr: number | string | null;
  realized_r: number | string | null;
  money_pnl: number | string | null;
  market_condition: string | null;
  session: string | null;
  day_of_week: string | null;
  trend_state: "trend" | "range" | "mixed" | null;
  volatility: "low" | "normal" | "high" | null;
  news_environment: string | null;
  custom_tags: string[];
  setup_grade: SetupGrade | null;
  psychology: PsychologyTags;
  thesis: string | null;
  execution_notes: string | null;
  mistake: string | null;
  lesson_learned: string | null;
  post_trade_review: string | null;
  missed_reason: string | null;
  expected_outcome: string | null;
  created_at: string;
  updated_at: string;
  trade_rule_checks?: TradeRuleCheckRow[];
  trade_screenshots?: TradeScreenshotRow[];
};

export function mapStrategy(row: StrategyRow): Strategy {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    market: row.market,
    instrument: row.instrument,
    timeframe: row.timeframe,
    tradingSession: row.trading_session,
    status: row.status,
    rules: {
      entryRules: row.entry_rules ?? [],
      exitRules: row.exit_rules ?? [],
      stopLossRules: row.stop_loss_rules ?? [],
      takeProfitRules: row.take_profit_rules ?? [],
      riskRules: row.risk_rules ?? [],
      filters: row.filters ?? [],
      invalidationConditions: row.invalidation_conditions ?? []
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function mapStrategyVersion(row: StrategyVersionRow): StrategyVersion {
  return {
    id: row.id,
    strategyId: row.strategy_id,
    versionName: row.version_name,
    notes: row.notes,
    rulesSnapshot: row.rules_snapshot,
    createdAt: row.created_at
  };
}

export function mapSetup(row: SetupRow): Setup {
  return {
    id: row.id,
    strategyId: row.strategy_id,
    name: row.name,
    description: row.description,
    checklist: row.checklist ?? [],
    exampleScreenshots: row.example_screenshots ?? [],
    active: row.active
  };
}

export function mapForwardTest(row: ForwardTestRow): ForwardTest {
  return {
    id: row.id,
    name: row.name,
    strategyId: row.strategy_id,
    strategyVersionId: row.strategy_version_id,
    startDate: row.start_date,
    endDate: row.end_date ?? undefined,
    targetTradeCount: toNumber(row.target_trade_count) ?? 0,
    accountType: row.account_type,
    defaultRiskPercent: toNumber(row.default_risk_percent) ?? 0,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at
  };
}

export function mapTrade(row: JournalEntryRow): Trade {
  return {
    id: row.id,
    entryType: row.entry_type,
    date: row.trade_date,
    entryTime: stripSeconds(row.entry_time),
    exitTime: stripSeconds(row.exit_time),
    symbol: row.symbol,
    market: row.market,
    direction: row.direction ?? undefined,
    accountType: row.account_type,
    forwardTestId: row.forward_test_id ?? undefined,
    strategyId: row.strategy_id ?? undefined,
    strategyVersionId: row.strategy_version_id ?? undefined,
    setupId: row.setup_id ?? undefined,
    entryPrice: toNumber(row.entry_price),
    stopPrice: toNumber(row.stop_price),
    initialTargetPrice: toNumber(row.initial_target_price),
    exitPrice: toNumber(row.exit_price),
    positionSize: toNumber(row.position_size),
    accountBalance: toNumber(row.account_balance),
    riskPercent: toNumber(row.risk_percent),
    riskAmount: toNumber(row.risk_amount),
    plannedRr: toNumber(row.planned_rr),
    realizedR: toNumber(row.realized_r),
    moneyPnl: toNumber(row.money_pnl),
    marketCondition: row.market_condition ?? undefined,
    session: row.session ?? undefined,
    dayOfWeek: row.day_of_week ?? getDayOfWeek(row.trade_date),
    trendState: row.trend_state ?? undefined,
    volatility: row.volatility ?? undefined,
    newsEnvironment: row.news_environment ?? undefined,
    customTags: row.custom_tags ?? [],
    setupGrade: row.setup_grade ?? undefined,
    psychology: row.psychology ?? {},
    thesis: row.thesis ?? undefined,
    executionNotes: row.execution_notes ?? undefined,
    mistake: row.mistake ?? undefined,
    lessonLearned: row.lesson_learned ?? undefined,
    postTradeReview: row.post_trade_review ?? undefined,
    missedReason: row.missed_reason ?? undefined,
    expectedOutcome: row.expected_outcome ?? undefined,
    ruleChecks: (row.trade_rule_checks ?? []).map(mapRuleCheck),
    screenshots: (row.trade_screenshots ?? []).map(mapScreenshot),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function mapRuleCheck(row: TradeRuleCheckRow): TradeRuleCheck {
  return {
    id: row.id,
    label: row.label,
    state: row.state
  };
}

export function mapScreenshot(row: TradeScreenshotRow): TradeScreenshot {
  return {
    id: row.id,
    tradeId: row.journal_entry_id,
    category: row.category,
    storagePath: row.storage_path,
    publicUrl: row.signedUrl,
    caption: row.caption ?? undefined,
    createdAt: row.created_at
  };
}

export function splitLines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function splitCsv(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function optionalString(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text || null;
}

export function optionalNumber(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim().replace(/^\+/, "");
  if (!text) {
    return null;
  }
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

function toNumber(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function stripSeconds(value: string | null) {
  return value ? value.slice(0, 5) : undefined;
}

function getDayOfWeek(date: string) {
  return new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date(`${date}T12:00:00`));
}
