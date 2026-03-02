export default {
  async loadIndex() {
    const res = await get_state_array_create_custome.run();
    const rows = res?.rows ?? res;

    const byId = Object.fromEntries(
      rows.map(r => [String(r.stateid), r])
    );

    await storeValue("sm_byId", byId);
    await storeValue("sm_stateIds", Object.keys(byId));
    return byId;
  }
}