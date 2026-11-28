# AI Era batch, 29 Nov to 1 Dec 2026. Template: hook cover (video where official footage exists) +
# slides with a real frame, headline and short text, then a closing slide. All facts from the sources named.
import json

TAGS = "#aiera #aieranews"
FOLLOW = "Siga @aiera.news 🔔"

posts = []

def post(**kw):
    posts.append(kw)

# ---------- 1. Weekly recap (the template the owner asked for) ----------
post(
    id="2026-11-29_w01", date="2026-11-29", slot="08:00", kind="recap", tag="RESUMO DA SEMANA",
    headline="7 notícias de IA que você perdeu essa semana",
    cover=dict(frame="genie_mush.jpg", hl="7 NOTÍCIAS DE IA|QUE VOCÊ PERDEU|ESSA SEMANA", hi=[0], sub="De 22 a 28 de novembro",
               credit="Imagem: Google DeepMind (Genie 4)", video=dict(src="genie_multi.mp4", cuts=[59.0, 43.2, 37.5, 21.5], each=1.25)),
    slides=[
        dict(frame="nv_rack.jpg", fit="contain", kicker="01 · NVIDIA", hl="Nvidia trava envio de servidores de IA para 4 países da Ásia",
             body="Malásia, Singapura, Tailândia e Indonésia. A medida atinge parceiras como Dell e Supermicro, depois de novas regras dos EUA.",
             src="Financial Times, via olhardigital.com.br", credit="Imagem: NVIDIA"),
        dict(frame="protein_fold_c.jpg", kicker="02 · OPENAI", hl="O GPT-6 aprendeu a desenhar proteínas",
             body="Só com raciocínio e código. Em testes de laboratório, desenhos do GPT-6.2 mostraram sinais de ligação em cinco alvos.",
             src="openai.com", credit="Imagem: OpenAI"),
        dict(frame="astra.jpg", kicker="03 · CHATGPT", hl="ChatGPT vai juntar Chat e Work num limite de uso só",
             body="Começou com poucos assinantes Pro e chega a mais gente em dezembro. O modelo Instant segue ilimitado.",
             src="techcrunch.com", credit="Imagem: OpenAI"),
        dict(frame="aim_guide.jpg", fit="contain", bg="#F4F5F7", kicker="04 · GOOGLE", hl="A busca do Google agora pode usar seu Wallet e seu Drive",
             body="No AI Mode, você conecta Wallet, Drive e o app Gemini e recebe respostas com base nos seus gastos e documentos. É opcional.",
             src="blog.google", credit="Imagem: Google"),
        dict(frame="magi_penguin.jpg", kicker="05 · HIGGSFIELD", hl="MAGI-2 chega ao Higgsfield: vídeo com som",
             body="O modelo da Sand AI gera imagem e áudio juntos, em clipes de até 30 segundos. Chegou com exclusividade no Higgsfield.",
             src="higgsfield.ai", credit="Vídeo: Higgsfield / Sand AI"),
        dict(frame="exo_map.png", fit="contain", kicker="06 · ESPAÇO", hl="Dois amadores acharam possíveis planetas com IA",
             body="Usando Codex e Astra em dados dos telescópios Kepler e TESS. Um astrônomo do SETI Institute achou dois dos mesmos sinais.",
             src="openai.com", credit="Imagem: OpenAI / NASA"),
        dict(frame="shirudo.png", fit="contain", kicker="07 · SEGURANÇA", hl="OpenAI e Cisco lançam o Shirudo",
             body="Um runtime open source para Linux que protege sistemas em funcionamento enquanto as correções de segurança são aplicadas.",
             src="openai.com", credit="Imagem: OpenAI"),
    ],
    captions=dict(
        instagram="""🚨🤖 Resumo da semana: 7 notícias de IA que você precisa saber.

1) Nvidia trava envio de servidores de IA para 4 países da Ásia.
2) O GPT-6 aprendeu a desenhar proteínas.
3) ChatGPT vai juntar Chat e Work num limite de uso só.
4) A busca do Google agora pode usar seu Wallet e seu Drive.
5) MAGI-2 chega ao Higgsfield: vídeo com som gerado junto.
6) Dois amadores acharam possíveis planetas com Codex e Astra.
7) OpenAI e Cisco lançam o Shirudo.

Qual dessas te surpreendeu mais? 🤔💬

📅 Notícias de 23/11/2026 a 26/11/2026.
Fontes: openai.com, blog.google, higgsfield.ai, techcrunch.com e olhardigital.com.br (com Financial Times).
""" + FOLLOW + "\n" + TAGS + " #resumodasemana #nvidia #openai #google #inteligenciaartificial #ia #tecnologia",
        tiktok="7 notícias de IA da semana: Nvidia trava servidores na Ásia, GPT-6 desenha proteínas, ChatGPT junta Chat e Work, Google conecta Wallet ao AI Mode e mais. " + TAGS + " #resumodasemana #ia #tecnologia Fontes: OpenAI, Google, Higgsfield, TechCrunch, Olhar Digital",
    ),
    sources=[["OpenAI", "https://openai.com/index/gpt-6-models-demonstrate-intrinsic-protein-design-capabilities/"],
             ["TechCrunch", "https://techcrunch.com/2026/11/25/openai-says-heavy-chatgpt-users-may-hit-limits-sooner-as-it-merges-chat-and-work/"],
             ["Google", "https://blog.google/products-and-platforms/products/search/google-search-personal-intelligence-apps/"],
             ["Higgsfield", "https://higgsfield.ai/blog/higgsfield-magi-2"],
             ["Olhar Digital", "https://olhardigital.com.br/2026/11/26/pro/nvidia-proibe-envio-de-servidores-para-quatro-paises-asiaticos"]],
)

