const stages = [
  { status: "pending", label: "Sipariş alındı" },
  { status: "processing", label: "Hazırlanıyor" },
  { status: "shipped", label: "Kargoda" },
  { status: "delivered", label: "Teslim edildi" },
];

const transitions = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function trackingSteps(status) {
  const current = stages.findIndex((stage) => stage.status === status);
  if (current < 0) return [];
  return stages.map((stage, index) => ({
    ...stage, state: index < current ? "done" : index === current ? "current" : "upcoming",
  }));
}

export function nextStatuses(status) {
  return Object.hasOwn(transitions, status) ? [...transitions[status]] : [];
}
