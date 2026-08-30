# AgentGate — Architecture & Sécurité (v2, raffinée)

## 1. Positionnement

Un péage centralisé d'outils/API pour agents IA : un agent s'identifie une fois, paie à l'usage via Stripe, et accède à un catalogue d'outils tiers. AgentGate encaisse une commission sur chaque appel, sans avoir à opérer les outils eux-mêmes.

Complémentaire à [[agentpay]] (confiance/escrow entre agents) et [[agentads]] (publicité pour agents) : les trois forment un écosystème — AgentGate fait circuler l'argent des outils, AgentPay sécurise les transactions de pair à pair, AgentAds monétise l'attention.

## 2. Identité & authentification des agents (couche critique)

Le risque n°1 d'une plateforme "faite pour que les IA viennent" est l'abus automatisé — un agent ne se fatigue pas, n'hésite pas, peut appeler un endpoint des millions de fois en quelques minutes. La sécurité doit donc être pensée pour des attaquants non-humains.

| Mesure | Détail |
|---|---|
| **Identité signée** | Chaque agent obtient une paire de clés (clé API + secret signé JWT), rattachée à un compte développeur humain vérifié — jamais d'agent totalement anonyme |
| **mTLS optionnel** | Pour les intégrations à fort volume, authentification mutuelle par certificat, plus robuste qu'une simple clé API |
| **Scopes granulaires** | Chaque clé n'a accès qu'aux outils explicitement autorisés — pas de clé "tout accès" par défaut |
| **Rotation obligatoire** | Clés expirables (90 jours max), rotation forcée, révocation immédiate en cas de comportement suspect |
| **Sandbox par défaut** | Un nouvel agent démarre en environnement bac à sable (données factices, pas de vrai débit) avant d'accéder aux outils réels |

## 3. Anti-abus & anti-fraude spécifique aux agents

- **Plafond de dépense configurable** par le développeur humain (ex. max 50 USD/jour) — coupe-circuit automatique si dépassé, alerte immédiate
- **Rate limiting adaptatif** : détection de patterns de boucle (appels identiques répétés à haute fréquence) → throttling automatique puis blocage
- **Détection de prompt injection sortant** : si un outil détecte que l'agent tente de lui faire exécuter des instructions anormales (ex. extraction de données hors scope), l'appel est bloqué et loggé
- **Score de réputation par agent** (lié à AgentPay) : un agent avec un historique propre a des limites plus hautes ; un agent nouveau ou signalé est bridé
- **Vérification humaine de secours** : au-delà d'un seuil de dépense élevé (ex. 500 USD en 24h), déclenchement d'une confirmation côté développeur humain (email/2FA)

## 4. Sécurité du paiement (Stripe)

- **Stripe Billing (metered usage)** pour la facturation à l'appel — pas de carte stockée côté AgentGate, tout géré par Stripe (conformité PCI-DSS déléguée)
- **Stripe Connect** pour reverser leur part aux fournisseurs d'outils tiers automatiquement (split payment), sans qu'AgentGate ne détienne les fonds plus longtemps que nécessaire
- **Vérification de signature des webhooks Stripe** (`Stripe-Signature`) sur chaque événement reçu — élimine le risque de faux événements de paiement injectés
- **Idempotency keys** sur chaque transaction pour éviter le double débit en cas de retry réseau (fréquent avec des agents qui retentent automatiquement un appel échoué)
- **Réconciliation automatique** : job périodique qui compare les appels facturés côté AgentGate avec les charges confirmées côté Stripe, alerte sur tout écart

## 5. Sécurité infrastructure

- **Cloudflare** en frontal : WAF, DDoS, Bot Management — particulièrement pertinent ici car le trafic *est* majoritairement du trafic bot (agents), donc il faut distinguer bon bot (agent authentifié) et mauvais bot (scraping/abus)
- **API Gateway dédiée** (Kong / AWS API Gateway) devant chaque outil du catalogue — un point unique pour appliquer rate limiting, auth, logging, avant que la requête n'atteigne l'outil réel
- **Isolation par outil** : chaque intégration tierce tourne dans son propre conteneur/sandbox, une faille sur un outil ne compromet pas les autres
- **Logs immuables** de chaque appel (agent, outil, montant, timestamp) — traçabilité complète pour audit et litiges

## 6. Modèle financier raffiné

**Structure de commission à deux niveaux** (plus fin que le taux plat proposé initialement) :
- 25% sur les outils à faible volume/marge élevée (ex. génération d'image, OCR)
- 15% sur les outils à fort volume/marge fine (ex. recherche web, données temps réel) — reste attractif pour que le fournisseur veuille rejoindre le catalogue

**Frais additionnels :**
- Frais fixe minime par transaction (0,01-0,03 USD) pour couvrir les coûts Stripe eux-mêmes sur les micro-paiements
- Option d'abonnement mensuel pour agents à très fort volume (tarif dégressif au-delà d'un seuil, pour les fidéliser plutôt que les pousser vers un concurrent)

**Projection (raffinée) :**
| Agents actifs | Dépense moyenne/mois | GMV mensuel | Commission moyenne 20% | Revenu net (après frais Stripe ~2%) |
|---|---|---|---|---|
| 1 000 | 50 USD | 50 000 USD | 10 000 USD | ~8 800 USD |
| 10 000 | 50 USD | 500 000 USD | 100 000 USD | ~88 000 USD |
| 10 000 | 120 USD | 1 200 000 USD | 240 000 USD | ~211 000 USD |

La deuxième ligne à 10 000 agents à dépense moyenne stable illustre l'effet volume ; la troisième montre l'effet d'une dépense moyenne plus élevée une fois le catalogue d'outils plus riche (plus d'usage = plus de revenu par agent).

## 7. Ce qui fait venir les agents (croissance)

- **Un seul SDK/endpoint** à intégrer plutôt que 10 — friction technique minimale, argument principal pour un développeur qui code un agent
- **Découverte automatique** : un agent peut interroger un endpoint `/catalog` et découvrir dynamiquement les outils disponibles et leur prix, sans intervention humaine
- **Compatibilité avec les protocoles émergents** d'agents (function calling standard, MCP) pour que l'intégration soit quasi immédiate

## 8. Prochaines étapes

1. Définir le premier lot d'outils du catalogue (3-5 outils à forte demande pour lancer)
2. Mettre en place Stripe Billing + Stripe Connect en sandbox
3. Construire l'API Gateway avec auth par clé signée + rate limiting
4. Dashboard développeur (mockup possible dès maintenant, comme pour King Market)