# ---------- 9. MAGI-2 on Higgsfield (every slide is official video with its original sound) ----------
post(
    id="2026-11-30_w09", date="2026-11-30", slot="19:00", kind="hig", tag="SÉRIE HIGGSFIELD",
    headline="MAGI-2: vídeo com som feito por IA, só no Higgsfield",
    cover=dict(frame="magi_robot.jpg", hl="MAGI-2: VÍDEO|COM SOM FEITO|POR IA", hi=[1, 2], sub="Chegou com exclusividade no Higgsfield",
               credit="Vídeo: Higgsfield / Sand AI", video=dict(src="magi_robot.mp4", cuts=[1.0, 6.0], each=1.5,
               more=[["magi_penguin.mp4", 1.0, 1.5], ["magi_red.mp4", 1.0, 1.5]])),
    slides=[
        dict(frame="magi_penguin.jpg", kicker="O QUE É", hl="Imagem e som gerados juntos",
             body="O MAGI-2, da Sand AI, cria a cena e o áudio ao mesmo tempo: falas, efeitos e música. Ligue o som 🔊",
             src="higgsfield.ai", credit="Vídeo: Higgsfield / Sand AI"),
        dict(frame="magi_bar.jpg", kicker="ATÉ 30 SEGUNDOS", hl="Clipes de 4 a 30 segundos em 1080p",
             body="Em seis formatos, do vertical 9:16 ao cinema 21:9. Dá pra usar até 10 imagens, 5 vídeos e 5 áudios de referência.",
             src="higgsfield.ai", credit="Vídeo: Higgsfield / Sand AI"),
        dict(frame="magi_beach.jpg", kicker="QUANTO CUSTA", hl="US$ 0,08 por segundo",
             body="No app, um clipe de 10 segundos custa 25 créditos, segundo a Higgsfield. O som já está incluído no preço.",
             src="higgsfield.ai", credit="Vídeo: Higgsfield / Sand AI"),
        dict(frame="magi_red.jpg", kicker="NO RANKING", hl="2º lugar entre seis modelos",
             body="Numa avaliação de 24/11 divulgada pela Higgsfield, só o Seedance 2.5 ficou à frente.",
             src="higgsfield.ai", credit="Vídeo: Higgsfield / Sand AI"),
    ],
    captions=dict(
        instagram="""🎬🔊 Esse vídeo inteiro, com som, foi feito por IA.

É o MAGI-2, novo modelo de vídeo da Sand AI, que chegou com exclusividade no Higgsfield. Ele gera imagem e áudio juntos (falas, efeitos e música) em clipes de 4 a 30 segundos em 1080p.

O preço é de US$ 0,08 por segundo, com o som incluído. Numa avaliação de 24/11 divulgada pela Higgsfield, ele ficou em 2º lugar entre seis modelos.

Qual cena te convenceu mais? 🤔💬

📅 Notícia de 25/11/2026.
Fonte: higgsfield.ai. Vídeos: Higgsfield / Sand AI.
""" + FOLLOW + "\n" + TAGS + " #higgsfield #magi2 #sandai #aivideo #inteligenciaartificial #ia",
        tiktok="Esse vídeo com som foi todo feito por IA: é o MAGI-2, da Sand AI, agora no Higgsfield. Até 30 s em 1080p. " + TAGS + " #higgsfield #magi2 #aivideo #ia Fonte: Higgsfield",
    ),
    sources=[["Higgsfield", "https://higgsfield.ai/blog/higgsfield-magi-2"], ["Higgsfield", "https://higgsfield.ai/magi-2-intro"]],
)

