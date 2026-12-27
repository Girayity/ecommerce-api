import { trackingSteps } from "./orderTracking.js";

export default function OrderTracking({ status }) {
  const steps = trackingSteps(status);
  if (!steps.length) return <p className="tracking-note">
    {status === "cancelled" ? "Sipariş iptal edildi." : "Takip bilgisi bulunmuyor."}
  </p>;
  const labels = { done: "Tamamlandı", current: "Güncel aşama", upcoming: "Bekliyor" };
  return <ol className="tracking-steps" aria-label="Sipariş aşamaları">
    {steps.map((step, index) => <li key={step.status} className={step.state}
      aria-current={step.state === "current" ? "step" : undefined}>
      <span className="tracking-dot" aria-hidden="true">{step.state === "done" ? "✓" : index + 1}</span>
      <span><strong>{step.label}</strong><small>{labels[step.state]}</small></span>
    </li>)}
  </ol>;
}
