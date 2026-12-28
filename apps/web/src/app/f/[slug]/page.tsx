import { Container } from "@mantine/core";
import { PainelFundacao } from "@/componentes/painel-fundacao";

/** Início: o título (saudação) vem do painel, que conhece a sessão (ticket 11). */
export default function PaginaFamilia() {
  return (
    <Container component="main" size={1040} px={0} w="100%">
      <PainelFundacao />
    </Container>
  );
}
