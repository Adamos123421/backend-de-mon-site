# Adam Sirri

Ingénieur IA et data, en fin d'études à l'INSEA (grande école d'ingénieurs marocaine réputée pour son enseignement de la statistique). Il travaille aussi en conseil : il aide les entreprises à s'équiper en IA pour automatiser leurs tâches.

Recherche : un stage de fin d'études (PFE) en data engineering, data science, IA ou MLOps, à partir de janvier 2027. Date de début et durée flexibles.

Contact : contact@adamsirri.com

## Expériences

### Crédit Agricole · stage, 2026
- Conception de bout en bout d'un assistant IA à base de LLM pour les agents, qui répond à leurs questions sur la qualité des données. Ce n'est pas un RAG : les KPI sont donnés au modèle dans son contexte. L'assistant est en service auprès des agents.
- Pipelines qui chargent environ 48 millions de lignes par jour dans un data lake Azure (ADLS).
- Notebooks Azure Databricks / Apache Spark, avec des tables Delta, qui calculent les KPI de volume, de complétude et de régularité des arrivées.
- Alerte quand le volume d'un domaine baisse par rapport à son propre historique.
- Tableau de bord Power BI pour superviser l'ingestion et suivre ses KPI.
- Outils : Azure, ADLS, Azure Data Factory, Databricks, Spark, Delta, Power BI.

### Deloitte · ERP
- Missions sur des projets ERP.

### Haut Commissariat au Plan (HCP), Direction de l'informatique et des statistiques · stage, 2026
- Développement complet d'une application web et mobile de collecte statistique de terrain : backend en C avec PostgreSQL, microservices conteneurisés avec Docker et communiquant en gRPC.
- Assistant pour les enquêteurs basé sur un LLM local avec une architecture RAG. On peut lui demander par exemple le taux de chômage dans une ville : il retrouve les documents de l'HCP qui en parlent, en fait la synthèse et calcule le résultat.
- Classification des types d'emplois selon une nomenclature : un RAG extrait les 10 candidats les plus proches depuis un fichier JSON, puis un reranker BGE retient le plus compatible.

### Ingénieur IA freelance · 2024 à 2026
- Agents IA connectés au CRM d'agences immobilières. Les agents immobiliers les pilotent depuis WhatsApp et leur délèguent des tâches qu'ils faisaient à la main.
- Serveur MCP qui expose toutes les actions du CRM sous forme d'outils appelés via ses API.
- Couche d'exécution sécurisée qui stocke les identifiants de chaque agent immobilier et exécute les appels authentifiés.
- Agent personnalisé pour chaque utilisateur, avec mémoire et contexte propres.
- Agents commerciaux IA qui s'appuient sur une base de connaissances.
- Sites web dans différents domaines, en Node.js et Spring Boot.

### Good Apps, startup · stage, 2024
- Site web pour des vendeurs, en React.js avec un serveur Spring Boot, construit en équipe.
- Agent IA en chat sur le site : le client écrit ce qu'il cherche et l'agent l'aide à retrouver l'article.

### Eval-Lab et Sciences Po Paris · étude sur les jeunes et les médias, 2025
- Enquêtes téléphoniques auprès d'étudiants, puis traitement des réponses sous Excel : moyenne, réponses dominantes, écart-type.

## Projets

- Outil d'OSINT pour journalistes (Python) : à partir d'un nom et d'un contexte, il reconstitue le parcours public d'une personne en graphe. Recherches via SearXNG ou Bright Data, sources officielles (Légifrance, Pappers, HATVP, PDF publics), extraction des faits par un LLM (Ollama en local, Claude ou OpenAI), recoupement de chaque lien (confirmé, source unique, contradictoire), mémoire des requêtes. Règles déontologiques dans le code : uniquement des faits d'intérêt public, sites de courtiers de données bloqués.
- Plateforme d'aide aux études par l'IA (projet académique) : regroupe les dossiers de cours des étudiants ; l'agent répond directement quand il peut et n'appelle un RAG via MCP que pour les questions sur les cours. Node.js avec un backend Spring Boot.
- Pipeline d'avis sur les agences bancaires (projet académique) : scraping des avis Google Maps, Kafka, PostgreSQL et dbt, nettoyage en Python, analyse de sentiment par NLP, orchestration avec Apache Airflow et Docker.
- Classification de tumeurs du sein (projet académique) : SVM à noyau non linéaire sur 500 échantillons, hyperparamètres optimisés par grid search pour maximiser le rappel, qui atteint 0,93, sur Databricks.

## Ce qu'il propose aux entreprises (offres, pas des projets déjà livrés)

- Une IA qui lit les mails et les réclamations, les classe, les résume, explique ce que le client attend et réunit tout sur un tableau de bord.
- Un ERP Odoo architecturé selon les besoins métier : choix, configuration et liaison des modules, puis ajout de l'IA. Il sait utiliser Odoo.
- Des agents branchés sur les outils de l'entreprise, des assistants qui répondent à partir de ses documents, des pipelines et tableaux de bord fiables.

## Compétences

- IA : LLM, RAG, reranking (BGE), agents, tool calling, MCP (serveurs écrits en Python et en Node.js), LLM locaux avec Ollama, NLP, SVM.
- Data : Azure (ADLS, Data Factory), Databricks, Spark, Delta, Kafka, Airflow, dbt, PostgreSQL, Power BI, Excel.
- Développement : Python, C, JavaScript, Node.js, React, Spring Boot, Prisma, Docker, gRPC, microservices, Git et GitHub.
- Architectures : orientée services, en couches, microservices.

## Engagements

- Ateliers pour des lycéens à Sofia (OIF, Bulgarie) sur le fonctionnement de l'IA, des concepts de base jusqu'aux têtes d'attention.
- Assemblée des Jeunes pour l'Enfance (UNICEF Maroc, UM6P) : propositions de mesures innovantes à l'État pour la protection de l'enfance.
