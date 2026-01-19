# CLINOS - Project TODO

## Fase 1: Estrutura Base e Branding
- [x] Gerar logo customizado do app
- [x] Atualizar app.config.ts com branding (nome, logo URL)
- [x] Configurar paleta de cores no tailwind.config.js
- [x] Criar estrutura de pastas para componentes e hooks

## Fase 2: Tela Home - Registro Diário
- [x] Implementar SliderInput component para valores 0-10
- [x] Implementar EmotionButton component para estados emocionais
- [x] Criar formulário de registro diário na Home
- [x] Integrar AsyncStorage para persistência local
- [x] Implementar validação básica de campos
- [x] Adicionar feedback haptic ao salvar
- [x] Exibir toast de confirmação
- [ ] Carregar dados do dia anterior como referência
- [x] Adicionar disclaimer legal na Home

## Fase 3: Tela Histórico
- [x] Criar tela Histórico com lista de registros
- [x] Implementar FlatList com registros ordenados por data
- [x] Criar RegistryCard component para resumo de registro
- [x] Implementar filtro por período (semana, mês, 3 meses)
- [ ] Implementar busca por data/evento
- [x] Criar tela de detalhes do registro
- [ ] Implementar edição de registros anteriores
- [x] Implementar deleção de registros com confirmação

## Fase 4: Tela Análises e Gráficos
- [x] Integrar biblioteca de gráficos (react-native-chart-kit)
- [x] Implementar LineChart para Sono × Clareza Mental
- [x] Implementar LineChart para Tensão Corporal
- [x] Implementar PieChart para distribuição de emoções
- [x] Calcular correlações simples entre variáveis
- [x] Exibir estatísticas básicas (média, máximo, mínimo)
- [x] Implementar seletor de período (7, 14, 30, 90 dias)
- [x] Adicionar disclaimer legal na tela de Análises

