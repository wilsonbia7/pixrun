/* ===================== V43 · PLAIN BARRIERS =====================
   One big body, one wide crimson cloth on the edge that hurts (art/simple43.py). They stand in for the older models under the same names.
   ASSET SLOT (barriers): SIM43 = art/out/simple43.bin ===================== */
const SIM43 = '@SIM43@', OB43 = {};
{ const old = Object.assign({}, BLM); for (const k in BLM) if (k.startsWith('ob:')) delete BLM[k]; blLoad(SIM43); for (const k in BLM) if (k.startsWith('ob:')) OB43[k] = BLM[k]; for (const k in old) if (!OB43[k]) BLM[k] = old[k];
  for (const k in OB43) V31S[k] = () => { BLM[k] = OB43[k]; return blModel(k); }; }
