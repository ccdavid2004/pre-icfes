import api from './api';

export const planService = {
  async getMyPlan() {
    const { data } = await api.get('/plan/my-plan');
    return data.data;
  },
  async equipReward(rewardId: number, equip: boolean) {
    const { data } = await api.post('/plan/rewards/equip', { rewardId, equip });
    return data.data;
  }
};
