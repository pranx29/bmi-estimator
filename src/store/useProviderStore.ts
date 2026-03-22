import { create } from 'zustand';
import type { ApiProvider } from '../constants/api.constants';
import { ANTHROPIC_MODEL, OPENROUTER_MODEL } from '../constants/api.constants';

function envKey(provider: ApiProvider): string {
  if (provider === 'openrouter') {
    return (import.meta.env.VITE_OPENROUTER_API_KEY as string | undefined) ?? '';
  }
  return (import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined) ?? '';
}

interface ProviderStore {
  provider: ApiProvider;
  setProvider: (provider: ApiProvider) => void;
  hasKey: () => boolean;
  resolvedKey: () => string;
  resolvedModel: () => string;
}

export const useProviderStore = create<ProviderStore>((set, get) => ({
  provider: 'anthropic',

  setProvider: (provider) => set({ provider }),

  hasKey: () => Boolean(envKey(get().provider).trim()),
  resolvedKey: () => envKey(get().provider).trim(),
  resolvedModel: () => (get().provider === 'openrouter' ? OPENROUTER_MODEL : ANTHROPIC_MODEL),
}));
