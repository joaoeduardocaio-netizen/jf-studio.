# Ternurê — pagamento online

O site prepara compras com retirada grátis no Checkout Pro. Entrega é combinada pelo WhatsApp antes do pagamento. Nenhum valor de frete é inventado. Hidratantes e difusores ficam em breve até o cadastro de produtos reais.

## Configuração privada

No projeto JF Studio do Supabase, abra Edge Functions → Secrets e cadastre:

- `MP_ACCESS_TOKEN`: Access Token da aplicação Mercado Pago.
- `MP_WEBHOOK_SECRET`: assinatura secreta da aplicação, em Webhooks.
- `MP_ENVIRONMENT`: `test` para homologação; `production` para produção.

Nunca cole credenciais em config.js, GitHub, comentários ou mensagens do chat. O backend usa `SUPABASE_SERVICE_ROLE_KEY` apenas no servidor.

No Mercado Pago Developers, configure notificações do tipo **Pagamentos**, na URL:

`https://ltoamajzfawtgecjugne.supabase.co/functions/v1/ternure-webhook`

Use credenciais e webhook do mesmo ambiente. O site verifica referência, valor, moeda e ambiente na API do Mercado Pago; parâmetros da URL de retorno não confirmam pagamento.

## Antes de ativar

1. O esquema de pedidos já foi instalado nesta sessão. Após publicar os arquivos do site, execute `supabase/seed-catalogo.sql` para cadastrar os produtos, preservando os registros existentes.
2. As três Edge Functions em `supabase/functions` já foram publicadas nesta sessão. Elas aceitam checkout público sem sessão, validam o pedido no servidor, e o webhook exige assinatura. O código está incluído para manutenção.
3. Configure os segredos no Supabase.
4. Teste com comprador e credenciais de teste: pagamento aprovado, pendente, recusado, retorno, webhook e carrinho com valor adulterado. Não faça compras reais para testar.
5. Confirme nome comercial, contato, endereço/local e horários de retirada, prazos de preparo, termos de compra e política de privacidade com o responsável pela loja.
6. Troque os segredos para produção e conclua a verificação de produção no Mercado Pago.
7. Só então altere `TERNURE_CHECKOUT.enabled` para `true` em config.js e publique o site. Enquanto estiver `false`, a loja informa que o pagamento está em preparação e mantém o pedido pelo WhatsApp.

Pedidos e contatos ficam em `ternure_orders`, com RLS: só os administradores existentes em `jf_admins` têm leitura pelo painel. Compradores só consultam status usando um segredo aleatório guardado na própria sessão; os endpoints não devolvem dados pessoais.

As fotos aprovadas são simulações de embalagem. Os arquivos originais da apresentação são mantidos; os recortes de visualização são feitos com CSS no navegador.
