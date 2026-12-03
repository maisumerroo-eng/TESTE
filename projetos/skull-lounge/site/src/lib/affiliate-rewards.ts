/** A cada quantos ingressos pagos vendidos pelo link o afiliado ganha 1 ingresso cortesia. */
export const AFFILIATE_TICKETS_PER_REWARD = 5;

export function getAffiliateRewardProgress(paidTickets: number, rewardsIssued: number) {
  const earnedRewards = Math.floor(paidTickets / AFFILIATE_TICKETS_PER_REWARD);
  return {
    paidTickets,
    ticketsToNextReward:
      AFFILIATE_TICKETS_PER_REWARD - (paidTickets % AFFILIATE_TICKETS_PER_REWARD),
    availableRewards: Math.max(0, earnedRewards - rewardsIssued),
    rewardsIssued,
  };
}
