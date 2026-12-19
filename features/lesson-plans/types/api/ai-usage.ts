/** One usage cap (school month or caller day) as `GET /lesson-plans/ai-usage` reports it. */
export type AiUsageCounter = {
  used: number;
  /** Null when this cap is turned off. */
  limit: number | null;
  /** Null when this cap is turned off. */
  remaining: number | null;
  resets_at: string;
};

/** The caller's AI draft usage and provider state. */
export type AiUsage = {
  enabled: boolean;
  /** Null when no AI provider is configured. */
  provider: string | null;
  month: AiUsageCounter;
  today: AiUsageCounter;
};