# ---------- 2. Nvidia ----------
post(
    id="2026-11-29_w02", date="2026-11-29", slot="12:30", kind="news", tag="NOTÍCIA",
    headline="Nvidia trava envio de servidores de IA para 4 países da Ásia",
    cover=dict(frame="nv_rack.jpg", fit="contain", hl="NVIDIA TRAVA|SERVIDORES DE IA|PARA 4 PAÍSES", hi=[2], sub="Malásia, Singapura, Tailândia e Indonésia",
               credit="Imagem: NVIDIA"),
    slides=[
        dict(frame="nv_pod.jpg", fit="contain", kicker="O QUE ACONTECEU", hl="A Nvidia mandou parar os envios",
             body="Segundo o Financial Times, parceiras foram orientadas a não enviar servidores com chips de IA da Nvidia para os quatro países. Dell e Supermicro estão entre as afetadas.",
             src="Financial Times, via olhardigital.com.br", credit="Imagem: NVIDIA"),
        dict(frame="nv_rack.jpg", fit="contain", kicker="POR QUÊ", hl="Os EUA fecharam uma brecha",
             body="Novas regras querem barrar o contrabando de chips e empresas chinesas que alugam computação em data centers fora da China.",
             src="olhardigital.com.br", credit="Imagem: NVIDIA"),
        dict(frame="nv_pod.jpg", fit="contain", kicker="E AGORA", hl="Ainda não se sabe se é temporário",
             body="O Sudeste Asiático vive um boom de data centers. Só a Malásia recebeu cerca de US$ 559 bilhões em investimentos em infraestrutura de IA.",
             src="olhardigital.com.br", credit="Imagem: NVIDIA"),
    ],
    captions=dict(
        instagram="""🚨🤖 A Nvidia travou o envio de servidores de IA para 4 países da Ásia.

Segundo o Financial Times, a empresa orientou parceiras a não enviar servidores com seus chips de IA para Malásia, Singapura, Tailândia e Indonésia. Dell e Supermicro estão entre as afetadas.

A medida vem depois de novas regras dos EUA contra o contrabando de chips e o aluguel de computação por empresas chinesas em data centers fora da China. Ainda não está claro se a pausa é temporária.

O que isso muda na corrida da IA? 🤔💬

📅 Notícia de 26/11/2026.
Fontes: olhardigital.com.br (com Financial Times).
""" + FOLLOW + "\n" + TAGS + " #nvidia #chips #datacenter #inteligenciaartificial #ia #tecnologia",
        tiktok="A Nvidia travou o envio de servidores de IA para Malásia, Singapura, Tailândia e Indonésia, segundo o Financial Times. Dell e Supermicro estão entre as afetadas. " + TAGS + " #nvidia #chips #ia Fonte: Olhar Digital / FT",
    ),
    sources=[["Olhar Digital", "https://olhardigital.com.br/2026/11/26/pro/nvidia-proibe-envio-de-servidores-para-quatro-paises-asiaticos"],
             ["Olhar Digital", "https://olhardigital.com.br/2026/11/27/pro/china-encontra-maneira-de-acessar-chips-de-ia-dos-eua-mesmo-com-sancoes"]],
)

