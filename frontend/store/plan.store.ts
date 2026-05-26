import { create } from 'zustand';
import { planService } from '../services/plan.service';

interface PlanState {
  planData: any | null;
  isLoading: boolean;
  fetchPlan: () => Promise<void>;
  equipReward: (rewardId: number, equip: boolean) => Promise<void>;
}

export const usePlanStore = create<PlanState>((set, get) => ({
  planData: null,
  isLoading: false,
  fetchPlan: async () => {
    set({ isLoading: true });
    try {
      const data = await planService.getMyPlan();
      set({ planData: data });
    } catch (error) {
      console.error('[PlanStore] Error fetching plan:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  equipReward: async (rewardId, equip) => {
    try {
      await planService.equipReward(rewardId, equip);
      // Actualizar estado local inmediatamente
      const currentData = get().planData;
      if (currentData && currentData.user && currentData.user.inventory) {
        const updatedInventory = currentData.user.inventory.map((item: any) => {
          if (item.reward_id === rewardId) {
            return { ...item, is_equipped: equip };
          }
          // Si es un aura y estamos equipando una nueva, desequipar otras auras
          if (equip && item.type === 'aura' && item.reward_id !== rewardId) {
            return { ...item, is_equipped: false };
          }
          return item;
        });
        set({ 
          planData: { 
            ...currentData, 
            user: { ...currentData.user, inventory: updatedInventory } 
          } 
        });
      }
    } catch (error) {
      console.error('[PlanStore] Error equipping reward:', error);
    }
  }
}));
