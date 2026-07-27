// ============================================================================
// Academic Care API routes. Registered from server.js via registerCare(app, ctx).
// Public: submit a lead (booking/counseling). Admin: view & manage leads.
// ============================================================================

const store = require("./careData");

function registerCare(app, ctx) {
  const { auth } = ctx;
  const byId = (id) => store.leads.find((l) => l.id === Number(id));

  // ---- Public: submit a booking / counseling request ----------------------
  app.post("/api/v1/care/leads", (req, res) => {
    const b = req.body || {};
    if (!b.name || !b.phone) {
      return res.status(400).json({ message: "Name and phone are required." });
    }
    const lead = {
      id: ++store.counters.lead,
      name: String(b.name).trim(),
      phone: String(b.phone).trim(),
      level: b.level || "",
      area: b.area || "",
      message: b.message || "",
      status: "NEW",
      createdAt: new Date().toISOString().slice(0, 19),
    };
    store.leads.push(lead);
    res.status(201).json({ ok: true, id: lead.id });
  });

  // ---- Admin --------------------------------------------------------------
  app.get("/api/v1/care/admin/leads", auth(["ADMIN", "MANAGER"]), (_req, res) =>
    res.json([...store.leads].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)))
  );

  app.put("/api/v1/care/admin/leads/:id", auth(["ADMIN", "MANAGER"]), (req, res) => {
    const lead = byId(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    if (req.body && req.body.status) lead.status = req.body.status;
    res.json(lead);
  });

  app.delete("/api/v1/care/admin/leads/:id", auth(["ADMIN", "MANAGER"]), (req, res) => {
    const i = store.leads.findIndex((l) => l.id === Number(req.params.id));
    if (i >= 0) store.leads.splice(i, 1);
    res.status(204).end();
  });
}

module.exports = { registerCare };