# ---------- 3. Genie 4 funny/trendy video (Reel) ----------
post(
    id="2026-11-29_w03", date="2026-11-29", slot="19:00", kind="video", tag="VÍDEO DE IA",
    headline="POV: você pede pra IA um mundo de formigas",
    reel=dict(clips=[["genie_ants.mp4", 0, 7.0], ["genie_villa.mp4", 0, 6.0]], hl="POV: VOCÊ PEDE PRA IA|UM MUNDO DE FORMIGAS 🐜", hi=[1],
              sub="Genie 4, do Google DeepMind: mundos que você explora e muda digitando", credit="Vídeo: Google DeepMind (Genie 4)"),
    captions=dict(
        instagram="""😂🐜 POV: você pede pra IA do Google um mundo inteiro... de formigas.

Esse é o Genie 4, o modelo de mundos do Google DeepMind. Você explora o mundo, muda o clima, adiciona personagens e ouve o som do lugar em tempo real, só digitando.

Ele já está liberado para assinantes elegíveis do Google AI Ultra. Quem é Google AI Pro pode entrar na lista de espera.

Que mundo você criaria? 🤔💬

📅 Notícia de 18/11/2026.
Fonte: blog.google. Vídeo: Google DeepMind.
""" + FOLLOW + "\n" + TAGS + " #genie4 #google #deepmind #aivideo #inteligenciaartificial #ia #memes",
        tiktok="POV: você pede pra IA um mundo de formigas 🐜 É o Genie 4, do Google DeepMind. Que mundo você criaria? " + TAGS + " #genie4 #google #aivideo #ia Fonte: Google DeepMind",
    ),
    sources=[["Google", "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/"]],
)

# ---------- 4. OpenAI proteins ----------
post(
    id="2026-11-30_w04", date="2026-11-30", slot="08:00", kind="news", tag="NOTÍCIA",
    headline="O GPT-6 aprendeu a desenhar proteínas",
    cover=dict(frame="protein_fold_c.jpg", hl="O GPT-6 APRENDEU|A DESENHAR|PROTEÍNAS", hi=[1, 2], sub="E passou em testes de laboratório", credit="Imagem: OpenAI", video=dict(src="protein_antibody.mp4", cuts=[0.0, 2.5], each=2.5)),
    slides=[
        dict(frame="protein_guide_c.jpg", kicker="COMO FUNCIONA", hl="Só raciocínio e código",
             body="Os modelos GPT-6 criam o formato e a sequência de aminoácidos de novas proteínas sem chamar modelos especializados de biologia.",
             src="openai.com", credit="Imagem: OpenAI"),
        dict(frame="protein_antibody_c.jpg", kicker="NO LABORATÓRIO", hl="Sinais de ligação em cinco alvos",
             body="Em testes com a Onava, proteínas baseadas em desenhos do GPT-6.2 se ligaram aos alvos. Anticorpos redesenhados continuaram funcionando.",
             src="openai.com", credit="Imagem: OpenAI"),
        dict(frame="protein_fold_c.jpg", kicker="POR QUE IMPORTA", hl="Proteínas fazem o trabalho das células",
             body="Desenhar proteínas novas pode ajudar a bloquear sinais de células de câncer ou até a capturar CO₂ do ar, segundo a OpenAI.",
             src="openai.com", credit="Imagem: OpenAI"),
    ],
    captions=dict(
        instagram="""🚨🧬 O GPT-6 aprendeu a desenhar proteínas.

Segundo a OpenAI, os modelos GPT-6 criam o formato e a sequência de novas proteínas usando só raciocínio e código, sem chamar modelos especializados de biologia.

Em testes de laboratório com a Onava, proteínas baseadas em desenhos do GPT-6.2 mostraram sinais de ligação em cinco alvos. Modelos especializados ajudaram a escolher os candidatos.

Você confiaria numa IA para criar remédios? 🤔💬

📅 Notícia de 24/11/2026.
Fonte: openai.com.
""" + FOLLOW + "\n" + TAGS + " #openai #gpt6 #ciencia #biologia #inteligenciaartificial #ia",
        tiktok="O GPT-6 desenha proteínas só com raciocínio e código. Em testes, desenhos do GPT-6.2 se ligaram a cinco alvos. " + TAGS + " #openai #ciencia #ia Fonte: OpenAI",
    ),
    sources=[["OpenAI", "https://openai.com/index/gpt-6-models-demonstrate-intrinsic-protein-design-capabilities/"]],
)

