import { kvs, Filter, FilterConditions } from '@forge/kvs';
const entityName = 'association';
export const store = {
  async get(key) {
    if (key.startsWith('property:') || key.startsWith('source:'))
      return (await kvs.entity(entityName).get(key))?.data;
    return kvs.get(key);
  },
  set: (...args) => kvs.set(...args),
  delete: (key) => kvs.delete(key),
  async reserve(records, generation) {
    const conditions = new Filter().and('generation', FilterConditions.notExists());
    const txn = kvs.transact();
    for (const [key, data] of records)
      txn.set(key, { generation, data }, { entityName, conditions });
    await txn.execute();
  },
  async release(keys, generation) {
    const conditions = new Filter().and('generation', FilterConditions.equalTo(generation));
    const txn = kvs.transact();
    for (const key of keys) txn.delete(key, { entityName, conditions });
    await txn.execute();
  },
};
