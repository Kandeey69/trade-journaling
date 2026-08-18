import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Gauge,
  LineChart,
  ListChecks,
  NotebookTabs,
  PenSquare,
  Settings,
  Target,
  TestTube2
} from "lucide-react";

export const navigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: Gauge
  },
  {
    label: "Journal",
    items: [
      { label: "Trades", href: "/trades", icon: NotebookTabs },
      { label: "Calendar", href: "/calendar", icon: CalendarDays },
      { label: "New Trade", href: "/trades/new", icon: PenSquare }
    ]
  },
  {
    label: "Forward Testing",
    items: [
      { label: "Active Tests", href: "/forward-tests/active", icon: TestTube2 },
      { label: "Strategies", href: "/forward-tests/strategies", icon: BookOpen },
      { label: "Setups", href: "/forward-tests/setups", icon: ListChecks }
    ]
  },
  {
    label: "Analytics",
    items: [
      { label: "Performance", href: "/analytics/performance", icon: LineChart },
      { label: "Setups", href: "/analytics/setups", icon: Target },
      { label: "Execution", href: "/analytics/execution", icon: ClipboardCheck },
      { label: "Psychology", href: "/analytics/psychology", icon: BarChart3 }
    ]
  },
  {
    label: "Reviews",
    items: [
      { label: "Daily", href: "/reviews/daily", icon: NotebookTabs },
      { label: "Weekly", href: "/reviews/weekly", icon: ClipboardCheck },
      { label: "Monthly", href: "/reviews/monthly", icon: BarChart3 }
    ]
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings
  }
] as const;