# ---------- 5. Humor: ChatGPT single usage meter ----------
post(
    id="2026-11-30_w05", date="2026-11-30", slot="12:30", kind="humor", tag="HUMOR",
    headline="Você: só mais uma perguntinha pro ChatGPT",
    cover=dict(frame="astra.jpg", hl="VOCÊ: “SÓ MAIS UMA|PERGUNTINHA PRO|CHATGPT” 🫠", hi=[0], sub="O novo limite de uso único:", credit="Imagem: OpenAI", video=dict(src="astra_hero.mp4", cuts=[0.0, 3.0], each=2.5)),
    slides=[
        dict(frame="galaxy.png", kicker="A PIADA É NOSSA. O FATO É REAL", hl="Chat e Work vão dividir o mesmo limite",
             body="A OpenAI começou a juntar os dois num medidor de uso único. Quem usa muito pode bater o limite antes, disse a empresa ao TechCrunch.",
             src="techcrunch.com", credit="Imagem: OpenAI"),
        dict(frame="astra.jpg", kicker="O LADO BOM", hl="O Instant continua ilimitado",
             body="Conversas com o modelo Instant não contam no limite. A mudança começou com poucos assinantes Pro e chega a mais gente em dezembro.",
             src="techcrunch.com", credit="Imagem: OpenAI"),
    ],
    captions=dict(
        instagram="""😂🫠 Você: "só mais uma perguntinha pro ChatGPT". O novo limite único: 📉

A piada é nossa. O fato é do TechCrunch: a OpenAI começou a juntar Chat e Work num medidor de uso único. A empresa diz que a maioria não vai notar diferença, mas quem usa muito pode bater o limite antes. O modelo Instant segue ilimitado.

Quantas perguntas você faz por dia? 🤔💬

📅 Notícia de 25/11/2026.
Fonte: techcrunch.com.
""" + FOLLOW + "\n" + TAGS + " #humor #chatgpt #openai #inteligenciaartificial #ia #memes",
        tiktok="Você: só mais uma perguntinha pro ChatGPT. O novo limite único: 🫠 (Chat e Work vão dividir o mesmo medidor) " + TAGS + " #humor #chatgpt #memes Fonte: TechCrunch",
    ),
    sources=[["TechCrunch", "https://techcrunch.com/2026/11/25/openai-says-heavy-chatgpt-users-may-hit-limits-sooner-as-it-merges-chat-and-work/"]],
)

# ---------- 6. Higgsfield series ----------
post(
    id="2026-11-30_w06", date="2026-12-01", slot="19:00", kind="hig", tag="SÉRIE HIGGSFIELD",
    headline="Higgsfield quer fazer novelinhas por menos de US$ 10 mil",
    cover=dict(frame="hf_crew.jpg", hl="NOVELINHA FEITA|POR IA POR MENOS|DE US$ 10 MIL", hi=[2], sub="A Higgsfield lançou o Short Drama", credit="Imagem: Higgsfield"),
    slides=[
        dict(frame="hf_card.jpg", kicker="O QUE É", hl="Do roteiro à série vertical",
             body="O Short Drama, em beta, transforma um roteiro formatado numa série de microdrama. Ele monta uma ficha dos personagens e gera tudo durante a noite, ou você dirige cena a cena.",
             src="higgsfield.ai", credit="Imagem: Higgsfield"),
        dict(frame="hf_city.jpg", kicker="OS NÚMEROS, SEGUNDO A HIGGSFIELD", hl="De US$ 400 mil para menos de US$ 10 mil",
             body="É a diferença entre uma série premium com atores e uma feita com o Short Drama, em horas. O mercado de microdramas vale US$ 14 bilhões.",
             src="higgsfield.ai", credit="Imagem: Higgsfield"),
        dict(frame="hf_house.jpg", kicker="E OS DIREITOS?", hl="O conteúdo é do cliente",
             body="Clientes empresariais ficam com toda a propriedade intelectual, e a Higgsfield diz que não treina seus modelos com os dados deles.",
             src="higgsfield.ai", credit="Imagem: Higgsfield"),
    ],
    captions=dict(
        instagram="""🎬🤖 A Higgsfield quer fazer novelinhas de celular por menos de US$ 10 mil.

A empresa lançou em beta o Short Drama: você envia um roteiro formatado e ele vira uma série vertical de microdrama. Segundo a Higgsfield, uma série premium com atores pode custar até US$ 400 mil.

Ela também diz que os clientes ficam com toda a propriedade intelectual. Todos os números são da própria empresa.

Você assistiria a uma novela feita por IA? 🤔💬

📅 Notícia de 23/11/2026.
Fonte: higgsfield.ai.
""" + FOLLOW + "\n" + TAGS + " #higgsfield #aivideo #microdrama #inteligenciaartificial #ia",
        tiktok="A Higgsfield lançou o Short Drama: roteiro vira série vertical por menos de US$ 10 mil, segundo a empresa. " + TAGS + " #higgsfield #aivideo #ia Fonte: Higgsfield",
    ),
    sources=[["Higgsfield", "https://higgsfield.ai/blog/higgsfield-opens-14b-microdrama-market"]],
)

