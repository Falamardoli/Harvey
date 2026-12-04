# HARVEY — versão 0.1 (interface e avatar)

Assistente pessoal de IA. Esta versão entrega o planejamento (Etapa 1) e a esfera animada.
**Ainda não há login, conversa, IA, voz nem memória.**

## 1. O que funciona
- Esfera com rosto, flutuação, piscadas e movimento do olhar.
- Sete estados visuais.
- Sincronização da boca pela intensidade real do áudio (arquivo de áudio ou sinal de teste).
- Reação da esfera ao microfone.
- Layout para computador e celular.

## 2. Requisitos
- Node.js 22.18 ou mais novo (https://nodejs.org). Confira no terminal: `node -v`
- VS Code
- Chrome ou Edge atualizados

## 3. Instalação e execução
1. Extraia o `harvey.zip`.
2. No VS Code: **Arquivo > Abrir Pasta** e escolha a pasta `harvey` (a que contém `package.json`).
3. Abra o terminal: **Terminal > Novo Terminal**.
4. Rode:

```bash
npm install
npm run dev
```

5. Abra http://localhost:3000 no navegador.
6. Para parar, pressione `Ctrl + C` no terminal.

## 4. Como testar
| Ação | Resultado esperado |
|---|---|
| Sinal de teste | Boca abre e fecha acompanhando os pulsos; depois volta ao repouso. O sinal é um zumbido, não é voz |
| Abrir áudio (MP3/WAV com fala) | Boca acompanha o volume da gravação |
| Testar microfone | O navegador pede permissão; brilho e anel reagem à sua voz |
| Parar | Áudio e microfone são desligados |
| Botões de estado | Muda só a aparência |
| Abrir um arquivo que não é áudio | Estado de erro e botão "Tentar novamente" |

Testes e checagem de tipos:

```bash
npm test
npm run typecheck
npm run build
```

## 5. Como a boca funciona
1. O som passa por um `AnalyserNode` (Web Audio API).
2. A cada quadro (`requestAnimationFrame`) calculamos o volume médio (RMS) em `src/lib/audio/level.ts`.
3. O valor vira um número de 0 a 1, suavizado, gravado na variável CSS `--level`.
4. O CSS usa `--level` para definir a altura da boca.

É sincronização por **amplitude**: a boca segue o volume, não o formato de cada letra.

A voz do navegador (`SpeechSynthesis`) não entrega o áudio para análise. Por isso a fala do Harvey usará um
serviço de TTS no servidor, que devolve um arquivo de áudio, reproduzido pela mesma função `play`.

## 6. Configuração, Supabase, migrações e APIs
Nada disso é necessário na versão 0.1. O arquivo `.env.example` já lista as variáveis.
Quando chegar a hora: copie para `.env.local` (na raiz, ao lado do `package.json`) e preencha.
O `.gitignore` impede que `.env.local` vá para o GitHub. A criação do projeto Supabase e o SQL
das tabelas virão na Etapa 3; as chaves de IA, na Etapa 5.

## 7. Publicação
Dá para publicar na Vercel: envie a pasta para um repositório no GitHub e importe em https://vercel.com.
Use HTTPS, exigido pelo microfone. Como ainda não há login, a página fica aberta a qualquer visitante.

## 8. Solução de problemas
| Problema | O que fazer |
|---|---|
| `npm` não é reconhecido | Instale o Node.js e reabra o VS Code |
| PowerShell diz que a execução de scripts está desabilitada | Use o terminal "Command Prompt" no VS Code |
| Porta 3000 ocupada | Use o endereço que o terminal mostrar, ou `npm run dev -- -p 3001` |
| Microfone negado | Clique no ícone ao lado do endereço, permita e recarregue |
| Microfone não funciona pelo celular usando o IP do PC | Navegadores exigem HTTPS fora de `localhost` |
| Animações quase paradas | Verifique se "reduzir movimento" está ativo no sistema |

## 9. Limitações conhecidas
- Nada é salvo; recarregar a página reinicia tudo.
- Não há reconhecimento de fala nem palavra de ativação nesta versão.
- "Rede disponível" indica só o que o navegador informa sobre a rede, não a conexão com um servidor.

Arquitetura completa: `docs/ARQUITETURA.md`.
