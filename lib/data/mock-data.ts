import type { ForwardTest, Review, Setup, Strategy, StrategyVersion, Trade } from "@/types/domain";

const reversalRules = {
  entryRules: [
    "Opening drive sweeps prior session liquidity",
    "Displacement closes back inside the range",
    "Entry is inside the NY AM execution window"
  ],
  exitRules: ["Partial at 1R is optional", "Exit fully into opposing liquidity or at invalidation"],
  stopLossRules: ["Stop beyond the sweep extreme", "No stop wider than the model maximum"],
  takeProfitRules: ["Primary target is opposing session liquidity", "Minimum 2R must be available"],
  riskRules: ["Risk between 0.25% and 0.5%", "No second entry after two model losses"],
  filters: ["No high-impact news within 10 minutes", "Avoid compressed premarket range"],
  invalidationConditions: ["Second impulse continues away from the range", "VWAP reclaim fails twice"]
};

export const strategies: Strategy[] = [
  {
    id: "strat-ny-open-reversal",
    name: "NY Open Reversal",
    description: "Fades the opening liquidity sweep after a displacement back into the prior range.",
    market: "Futures",
    instrument: "NQ",
    timeframe: "1m execution / 15m context",
    tradingSession: "NY AM",
    status: "active",
    rules: reversalRules,
    createdAt: "2026-07-01T09:00:00.000Z",
    updatedAt: "2026-08-12T16:30:00.000Z"
  },
  {
    id: "strat-london-continuation",
    name: "London Continuation",
    description: "Trades the continuation leg after London creates a clean directional range.",
    market: "Forex",
    instrument: "EURUSD",
    timeframe: "5m execution / 1h context",
    tradingSession: "London",
    status: "researching",
    rules: {
      entryRules: ["London range expands with momentum", "Pullback respects midpoint"],
      exitRules: ["Trail after 1.5R", "Exit before NY high-impact news"],
      stopLossRules: ["Stop beyond pullback structure"],
      takeProfitRules: ["Target measured move or prior day level"],
      riskRules: ["Risk 0.25% during research"],
      filters: ["Avoid bank holidays", "Avoid narrow Asian range breakouts"],
      invalidationConditions: ["Midpoint fails with volume", "Spread widens abnormally"]
    },
    createdAt: "2026-08-02T10:00:00.000Z",
    updatedAt: "2026-08-10T12:00:00.000Z"
  }
];

export const strategyVersions: StrategyVersion[] = [
  {
    id: "ver-ny-open-1-2",
    strategyId: "strat-ny-open-reversal",
    versionName: "v1.2",
    notes: "Tightened the news filter and added minimum displacement requirement.",
    rulesSnapshot: reversalRules,
    createdAt: "2026-08-05T08:30:00.000Z"
  },
  {
    id: "ver-ny-open-1-1",
    strategyId: "strat-ny-open-reversal",
    versionName: "v1.1",
    notes: "Earlier iteration with looser retest criteria.",
    rulesSnapshot: reversalRules,
    createdAt: "2026-07-20T08:30:00.000Z"
  },
  {
    id: "ver-london-0-1",
    strategyId: "strat-london-continuation",
    versionName: "v0.1",
    notes: "Initial observation version.",
    rulesSnapshot: strategies[1].rules,
    createdAt: "2026-08-02T10:30:00.000Z"
  }
];

export const setups: Setup[] = [
  {
    id: "setup-liquidity-sweep",
    strategyId: "strat-ny-open-reversal",
    name: "Liquidity Sweep",
    description: "Sweep the premarket high or low, then reclaim with clear displacement.",
    checklist: [
      "HTF bias aligned",
      "Liquidity taken",
      "Entry inside session",
      "Minimum R:R available",
      "News filter respected"
    ],
    exampleScreenshots: [],
    active: true
  },
  {
    id: "setup-failed-breakout",
    strategyId: "strat-ny-open-reversal",
    name: "Failed Breakout",
    description: "Breakout fails back through the range with trapped momentum.",
    checklist: ["Breakout candle extended", "Reclaim closes inside range", "Retest does not exceed sweep"],
    exampleScreenshots: [],
    active: true
  },
  {
    id: "setup-midpoint-hold",
    strategyId: "strat-london-continuation",
    name: "Midpoint Hold",
    description: "Continuation pullback holds London range midpoint after expansion.",
    checklist: ["Directional London range", "Midpoint respected", "Target clear before NY"],
    exampleScreenshots: [],
    active: true
  }
];

export const forwardTests: ForwardTest[] = [
  {
    id: "ft-nq-ny-open-v12",
    name: "NQ NY Open v1.2",
    strategyId: "strat-ny-open-reversal",
    strategyVersionId: "ver-ny-open-1-2",
    startDate: "2026-08-05",
    targetTradeCount: 50,
    accountType: "simulation",
    defaultRiskPercent: 0.5,
    status: "active",
    notes: "Evaluate whether the tighter news filter improves expectancy and drawdown.",
    createdAt: "2026-08-05T08:45:00.000Z"
  },
  {
    id: "ft-eurusd-london-01",
    name: "EURUSD London Continuation v0.1",
    strategyId: "strat-london-continuation",
    strategyVersionId: "ver-london-0-1",
    startDate: "2026-08-12",
    targetTradeCount: 30,
    accountType: "simulation",
    defaultRiskPercent: 0.25,
    status: "planned",
    notes: "Observation campaign before this becomes a live model.",
    createdAt: "2026-08-12T09:00:00.000Z"
  }
];