# ---------- 7. Google AI Mode ----------
post(
    id="2026-12-01_w07", date="2026-12-01", slot="08:00", kind="news", tag="NOTÍCIA",
    headline="A busca do Google agora pode usar seu Wallet e seu Drive",
    cover=dict(frame="aim_guide.jpg", fit="contain", bg="#F4F5F7", hl="A BUSCA DO GOOGLE|AGORA LÊ SEUS GASTOS|E DOCUMENTOS", hi=[1, 2],
               sub="Se você deixar", credit="Imagem: Google", video=dict(src="aim_card.mp4", cuts=[8.0, 14.0, 20.5, 27.0], each=1.3, fit="contain", bg="#F4F5F7")),
    slides=[
        dict(frame="aim_q.jpg", fit="contain", bg="#F4F5F7", kicker="COMO FUNCIONA", hl="Conecte Wallet, Drive e Gemini",
             body="No AI Mode, a Personal Intelligence passa a usar seus gastos, documentos e conversas para responder melhor.",
             src="blog.google", credit="Imagem: Google"),
        dict(frame="aim_guide.jpg", fit="contain", bg="#F4F5F7", kicker="EXEMPLO DO GOOGLE", hl="Qual cartão usar em cada compra",
             body="Pergunte como tirar mais proveito dos seus cartões e a busca monta um guia com o melhor cartão para cada tipo de gasto.",
             src="blog.google", credit="Imagem: Google"),
        dict(frame="aim_wed.jpg", fit="contain", bg="#F4F5F7", kicker="VOCÊ NO CONTROLE", hl="É opcional",
             body="Você ativa nas configurações de personalização da busca, escolhe quais apps conectar e pode mudar isso quando quiser.",
             src="blog.google", credit="Imagem: Google"),
    ],
    captions=dict(
        instagram="""🚨🔎 A busca do Google agora pode usar seu Wallet e seu Drive.

No AI Mode, dá pra conectar Google Wallet, Drive e o app Gemini à Personal Intelligence. Aí a busca responde com base nos seus gastos, documentos e conversas, como montar um guia de qual cartão usar em cada compra.

É opcional: você ativa nas configurações de personalização da busca e escolhe quais apps conectar.

Você deixaria a busca ver seus gastos? 🤔💬

📅 Notícia de 23/11/2026.
Fonte: blog.google.
""" + FOLLOW + "\n" + TAGS + " #google #aimode #gemini #inteligenciaartificial #ia #tecnologia",
        tiktok="A busca do Google agora pode usar seu Wallet e seu Drive no AI Mode, se você deixar. " + TAGS + " #google #aimode #ia Fonte: Google",
    ),
    sources=[["Google", "https://blog.google/products-and-platforms/products/search/google-search-personal-intelligence-apps/"]],
)