## Fase 5: Exportação de Dados
- [x] Implementar exportação em CSV (últimos 30 dias na versão gratuita)
- [ ] Implementar exportação em PDF (com marca d'água na versão gratuita)
- [ ] Adicionar opção de compartilhar CSV/PDF
- [ ] Implementar exportação completa para Premium (futuro)

## Fase 6: Tela Configurações
- [x] Criar tela Configurações com abas/seções
- [x] Implementar seção de Conta (nome, email, versão)
- [x] Implementar seção de Privacidade (backup, exportar, deletar dados)
- [x] Implementar seção de Notificações (lembrete diário, horário)
- [x] Implementar seção Sobre (versão, avisos legais, política de privacidade)
- [x] Integrar notificações push para lembrete diário
- [ ] Implementar backup local automático

## Fase 7: Navegação e Tab Bar
- [x] Configurar tab bar com 4 abas (Home, Histórico, Análises, Configurações)
- [x] Mapear ícones no icon-symbol.tsx
- [x] Implementar navegação entre abas
- [ ] Adicionar feedback haptic ao trocar de aba

## Fase 8: Temas e Acessibilidade
- [ ] Testar modo escuro/claro
- [ ] Garantir contraste adequado de cores
- [ ] Testar tamanhos de fonte para acessibilidade
- [ ] Adicionar suporte a VoiceOver (iOS)
- [ ] Testar em diferentes tamanhos de tela

## Fase 9: Testes e Validação
- [ ] Testar fluxo completo de registro diário
- [ ] Testar deleção de registros
- [ ] Testar exportação em CSV
- [ ] Testar gráficos com dados variados
- [ ] Testar notificações de lembrete
- [ ] Testar em iOS e Android (via Expo Go)

## Fase 10: Polimento e Entrega
- [ ] Revisar avisos legais em todas as telas
- [ ] Adicionar animações sutis (se tempo permitir)
- [ ] Revisar copy e mensagens do app
- [x] Criar checkpoint final
- [ ] Preparar documentação para o usuário

## Fase 11: Edição de Registros
- [x] Implementar modo de edição na tela de detalhes do registro
- [x] Adicionar botão "Editar" na tela de detalhes
- [x] Reutilizar componentes SliderInput e EmotionButton para edição
- [x] Implementar validação e salvamento de alterações
- [x] Adicionar feedback visual de modo de edição
- [x] Testar fluxo completo de edição

## Fase 12: Autenticação de Usuário
- [x] Integrar com sistema de autenticação do servidor (já existe no template)
- [ ] Implementar tela de login/signup
- [ ] Adicionar verificação de autenticação na navegação

## Fase 13: Endpoints de Sincronização no Backend
- [x] Criar rota POST /api/registries (criar registro)
- [x] Criar rota GET /api/registries (listar registros do usuário)
- [x] Criar rota PUT /api/registries/:id (atualizar registro)
- [x] Criar rota DELETE /api/registries/:id (deletar registro)
- [x] Implementar autenticação nas rotas
- [x] Criar tabela de registries no banco de dados
- [x] Criar tabela de sync metadata

## Fase 14: Sincronização de Dados
- [x] Criar hook useSync para gerenciar sincronização
- [x] Implementar upload de registros locais para servidor
- [x] Implementar download de registros do servidor
- [ ] Implementar sincronização automática periódica
- [ ] Implementar sincronização manual com botão
- [ ] Adicionar indicador de status de sincronização

## Fase 15: Testes de Sincronização
- [ ] Testar login e autenticação
- [ ] Testar criação de registro sincronizado
- [ ] Testar atualização de registro sincronizado
- [ ] Testar deleção de registro sincronizado
- [ ] Testar sincronização entre dois dispositivos
- [ ] Testar offline mode (local storage)


## Fase 16: Modo Offline com Fila de Sincronização
- [x] Criar hook useOfflineQueue para gerenciar fila de operações
- [x] Implementar detecção de conectividade com expo-network
- [x] Armazenar operações pendentes em AsyncStorage
- [x] Sincronizar automaticamente quando conexão for restaurada
- [x] Adicionar indicador de status de conexão na UI
- [x] Implementar retry automático com backoff exponencial
- [ ] Testar fluxo offline/online completo


## Fase 17: Compartilhamento Nativo de CSV
- [x] Instalar expo-sharing
- [x] Implementar função de compartilhamento com Share API
- [x] Salvar CSV em arquivo temporário
- [x] Adicionar botão de compartilhamento na tela de Configurações
- [ ] Testar compartilhamento via WhatsApp, Email, Google Drive


## Fase 18: Exportação de Relatório Mensal em PDF
- [x] Instalar bibliotecas para geração de PDF (pdf-lib, react-native-pdf)
- [x] Criar hook usePDFReport para gerar relatórios
- [x] Implementar cálculo de estatísticas mensais
- [x] Adicionar marca d'agua "Versão Gratuita"
- [x] Integrar botão de exportação PDF na tela de Configurações
- [ ] Gerar gráficos de linha para métricas (preparado para versão futura)
- [ ] Testar geração e compartilhamento de PDF


## Fase 19: Tela de Upgrade com Planos
- [x] Criar tela de Upgrade com comparação de planos
- [x] Implementar sistema de versões (Free vs Premium)
- [x] Adicionar ícones e badges para features premium
- [x] Criar botão de upgrade na tela de Configurações
- [ ] Implementar lógica de features bloqueadas em versão gratuita
- [ ] Adicionar animações e efeitos visuais
- [ ] Testar fluxo de upgrade


## Fase 20: Integração de Sistema de Pagamento
- [x] Instalar dependências do RevenueCat
- [x] Configurar chave de API do RevenueCat
- [x] Criar hook useRevenueCat para gerenciar assinaturas
- [x] Implementar verificação de entitlement premium
- [x] Adicionar botão de compra na tela de Upgrade
- [x] Implementar tratamento de erros de pagamento
- [ ] Testar fluxo completo de assinatura


## Fase 21: Bloqueio de Features Premium
- [x] Criar componente PremiumFeatureModal para pop-up de upgrade
- [x] Bloquear acesso a relatórios PDF na versão gratuita
- [x] Bloquear sincronização automática na versão gratuita
- [x] Adicionar verificação isPremium em settings.tsx
- [ ] Adicionar verificação isPremium em sync.ts
- [x] Implementar mensagens de erro claras
- [ ] Testar bloqueio completo de features


## Fase 22: Badge Premium Discreto
- [x] Criar componente PremiumBadge com design elegante
- [x] Implementar badge flutuante em canto da tela
- [x] Adicionar animação sutil de respiração
- [x] Integrar com hook usePremium
- [ ] Testar visibilidade e posicionamento


## Fase 23: Correção de Compatibilidade Expo Go
- [ ] Remover componentes incompatíveis com Expo Go
- [ ] Simplificar Animated API
- [ ] Corrigir imports de bibliotecas
- [ ] Testar no Expo Go sem erros
- [ ] Remover console errors


## Fase 24: Development Build com EAS
- [x] Configurar EAS CLI
- [x] Criar eas.json com configurações de build
- [x] Criar documentação de development build
- [ ] Gerar development build para iOS
- [ ] Gerar development build para Android
- [ ] Testar notificações push
- [ ] Testar outras funcionalidades nativas


## Fase 25: Correção de CSV e PDF
- [x] Corrigir encoding UTF-8 no CSV para acentos
- [x] Corrigir marca d'água do PDF baseado em isPremium
- [ ] Testar exportação com caracteres especiais


## Fase 26: Interatividade do Badge Premium
- [x] Adicionar Pressable ao PremiumBadge
- [x] Criar modal com informações de assinatura
- [x] Mostrar data de renovação e status
- [x] Adicionar botão para gerenciar assinatura
- [ ] Implementar feedback haptic ao tocar