export const trades: Trade[] = [
  {
    id: "trade-001",
    entryType: "trade_taken",
    date: "2026-08-05",
    entryTime: "09:41",
    exitTime: "10:18",
    symbol: "NQ",
    market: "Futures",
    direction: "short",
    accountType: "simulation",
    forwardTestId: "ft-nq-ny-open-v12",
    strategyId: "strat-ny-open-reversal",
    strategyVersionId: "ver-ny-open-1-2",
    setupId: "setup-liquidity-sweep",
    entryPrice: 19182.25,
    stopPrice: 19212.25,
    initialTargetPrice: 19102.25,
    exitPrice: 19110.25,
    positionSize: 1,
    riskPercent: 0.5,
    plannedRr: 2.6,
    realizedR: 2.4,
    marketCondition: "Opening range expansion",
    session: "NY AM",
    dayOfWeek: "Wednesday",
    trendState: "range",
    volatility: "high",
    newsEnvironment: "No red-folder news",
    customTags: ["sweep", "clean-reclaim"],
    setupGrade: "A",
    psychology: { confidence: 8, calm: true, focused: true },
    thesis: "Buy-side sweep into prior day high followed by failed continuation.",
    executionNotes: "Entry was on the first retest after displacement. Held to target liquidity.",
    lessonLearned: "The best trades still gave a clean retest; no need to chase the displacement candle.",
    postTradeReview: "Model-quality execution.",
    ruleChecks: [
      { id: "r1", label: "HTF bias aligned", state: "followed" },
      { id: "r2", label: "Liquidity taken", state: "followed" },
      { id: "r3", label: "Entry inside session", state: "followed" },
      { id: "r4", label: "Minimum R:R available", state: "followed" },
      { id: "r5", label: "News filter respected", state: "followed" }
    ],
    screenshots: [],
    createdAt: "2026-08-05T09:45:00.000Z",
    updatedAt: "2026-08-05T11:00:00.000Z"
  },
  {
    id: "trade-002",
    entryType: "trade_taken",
    date: "2026-08-06",
    entryTime: "09:36",
    exitTime: "09:54",
    symbol: "NQ",
    market: "Futures",
    direction: "long",
    accountType: "simulation",
    forwardTestId: "ft-nq-ny-open-v12",
    strategyId: "strat-ny-open-reversal",
    strategyVersionId: "ver-ny-open-1-2",
    setupId: "setup-failed-breakout",
    entryPrice: 19022.5,
    stopPrice: 18992.5,
    initialTargetPrice: 19092.5,
    exitPrice: 18992.5,
    positionSize: 1,
    riskPercent: 0.5,
    plannedRr: 2.3,
    realizedR: -1,
    marketCondition: "Compressed open",
    session: "NY AM",
    dayOfWeek: "Thursday",
    trendState: "mixed",
    volatility: "normal",
    newsEnvironment: "Fed speaker later",
    customTags: ["early-entry"],
    setupGrade: "B",
    psychology: { confidence: 5, hesitation: true, fomo: true },
    thesis: "Failed low breakout with quick reclaim.",
    executionNotes: "Entered before displacement candle closed.",
    mistake: "Anticipated the reclaim instead of waiting for confirmation.",
    lessonLearned: "The reclaim close is a rule, not a preference.",
    postTradeReview: "Rule violation directly changed trade quality.",
    ruleChecks: [
      { id: "r1", label: "HTF bias aligned", state: "followed" },
      { id: "r2", label: "Liquidity taken", state: "followed" },
      { id: "r3", label: "Entry inside session", state: "followed" },
      { id: "r4", label: "Minimum R:R available", state: "violated" },
      { id: "r5", label: "News filter respected", state: "followed" }
    ],
    screenshots: [],
    createdAt: "2026-08-06T09:40:00.000Z",
    updatedAt: "2026-08-06T10:20:00.000Z"
  },
  {
    id: "trade-003",
    entryType: "valid_setup_missed",
    date: "2026-08-07",
    entryTime: "09:48",
    symbol: "NQ",
    market: "Futures",
    accountType: "simulation",
    forwardTestId: "ft-nq-ny-open-v12",
    strategyId: "strat-ny-open-reversal",
    strategyVersionId: "ver-ny-open-1-2",
    setupId: "setup-liquidity-sweep",
    session: "NY AM",
    dayOfWeek: "Friday",
    customTags: ["missed", "hesitation"],
    psychology: { confidence: 4, hesitation: true, fear: true },
    missedReason: "Hesitated after a prior loss and did not place the order.",
    expectedOutcome: "+1.8R before reversal",
    ruleChecks: [
      { id: "r1", label: "HTF bias aligned", state: "followed" },
      { id: "r2", label: "Liquidity taken", state: "followed" },
      { id: "r3", label: "Entry inside session", state: "followed" },
      { id: "r4", label: "Minimum R:R available", state: "followed" },
      { id: "r5", label: "News filter respected", state: "followed" }
    ],
    screenshots: [],
    createdAt: "2026-08-07T10:00:00.000Z",
    updatedAt: "2026-08-07T10:00:00.000Z"
  },
  {
    id: "trade-004",
    entryType: "trade_taken",
    date: "2026-08-10",
    entryTime: "10:02",
    exitTime: "10:45",
    symbol: "NQ",
    market: "Futures",
    direction: "short",
    accountType: "simulation",
    forwardTestId: "ft-nq-ny-open-v12",
    strategyId: "strat-ny-open-reversal",
    strategyVersionId: "ver-ny-open-1-2",
    setupId: "setup-liquidity-sweep",
    entryPrice: 19240,
    stopPrice: 19265,
    initialTargetPrice: 19175,
    exitPrice: 19190,
    positionSize: 1,
    riskPercent: 0.5,
    plannedRr: 2.4,
    realizedR: 2,
    marketCondition: "Trend day fade at liquidity",
    session: "NY AM",
    dayOfWeek: "Monday",
    trendState: "trend",
    volatility: "normal",
    newsEnvironment: "Clean",
    customTags: ["patient-entry"],
    setupGrade: "A+",
    psychology: { confidence: 9, calm: true, focused: true },
    thesis: "Price swept the high after a one-sided open and failed to hold above.",
    executionNotes: "Waited for retest and used planned stop.",
    ruleChecks: [
      { id: "r1", label: "HTF bias aligned", state: "followed" },
      { id: "r2", label: "Liquidity taken", state: "followed" },
      { id: "r3", label: "Entry inside session", state: "followed" },
      { id: "r4", label: "Minimum R:R available", state: "followed" },
      { id: "r5", label: "News filter respected", state: "followed" }
    ],
    screenshots: [],
    createdAt: "2026-08-10T10:10:00.000Z",
    updatedAt: "2026-08-10T11:10:00.000Z"
  },
  {
    id: "trade-005",
    entryType: "trade_taken",
    date: "2026-08-11",
    entryTime: "09:55",
    exitTime: "10:07",
    symbol: "NQ",
    market: "Futures",
    direction: "long",
    accountType: "simulation",
    forwardTestId: "ft-nq-ny-open-v12",
    strategyId: "strat-ny-open-reversal",
    strategyVersionId: "ver-ny-open-1-2",
    setupId: "setup-liquidity-sweep",
    entryPrice: 19120,
    stopPrice: 19090,
    initialTargetPrice: 19195,
    exitPrice: 19135,
    positionSize: 1,
    riskPercent: 0.5,
    plannedRr: 2.5,
    realizedR: 0.5,
    marketCondition: "Slow reclaim",
    session: "NY AM",
    dayOfWeek: "Tuesday",
    trendState: "range",
    volatility: "low",
    newsEnvironment: "CPI next day",
    customTags: ["reduced-follow-through"],
    setupGrade: "B",
    psychology: { confidence: 6, calm: true },
    thesis: "Liquidity sweep looked valid but follow-through slowed.",
    executionNotes: "Scaled out when momentum failed.",
    ruleChecks: [
      { id: "r1", label: "HTF bias aligned", state: "not_applicable" },
      { id: "r2", label: "Liquidity taken", state: "followed" },
      { id: "r3", label: "Entry inside session", state: "followed" },
      { id: "r4", label: "Minimum R:R available", state: "followed" },
      { id: "r5", label: "News filter respected", state: "followed" }
    ],
    screenshots: [],
    createdAt: "2026-08-11T09:58:00.000Z",
    updatedAt: "2026-08-11T10:30:00.000Z"
  }
];

export const reviews: Review[] = [
  {
    id: "review-daily-2026-08-11",
    type: "daily",
    periodStart: "2026-08-11",
    periodEnd: "2026-08-11",
    whatWentWell: "Respected the slower tape and reduced expectations quickly.",
    mistakes: "Could have waited for a clearer expansion candle.",
    ruleAdherenceReflection: "Rules were mostly followed. HTF bias was mixed, marked not applicable.",
    importantObservation: "Low volatility open requires more patience after the sweep.",
    adjustmentNextSession: "No entry until displacement closes outside the micro range.",
    createdAt: "2026-08-11T18:00:00.000Z",
    updatedAt: "2026-08-11T18:00:00.000Z"
  },
  {
    id: "review-weekly-2026-08-10",
    type: "weekly",
    periodStart: "2026-08-05",
    periodEnd: "2026-08-11",
    biggestMistake: "Anticipating reclaim before confirmation.",
    bestExecution: "August 10 short was patient and fully planned.",
    lessons: "Rule adherence has a direct effect on expectancy in this small sample.",
    focusNextPeriod: "Only take A or better sweeps during NY AM.",
    createdAt: "2026-08-12T08:00:00.000Z",
    updatedAt: "2026-08-12T08:00:00.000Z"
  }
];