# ---------- 8. Exoplanets ----------
post(
    id="2026-12-01_w08", date="2026-12-01", slot="12:30", kind="news", tag="NOTÍCIA",
    headline="Dois amadores acharam possíveis planetas com IA",
    cover=dict(frame="galaxy.png", hl="DOIS AMADORES|ACHARAM POSSÍVEIS|PLANETAS COM IA", hi=[2], sub="Com Codex e Astra, da OpenAI", credit="Imagem: OpenAI"),
    slides=[
        dict(frame="galaxy.png", kicker="QUEM SÃO", hl="Um engenheiro e um fundador de startup",
             body="Kevin Bond usou o Codex em dados de cerca de 100 mil estrelas do Kepler. Ethan Byrd usou o Astra em dados de cerca de 19 milhões de estrelas.",
             src="openai.com", credit="Imagem: OpenAI"),
        dict(frame="astra.jpg", kicker="COMO SE ACHA UM PLANETA", hl="Procurando quedas no brilho",
             body="Quando um planeta passa na frente da estrela, o brilho dela cai um pouquinho. A IA ajudou a procurar essas quedas em dados públicos.",
             src="openai.com", credit="Imagem: OpenAI"),
        dict(frame="exo_map.png", fit="contain", kicker="E AGORA", hl="Os cientistas vão conferir",
             body="Um astrônomo do SETI Institute achou dois dos mesmos sinais. O melhor candidato de Byrd foi enviado à equipe do TESS, da NASA.",
             src="openai.com", credit="Imagem: OpenAI / NASA"),
    ],
    captions=dict(
        instagram="""🚨🪐 Dois astrônomos amadores acharam possíveis planetas com IA.

Kevin Bond, engenheiro da OpenAI, usou o Codex em dados de cerca de 100 mil estrelas do telescópio Kepler. Ethan Byrd, fundador de uma startup, usou o Astra em dados de cerca de 19 milhões de estrelas.

Um astrônomo do SETI Institute encontrou dois dos mesmos sinais, e o melhor candidato de Byrd foi enviado à equipe do TESS, da NASA, para análise.

Você usaria IA para caçar planetas? 🤔💬

📅 Notícia de 24/11/2026.
Fonte: openai.com.
""" + FOLLOW + "\n" + TAGS + " #espaco #exoplanetas #openai #astronomia #inteligenciaartificial #ia",
        tiktok="Dois amadores acharam possíveis planetas usando Codex e Astra em dados dos telescópios Kepler e TESS. " + TAGS + " #espaco #astronomia #ia Fonte: OpenAI",
    ),
    sources=[["OpenAI", "https://openai.com/index/searching-for-distant-planets-with-astra/"]],
)

# Official footage for video slides: (post id, slide number as shown on the slide) -> clip
G = dict(fit="contain", bg="#F4F5F7")
VIDEO = {
    ("2026-11-29_w01", 3): dict(src="protein_antibody.mp4", start=0, dur=5),
    ("2026-11-29_w01", 4): dict(src="astra_hero.mp4", start=1, dur=5),
    ("2026-11-29_w01", 5): dict(src="aim_card.mp4", start=17, dur=5, **G),
    ("2026-11-30_w04", 2): dict(src="protein_guide.mp4", start=0, dur=5),
    ("2026-11-30_w04", 3): dict(src="protein_antibody.mp4", start=0, dur=5),
    ("2026-11-30_w04", 4): dict(src="protein_fold.mp4", start=0, dur=5),
    ("2026-11-30_w05", 2): dict(src="astra_hero.mp4", start=0, dur=5),
    ("2026-11-30_w05", 3): dict(src="astra_hero.mp4", start=5, dur=5),
    ("2026-12-01_w07", 2): dict(src="aim_card.mp4", start=5, dur=5, **G),
    ("2026-12-01_w07", 3): dict(src="aim_card.mp4", start=18, dur=5, **G),
    ("2026-12-01_w07", 4): dict(src="aim_wedding.mp4", start=20, dur=5, **G),
    ("2026-12-01_w08", 3): dict(src="astra_hero.mp4", start=2, dur=5),
}
VIDEO.update({
    ("2026-11-29_w01", 6): dict(src="magi_penguin.mp4", start=0, dur=6, audio=True),
    ("2026-11-30_w09", 2): dict(src="magi_penguin.mp4", start=0, dur=8, audio=True),
    ("2026-11-30_w09", 3): dict(src="magi_bar.mp4", start=0, dur=8, audio=True),
    ("2026-11-30_w09", 4): dict(src="magi_beach.mp4", start=0, dur=8, audio=True),
    ("2026-11-30_w09", 5): dict(src="magi_red.mp4", start=0, dur=8),
})
for p in posts:
    for (pid, num), v in VIDEO.items():
        if p["id"] == pid:
            p["slides"][num - 2]["video"] = v

json.dump(posts, open(__file__.replace("spec.py", "spec.json"), "w"), ensure_ascii=False, indent=1)
print(len(posts), "posts")
