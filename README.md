# Pedro & Júlia — Retrospectiva 2026

Site estático, responsivo (mobile-first) e interativo feito em HTML5, CSS3 e JavaScript puro — pronto para publicar no **GitHub Pages**.

## Estrutura de Pastas

```text
retrospectiva-pedro-julia/
├── index.html
├── style.css
├── script.js
└── assets/
    ├── fotos/
    │   ├── 00-capa.jpg
    │   ├── 01-encontro-zero.jpg
    │   ├── 02-primeiro-beijo.jpg
    │   ├── 03-namoro.jpg
    │   ├── 04-op1.jpg
    │   ├── 05-proteq.jpg
    │   ├── 06-aniversario-rex.jpg
    │   ├── 07-hobbies.jpg
    │   └── 08-pais.jpg
    └── audio/
        └── dracula.mp3
```

## Como personalizar

1. **Fotos:** Adicione suas fotos em `assets/fotos/` usando exatamente os nomes listados acima. Enquanto alguma foto não estiver lá, o site exibe automaticamente um card placeholder elegante sem quebrar o visual.
2. **Música:** Coloque `dracula.mp3` ("Dracula" — Tame Impala) em `assets/audio/`. Se preferir não subir o MP3, o player flutuante já possui um botão discreto **Abrir no Spotify**.
3. **Textos e Carta Final:** Abra `index.html` e procure pelos comentários `<!-- EDITE ... -->` (especialmente na seção da Carta Final e nos versos das piadas internas).
4. **Datas dos Contadores:** Todas as 4 datas estão reunidas no topo de `script.js` no objeto `DATES`.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie o conteúdo desta pasta (`index.html`, `style.css`, `script.js` e `assets/`).
2. No repositório, vá em **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha `main` e `/ (root)`, e clique em **Save**.
4. Em poucos minutos o site estará no ar pronto para enviar no celular!
