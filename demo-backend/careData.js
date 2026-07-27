// ============================================================================
// Academic Care leads — parents booking the free trial / counseling for the
// offline "Montola Academic Care" programme. In-memory, resets on restart.
// status: NEW | CONTACTED | ENROLLED | CLOSED
// ============================================================================

const leads = [
  { id: 4001, name: "Rahima Begum",  phone: "01711223344", level: "Class 6-8", area: "Milanpur, Khagrachari", message: "Class 7 son, weak in Math.", status: "NEW",       createdAt: "2026-06-28T10:00:00" },
  { id: 4002, name: "Kamal Hossain", phone: "01822334455", level: "SSC",       area: "Khagrachari Sadar",     message: "Wants the 7-day free trial.",  status: "CONTACTED", createdAt: "2026-06-25T14:00:00" },
];

const counters = { lead: 4100 };

module.exports = { leads, counters };
