# CLINOS - Design de Interface Móvel

## Visão Geral

O CLINOS é um diário clínico inteligente para registro estruturado de padrões subjetivos. A interface deve ser simples, clara e não-patologizante, seguindo os padrões de design iOS (Human Interface Guidelines).

## Paleta de Cores

- **Primária**: #0A7EA4 (azul profissional)
- **Secundária**: #6B7280 (cinza neutro)
- **Sucesso**: #22C55E (verde suave)
- **Aviso**: #F59E0B (laranja suave)
- **Fundo**: #FFFFFF (claro) / #151718 (escuro)
- **Superfície**: #F5F5F5 (claro) / #1E2022 (escuro)
- **Texto Principal**: #11181C (claro) / #ECEDEE (escuro)
- **Texto Secundário**: #687076 (claro) / #9BA1A6 (escuro)

## Telas Principais

### 1. Tela Home (Registro Diário)
**Propósito**: Registro rápido e intuitivo dos padrões subjetivos do dia.

**Conteúdo**:
- Header com data atual e status do registro (completo/incompleto)
- Card de "Registro de Hoje" com os seguintes campos:
  - Qualidade do sono (slider 0-10)
  - Clareza mental (slider 0-10)
  - Tensão corporal (slider 0-10)
  - Estado emocional (botões de categoria: Calmo, Ansioso, Triste, Alegre, Neutro)
  - Evento marcante do dia (campo de texto curto)
  - Sonhos: Sim/Não (toggle)
- Botão "Salvar Registro" destacado
- Link para "Histórico" e "Análises"

**Funcionalidade**:
- Carregar dados do dia anterior como referência
- Validação básica antes de salvar
- Feedback visual ao salvar (haptic + toast)

### 2. Tela Histórico (Timeline)
**Propósito**: Visualizar registros anteriores e padrões ao longo do tempo.

**Conteúdo**:
- Lista de registros por data (mais recentes primeiro)
- Cada item mostra: data, resumo dos valores (sono, clareza, tensão), estado emocional
- Filtro por período (última semana, mês, 3 meses)
- Busca por evento ou data
- Cada item é clicável para ver detalhes completos

**Funcionalidade**:
- Editar registros anteriores
- Deletar registros
- Visualizar gráfico de tendências ao selecionar período

### 3. Tela Análises (Gráficos)
**Propósito**: Visualização estatística simples dos padrões.

**Conteúdo**:
- Gráfico de linha: Sono × Clareza Mental (últimos 30 dias)
- Gráfico de linha: Tensão Corporal ao longo do tempo
- Distribuição de estados emocionais (gráfico de pizza)
- Correlações simples (ex: "Noites com melhor sono: 7.2/10 média")
- Estatísticas básicas: média, máximo, mínimo

**Funcionalidade**:
- Seletor de período (7, 14, 30, 90 dias)
- Exportação em PDF (marca d'água na versão gratuita)
- Exportação em CSV

### 4. Tela Configurações
**Propósito**: Gerenciar preferências e dados do usuário.

**Conteúdo**:
- Seção "Conta"
  - Nome do usuário
  - Email
  - Versão (Gratuita/Premium)
- Seção "Privacidade"
  - Backup de dados
  - Exportar todos os dados
  - Deletar todos os dados
- Seção "Notificações"
  - Lembrete diário (horário configurável)
  - Som/vibração
- Seção "Sobre"
  - Versão do app
  - Avisos legais
  - Política de privacidade
  - Contato/Suporte

**Funcionalidade**:
- Sincronização com servidor (se Premium)
- Backup local automático

### 5. Tela Detalhes do Registro
**Propósito**: Visualizar e editar um registro específico.

**Conteúdo**:
- Data e hora do registro
- Todos os campos preenchidos (não editáveis em visualização)
- Botão "Editar"
- Botão "Deletar"
- Notas adicionais (se houver)

## Fluxos de Usuário Principais

### Fluxo 1: Registrar Padrão Diário
1. Usuário abre o app
2. Vê tela Home com campos vazios ou dados do dia anterior
3. Preenche sliders (sono, clareza, tensão)
4. Seleciona estado emocional
5. Digita evento marcante (opcional)
6. Marca se teve sonhos
7. Toca "Salvar Registro"
8. App confirma com toast e haptic
9. Registro é armazenado localmente

### Fluxo 2: Visualizar Histórico
1. Usuário toca em "Histórico"
2. Vê lista de registros ordenados por data
3. Toca em um registro
4. Vê detalhes completos
5. Pode editar ou deletar
6. Volta para lista

### Fluxo 3: Analisar Padrões
1. Usuário toca em "Análises"
2. Vê gráficos dos últimos 30 dias
3. Pode mudar período (7, 14, 30, 90 dias)
4. Visualiza correlações simples
5. Pode exportar em PDF ou CSV

### Fluxo 4: Configurar Preferências
1. Usuário toca em "Configurações"
2. Ajusta horário de lembrete
3. Ativa/desativa notificações
4. Pode fazer backup ou exportar dados
5. Volta para Home

## Componentes Reutilizáveis

- **SliderInput**: Slider com label e valor exibido (0-10)
- **EmotionButton**: Botão de estado emocional com ícone
- **RegistryCard**: Card para exibir resumo de um registro
- **StatCard**: Card para exibir estatística (média, máximo, etc.)
- **ModalForm**: Modal para editar registros
- **LineChart**: Gráfico de linha customizado
- **PieChart**: Gráfico de pizza para emoções

## Considerações de UX

- **Acessibilidade**: Textos grandes, contraste adequado, suporte a VoiceOver
- **Performance**: Listas virtualizadas para histórico com muitos registros
- **Offline-first**: Todos os dados armazenados localmente (AsyncStorage)
- **Avisos Legais**: Disclaimer claro em cada tela relevante
- **Marca d'água**: Exportações gratuitas incluem marca d'água "CLINOS - Versão Gratuita"

## Avisos Legais Obrigatórios

Exibir em:
- Tela Home (pequeno, expandível)
- Tela Análises
- Exportações (PDF/CSV)

**Texto**:
> "Este aplicativo não substitui acompanhamento profissional. Nenhum dado é interpretado clinicamente. Use apenas para autoconhecimento e registro pessoal."
