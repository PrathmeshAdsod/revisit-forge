import { invoke, router } from '@forge/bridge';
import { mount } from './screen.js';
mount(
  document.getElementById('app'),
  async (name, args) => {
    let result;
    try {
      result = await invoke(name, args);
    } catch {
      throw Error('Atlassian could not finish this check. Reopen Revisit and retry the same action.');
    }
    if (result?.error) throw Error(result.error);
    return result.data;
  },
  (url) => router.open(url),
);
