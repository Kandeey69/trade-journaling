export type StrategyStatus = "active" | "archived" | "researching";
export type ForwardTestStatus = "planned" | "active" | "paused" | "completed" | "abandoned";
export type AccountType = "simulation" | "funded-demo" | "live";
export type Direction = "long" | "short";
export type SetupGrade = "A+" | "A" | "B" | "C";
export type RuleState = "followed" | "violated" | "not_applicable";
export type JournalEntryType =
  | "trade_taken"
  | "valid_setup_missed"
  | "valid_setup_skipped"
  | "invalid_setup_observed"
  | "no_trade_day";
export type ScreenshotCategory = "before" | "entry" | "during" | "exit" | "review";

export interface StrategyRuleSet {
  entryRules: string[];
  exitRules: string[];
  stopLossRules: string[];
  takeProfitRules: string[];
  riskRules: string[];
  filters: string[];
  invalidationConditions: string[];
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  market: string;
  instrument: string;
  timeframe: string;
  tradingSession: string;
  status: StrategyStatus;
  rules: StrategyRuleSet;
  createdAt: string;
  updatedAt: string;
}

export interface StrategyVersion {
  id: string;
  strategyId: string;
  versionName: string;
  notes: string;
  rulesSnapshot: StrategyRuleSet;
  createdAt: string;
}

export interface Setup {
  id: string;
  strategyId: string;
  name: string;
  description: string;
  checklist: string[];
  exampleScreenshots: string[];
  active: boolean;
}

export interface ForwardTest {
  id: string;
  name: string;
  strategyId: string;
  strategyVersionId: string;
  startDate: string;
  endDate?: string;
  targetTradeCount: number;
  accountType: AccountType;
  defaultRiskPercent: number;
  status: ForwardTestStatus;
  notes: string;
  createdAt: string;
}

export interface TradeRuleCheck {
  id: string;
  label: string;
  state: RuleState;
}

export interface TradeScreenshot {
  id: string;
  tradeId: string;
  category: ScreenshotCategory;
  storagePath: string;
  publicUrl?: string;
  caption?: string;
  createdAt: string;
}

export interface PsychologyTags {
  confidence?: number;
  emotionalState?: string;
  hesitation?: boolean;
  fomo?: boolean;
  revengeTrading?: boolean;
  fear?: boolean;
  overconfidence?: boolean;
  calm?: boolean;
  focused?: boolean;
}

export interface Trade {
  id: string;
  entryType: JournalEntryType;
  date: string;
  entryTime?: string;
  exitTime?: string;
  symbol: string;
  market: string;
  direction?: Direction;
  accountType: AccountType;
  forwardTestId?: string;
  strategyId?: string;
  strategyVersionId?: string;
  setupId?: string;
  entryPrice?: number;
  stopPrice?: number;
  initialTargetPrice?: number;
  exitPrice?: number;
  positionSize?: number;
  accountBalance?: number;
  riskPercent?: number;
  riskAmount?: number;
  plannedRr?: number;
  realizedR?: number;
  moneyPnl?: number;
  marketCondition?: string;
  session?: string;
  dayOfWeek: string;
  trendState?: "trend" | "range" | "mixed";
  volatility?: "low" | "normal" | "high";
  newsEnvironment?: string;
  customTags: string[];
  setupGrade?: SetupGrade;
  psychology: PsychologyTags;
  thesis?: string;
  executionNotes?: string;
  mistake?: string;
  lessonLearned?: string;
  postTradeReview?: string;
  missedReason?: string;
  expectedOutcome?: string;
  ruleChecks: TradeRuleCheck[];
  screenshots: TradeScreenshot[];
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  type: "daily" | "weekly" | "monthly";
  periodStart: string;
  periodEnd: string;
  whatWentWell?: string;
  mistakes?: string;
  ruleAdherenceReflection?: string;
  importantObservation?: string;
  adjustmentNextSession?: string;
  bestTradeId?: string;
  worstTradeId?: string;
  biggestMistake?: string;
  bestExecution?: string;
  lessons?: string;
  focusNextPeriod?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PerformanceStats {
  tradeCount: number;
  wins: number;
  losses: number;
  breakeven: number;
  winRate: number;
  totalR: number;
  averageR: number;
  expectancy: number;
  averageWinner: number;
  averageLoser: number;
  profitFactor: number;
  maxDrawdownR: number;
  longestWinStreak: number;
  longestLossStreak: number;
  ruleAdherence: number;
  currentStreak: string;
}

export interface CalendarDaySummary {
  date: string;
  totalR: number;
  trades: number;
  missedSetups: number;
  hasReview: boolean;
}
