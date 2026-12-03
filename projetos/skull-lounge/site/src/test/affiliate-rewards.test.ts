import { describe, expect, it } from "vitest";
import { AFFILIATE_TICKETS_PER_REWARD, getAffiliateRewardProgress } from "@/lib/affiliate-rewards";

describe("progresso do afiliado", () => {
  it("dá 1 cortesia a cada 5 ingressos pagos indicados", () => {
    expect(AFFILIATE_TICKETS_PER_REWARD).toBe(5);
    expect(getAffiliateRewardProgress(4, 0)).toEqual({
      paidTickets: 4,
      ticketsToNextReward: 1,
      availableRewards: 0,
      rewardsIssued: 0,
    });
    expect(getAffiliateRewardProgress(5, 0)).toEqual({
      paidTickets: 5,
      ticketsToNextReward: 5,
      availableRewards: 1,
      rewardsIssued: 0,
    });
  });
  it("desconta as cortesias já emitidas", () => {
    expect(getAffiliateRewardProgress(12, 1)).toEqual({
      paidTickets: 12,
      ticketsToNextReward: 3,
      availableRewards: 1,
      rewardsIssued: 1,
    });
    expect(getAffiliateRewardProgress(10, 2).availableRewards).toBe(0);
  });
});
