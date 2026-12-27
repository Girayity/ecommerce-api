export function productArtType(name = "") {
  const text = name.toLocaleLowerCase("tr-TR");
  if (text.includes("bilek")) return "wrist";
  if (text.includes("mousepad")) return "mat";
  if (text.includes("lamba") || text.includes("ışık") || text.includes("led şerit")) return "lamp";
  if (text.includes("webcam")) return "webcam";
  if (text.includes("hoparlör") || text.includes("ses barı")) return "speaker";
  if (text.includes("mikser")) return "mixer";
  if (text.includes("kulak içi")) return "earbuds";
  if (text.includes("hub") || text.includes("switch")) return "hub";
  if (text.includes("ssd") || text.includes("bellek")) return "storage";
  if (text.includes("çanta")) return "bag";
  if (text.includes("klavye") || text.includes("tuş takımı")) return "keyboard";
  if (text.includes("mouse") || text.includes("fare")) return "mouse";
  if (text.includes("monitör") || text.includes("monitor")) return "monitor";
  if (text.includes("kulaklık")) return "headphones";
  if (text.includes("mikrofon")) return "microphone";
  if (text.includes("stand")) return "stand";
  if (text.includes("kablo")) return "cable";
  return "box";
}
