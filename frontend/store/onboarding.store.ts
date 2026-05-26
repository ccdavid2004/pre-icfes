import { create } from 'zustand';

interface OnboardingGoalData {
  targetScore: number;
  dailyHours: number;
  monthsToExam: number;
}

interface OnboardingStore {
  goalData: OnboardingGoalData;
  setGoalData: (data: Partial<OnboardingGoalData>) => void;
  reset: () => void;
}

const DEFAULT: OnboardingGoalData = {
  targetScore: 400,
  dailyHours: 1.5,
  monthsToExam: 3,
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  goalData: { ...DEFAULT },
  setGoalData: (data) =>
    set((state) => ({ goalData: { ...state.goalData, ...data } })),
  reset: () => set({ goalData: { ...DEFAULT } }),
}));
