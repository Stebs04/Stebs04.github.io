window.PORTFOLIO_PROFILE = {
    hero: {
        name: 'Stefano Bellan',
        role: 'Junior Full Stack Developer | Backend & Web Applications',
        location: 'Vercelli (VC), Italia',
        summary:
            "Sono laureato in Informatica presso l'Università del Piemonte Orientale (UPO) e mi occupo dello sviluppo di applicazioni web e software gestionali. Ho maturato esperienza nello sviluppo, refactoring e messa in sicurezza di applicazioni backend con PHP e CodeIgniter 4, oltre a realizzare progetti con Python/FastAPI e Java. Mi interessano le architetture software, le API REST, la sicurezza applicativa e lo sviluppo di soluzioni tecnologiche affidabili.",
        cvIt: {
            label: 'Scarica CV Italiano',
            href: 'assets/il-mio-cv.pdf',
            filename: 'Stefano-Bellan-CV-IT.pdf'
        },
        cvEn: {
            label: 'Download CV English',
            href: 'assets/cv-en.pdf',
            filename: 'Stefano-Bellan-CV-EN.pdf'
        }
    },
    experiences: [
        {
            company: 'Sintesi Software S.r.l.',
            role: 'Stage Sviluppo Web Full-Stack',
            period: 'Aprile 2026 – Maggio 2026',
            location: 'Vercelli',
            technologies: ['PHP', 'CodeIgniter 4', 'MySQL', 'JavaScript'],
            highlights: [
                'Contributo al refactoring e alla messa in sicurezza di un gestionale web per ticket di assistenza e offerte commerciali.',
                'Progettazione di un sistema di controllo accessi RBAC/ACL con isolamento multi-tenant a livello di query.',
                'Mitigazione di vulnerabilità SQL Injection, XSS, CSRF e Mass Assignment.',
                'Separazione dei moduli Ticket e Offerte mediante controller dedicati, migrazioni SQL, transazioni atomiche e routing dinamico lato client.',
                'Implementazione di archiviazione protetta degli allegati con deduplicazione SHA-256, streaming sicuro e notifiche asincrone.',
                'Sviluppo del modulo Aree di competenza via API e della funzione Undo su FullCalendar.'
            ],
            metrics: [
                {
                    value: '97',
                    label: 'Interventi tracciati (contributo)',
                    detail: '14 crash · 50 bug · 33 migliorie'
                },
                {
                    value: '66 / 66',
                    label: 'Test black-box superati (100%)',
                    detail: 'Verificati su 4 profili utente'
                }
            ]
        },
        {
            company: 'Source Mate S.r.l.',
            role: 'Stage Sviluppo Web',
            period: 'Giugno 2022',
            technologies: ['HTML', 'CSS', 'JavaScript'],
            highlights: [
                "Sviluppo del frontend di una piattaforma e-commerce, collaborando all'integrazione dei componenti web."
            ],
            metrics: []
        }
    ],
    skillCategories: [
        {
            title: 'Backend e API',
            items: ['PHP', 'CodeIgniter 4', 'Python', 'FastAPI', 'Java', 'API REST']
        },
        {
            title: 'Frontend',
            items: [
                'JavaScript',
                'TypeScript',
                'React',
                'Next.js',
                'HTML5',
                'CSS3',
                'Bootstrap 5',
                'Tailwind CSS',
                'Vite',
                'AJAX',
                'Fetch API',
                'FullCalendar'
            ]
        },
        {
            title: 'Database e architetture',
            items: [
                'MySQL',
                'SQL',
                'ORM',
                'Alembic',
                'LanceDB',
                'MVC',
                'Microservizi',
                'API Gateway',
                'Multi-tenancy'
            ]
        },
        {
            title: 'Sicurezza e testing',
            items: [
                'RBAC/ACL',
                'JWT',
                'SQL Injection',
                'XSS',
                'CSRF',
                'Mass Assignment',
                'Test black-box',
                'Unit testing',
                'Integration testing',
                'E2E testing'
            ]
        },
        {
            title: 'Strumenti e tecnologie aggiuntive',
            items: [
                'Docker',
                'Git/GitHub',
                'LLM',
                'Architetture multi-agente',
                'RAG',
                'MQTT/Mosquitto'
            ]
        }
    ],
    education: [
        {
            degree: 'Laurea Triennale in Informatica',
            institution: 'Università del Piemonte Orientale (UPO), sede di Vercelli',
            dateLabel: 'Data conseguimento',
            graduationDate: '17 dicembre 2026',
            finalGrade: '91/110',
            thesis: 'Architettura e Sicurezza di una piattaforma Web Multi-Tenant',
            academicYear: '2025/2026'
        },
        {
            degree: 'Diploma da Perito Informatico',
            institution: 'ITI Giulio Cesare Faccio di Vercelli',
            dateLabel: 'Anno conseguimento',
            graduationDate: '2023',
            finalGrade: '81/100'
        }
    ],
    contacts: {
        email: 'stefanobellan94@gmail.com',
        github: 'https://github.com/Stebs04',
        linkedin: 'https://www.linkedin.com/in/stefano-bellan-3aa208272'
    }
};
