import { invoke, router } from '@forge/bridge';
import { mount } from './screen.js';
mount(
  document.getElementById('app'),
  async (name, args) => {
    const result = await invoke(name, args);
    if (result?.error) throw Error(result.error);
    return result.data;
  },
  (url) => router.open(url),
);
