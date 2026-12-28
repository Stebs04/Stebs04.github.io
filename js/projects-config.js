window.PROJECTS_CONFIG = {
    githubUsername: 'Stebs04',
    hiddenRepos: [
        'Stebs04.github.io',
        'Stebs04'
    ],
    featuredOrder: ['BitPub', 'RepEats', 'Vovio'],
    featuredProjects: {
        BitPub: {
            repoName: 'BitPub',
            title: 'BitPub – Piattaforma IoT distribuita Cloud-Edge',
            badge: 'Progetto collaborativo · Microservizi & IoT',
            technologies: ['Java', 'Spring Boot', 'Maven', 'Docker', 'MQTT/Mosquitto'],
            description:
                "Piattaforma distribuita per la gestione di giochi connessi, locali, cataloghi, tornei e statistiche, basata su un'architettura Cloud-Edge a microservizi.",
            contributionTitle: 'Il mio contributo personale',
            contributions: [
                'Sviluppo dei microservizi backend tournament-service, statistics-service, locale-service e game-catalog-service.',
                "Contributo alla configurazione dell'infrastruttura Docker.",
                'Integrazione dei servizi di notifica in tempo reale via WebSocket/MQTT.'
            ],
            previewImage: 'docs/screenshots/player/02-partita-live-inizio-turno.png',
            previewBranch: 'main',
            previewAlt: 'Anteprima interfaccia partita live di BitPub',
            previewIsLogo: false
        },
        RepEats: {
            repoName: 'RepEats',
            title: 'RepEats – Piattaforma Web AI multi-agente per Fitness e Nutrizione',
            badge: 'Progetto collaborativo · AI Multi-Agente & RAG',
            technologies: ['Python', 'FastAPI', 'RAG', 'LanceDB', 'OpenFoodFacts', 'SSE'],
            description:
                "Piattaforma web basata su agenti AI per supportare gli utenti nel monitoraggio nutrizionale e nell'organizzazione dell'attività fisica.",
            contributionTitle: 'Il mio contributo personale',
            contributions: [
                'Sviluppo del componente conversazionale dedicato alla nutrizione.',
                'Funzionalità di analisi delle immagini dei pasti e scansione barcode con integrazione OpenFoodFacts.',
                "Collaborazione allo sviluppo dell'interfaccia web.",
                'Implementazione della Knowledge Base basata su RAG e LanceDB.',
                'Componenti API FastAPI, streaming SSE e controlli di sicurezza contro risposte non supportate.'
            ],
            previewImage: 'assets/screenshots/15_nutrition_chat_iniziale.png',
            previewBranch: 'main',
            previewAlt: 'Anteprima sezione Nutrition della piattaforma RepEats',
            previewIsLogo: false
        },
        Vovio: {
            repoName: 'Vovio',
            title: 'Vovio – Pipeline AI per trascrizione, traduzione isocrona e doppiaggio video',
            badge: 'Pipeline AI · Orchestrator-Worker',
            technologies: [
                'Python',
                'FastAPI',
                'Next.js',
                'React',
                'Tailwind CSS',
                'Agno',
                'faster-whisper',
                'Coqui TTS'
            ],
            description:
                'Pipeline automatizzata basata su agenti AI per la trascrizione, traduzione isocrona e realizzazione del doppiaggio video con clonazione vocale.',
            contributionTitle: 'Caratteristiche tecniche principali',
            contributions: [
                'Architettura Orchestrator-Worker con agenti specializzati per trascrizione, traduzione e sintesi vocale.',
                'Utilizzo di faster-whisper, Agno/LLM e Coqui TTS.',
                'Integrazione tra frontend Next.js/React e backend FastAPI.',
                'Elaborazioni asincrone tramite task in background e aggiornamento periodico dello stato.'
            ],
            previewImage: 'apps/frontend/public/logo.png',
            previewBranch: 'main',
            previewAlt: 'Logo di Vovio',
            previewIsLogo: true
        }
    }
};
