import { createStore, useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createHydration } from '@/lib/stores/create-hydration';

export type ResolvedApproach = 'service' | 'diy';
export type Approach = ResolvedApproach | 'unknown';

interface ApproachState {
  approaches: Record<string, Approach>;
  setApproach: (featureId: string, value: Approach) => void;
}

const approachStore = createStore<ApproachState>()(
  persist(
    (set) => ({
      approaches: {},
      setApproach: (featureId, value) =>
        set((state) => ({
          approaches: { ...state.approaches, [featureId]: value },
        })),
    }),
    { name: 'vibe-check-approach', skipHydration: true }
  )
);

export const useApproachStore = <T>(
  selector: (state: ApproachState) => T
): T => {
  return useStore(approachStore, selector);
};

export const { useHydration: useApproachHydration } = createHydration(approachStore);

export function resolveApproach(value: Approach): ResolvedApproach {
  return value === 'unknown' ? 'service' : value;
}
