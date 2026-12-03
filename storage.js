// Guardado local de circuitos. En la siguiente etapa se puede conectar Supabase.
window.EKStorage = {
  get key() { return "electrokids_circuits_" + (localStorage.getItem("electrokids_session") || "anon"); },
  getAll() {
    try { return JSON.parse(localStorage.getItem(this.key) || "[]"); }
    catch { return []; }
  },
  save(circuit) {
    const all = this.getAll();
    const item = { ...circuit, id: circuit.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), updatedAt: new Date().toISOString() };
    const index = all.findIndex(x => x.id === item.id);
    if (index >= 0) all[index] = item; else all.unshift(item);
    localStorage.setItem(this.key, JSON.stringify(all));
    return item;
  },
  remove(id) {
    localStorage.setItem(this.key, JSON.stringify(this.getAll().filter(x => x.id !== id)));
  },
  get(id) { return this.getAll().find(x => x.id === id) || null; }
};