import { sanearAmbienteTelemetria } from "../src/ambiente/sanear.ts";

if (process.env.LANGSMITH_TRACING !== "true") {
  console.error("HERANCA_AUSENTE");
  process.exit(2);
}
sanearAmbienteTelemetria();
if (process.env.LANGSMITH_TRACING !== undefined) {
  console.error("SANEAR_FALHOU");
  process.exit(3);
}
console.log("HERANCA_SANEADA");
