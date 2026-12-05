# hubmybroker.com.br

Site institucional da My Broker (capa, franquia, corretor) e a página da Academia de Vendas 27 em `academia/`.
Site estático: não tem build. Publicado como Static Site no Render, com o domínio hubmybroker.com.br.

- WhatsApp de todos os botões e formulários: 5562998810378 (IA do Ronaldo Dantas), em `assets/inst.js`, `assets/mb.js` e `academia/index.html`.
- Virada do 3º para o 4º lote: 30/11/2026 00:00 (Brasília); na Academia o 4º lote abre sozinho nessa data, em `assets/inst.js`, `assets/mb.js` e `academia/index.html`.

## Painel da equipe (`equipe/painel-mb.html`)

A tela do Painel My Broker (kanban, conversas, leads, anúncios) fica neste repositório. Ela abre em
`www.hubmybroker.com.br/painel/mb`, só depois do login da equipe.

- O servidor do painel busca este arquivo do site publicado no máximo uma vez por minuto. Então o que você publicar aqui aparece no painel cerca de 1 minuto depois do deploy.
- Se o arquivo quebrar (sumir ou não ter as chamadas `/api/painel/...`), o painel continua com a última versão boa.
- Os dados (conversas, funil, leads) vêm de `/api/painel/...` no servidor e só respondem para quem entrou. Não coloque senha, chave ou dado de cliente neste arquivo: o repositório é público.
- Para testar uma mudança, publique e abra `/painel/mb` logado. Aberto direto em `/equipe/painel-mb.html`, ele manda para `/painel/mb`.

## Treinamento da IA e vendedoras (no painel)

No painel, a seção **Treinamento da IA e vendedoras** edita:
- as regras de venda do Ronaldo;
- a base de conhecimento dele;
- os WhatsApp que recebem os leads.

Ela aparece só para o dono e para quem está em GESTOR_MB. O texto fica no servidor, não neste repositório, e cada mudança vai para o histórico, de onde dá para desfazer.
