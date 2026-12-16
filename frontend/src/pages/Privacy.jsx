export default function Privacy() {
  const store = import.meta.env.VITE_STORE_NAME || 'lojalabi';
  return (
    <article className="legal">
      <h1>Política de Privacidade</h1>
      <p className="muted">Última atualização: {new Date().toLocaleDateString('pt-BR')}</p>

      <h2>1. Quem somos</h2>
      <p>
        Esta política explica como o catálogo digital da <strong>{store}</strong> ("nós"), mantido por
        [RAZÃO SOCIAL / NOME DA RESPONSÁVEL], CNPJ/CPF [XX], trata dados pessoais, em conformidade com a Lei
        Geral de Proteção de Dados (Lei nº 13.709/2018 – LGPD). Contato do responsável:{' '}
        [E-MAIL DE CONTATO].
      </p>

      <h2>2. Dados que NÃO coletamos</h2>
      <p>
        Este site é um catálogo. Não possui cadastro de clientes, não coleta nome, e-mail, telefone,
        endereço, CPF ou dados de pagamento e não armazena pedidos em banco de dados. Não utilizamos
        cookies de publicidade, análise ou rastreamento.
      </p>

      <h2>3. Armazenamento essencial no seu navegador</h2>
      <p>
        Guardamos no seu próprio dispositivo (localStorage) apenas a sua sacola de compras e a informação de
        que você leu o aviso de cookies. Esses dados são estritamente necessários ao funcionamento do
        site, ficam somente no seu aparelho e podem ser apagados a qualquer momento nas configurações do
        navegador.
      </p>

      <h2>4. Finalização do pedido pelo WhatsApp</h2>
      <p>
        Ao clicar em "Finalizar Pedido no WhatsApp", você é direcionada(o) ao aplicativo WhatsApp, com uma
        mensagem contendo os itens escolhidos. A partir daí, a conversa ocorre no WhatsApp e está sujeita à
        política de privacidade da Meta. Os dados que você informar na conversa (como nome e endereço de
        entrega) são usados somente para atender seu pedido, com base na execução de contrato e nos seus
        procedimentos preliminares (art. 7º, V, LGPD), e mantidos pelo tempo necessário para o atendimento e
        para cumprir obrigações legais.
      </p>

      <h2>5. Dados técnicos e provedores</h2>
      <p>
        Nossos provedores de hospedagem e de imagens (Vercel, Render, MongoDB Atlas e Cloudinary) podem
        registrar dados técnicos de acesso, como endereço IP e tipo de navegador, para segurança e
        funcionamento do serviço. Esses provedores atuam como operadores e podem armazenar dados fora do
        Brasil, adotando salvaguardas adequadas.
      </p>

      <h2>6. Área administrativa</h2>
      <p>
        O acesso administrativo é restrito às pessoas autorizadas da loja. São registrados o usuário e a
        data das alterações em produtos, para fins de segurança e auditoria.
      </p>

      <h2>7. Seus direitos</h2>
      <p>
        Nos termos do art. 18 da LGPD, você pode solicitar confirmação de tratamento, acesso, correção,
        anonimização, eliminação, portabilidade, informações sobre compartilhamento e revogação de
        consentimento, entrando em contato pelo e-mail acima. Você também pode reclamar à Autoridade
        Nacional de Proteção de Dados (ANPD).
      </p>

      <h2>8. Alterações</h2>
      <p>Esta política pode ser atualizada. A data da última revisão consta no topo da página.</p>
    </article>
  );
}