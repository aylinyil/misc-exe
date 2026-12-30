import type { Language } from "./site";

type JournalParagraph = string | { before: string; link: string; after: string };

export type AboutJournalPage = {
  heading: string;
  paragraphs: readonly JournalParagraph[];
};

type AboutJournal = {
  left: AboutJournalPage;
  right: AboutJournalPage;
};

export const sentinelSecurityUrl = "https://sentinel-it-security.de/";

export const aboutJournal: Record<Language, AboutJournal> = {
  de: {
    left: {
      heading: "Hey, ich bin Aylin.",
      paragraphs: [
        "Ich bin Softwareentwicklerin und Gründerin und lebe in Deutschland. Neben der Arbeit in meinem eigenen Unternehmen verbringe ich viel Zeit mit meinen persönlichen Softwareprojekten.",
        "Abseits der Technik höre ich gern Musik, gehe auf Konzerte und lerne neue Sprachen. Viele der Projekte hier sind von meinen Interessen inspiriert oder entstanden, weil ich etwas einfach für mich selbst entwickeln wollte.",
        "MISC.EXE ist eine Sammlung dieser Projekte. Manche sind praktisch, andere entstehen einfach aus Spaß. Von mobilen Apps bis zu Spielen entwickle ich gern ganz unterschiedliche Software, ohne mich auf ein bestimmtes Gebiet festzulegen.",
        "Schau dich gern um. Vielleicht gibt es sogar ein paar versteckte Überraschungen.",
      ],
    },
    right: {
      heading: "Ein Blick auf meinen Weg",
      paragraphs: [
        "Mein beruflicher Weg begann mit einem dualen Studium an der FH Aachen. Dort habe ich Angewandte Mathematik und Informatik (B.Sc.) studiert und parallel die Ausbildung zur Mathematisch-technischen Softwareentwicklerin (MATSE) abgeschlossen.",
        "Ich habe in verschiedenen Branchen gearbeitet, etwa im Versicherungswesen und bei FinTechs. Meine Erfahrung reicht von etablierten Mainframe-Systemen über moderne Webanwendungen und skalierbare Microservices bis hin zu Enterprise-Anwendungen.",
        "Über die Softwareentwicklung hinaus interessieren mich besonders Systemarchitektur, Cloud-Infrastruktur, DevOps und Cybersicherheit.",
        {
          before: "2026 habe ich mich selbstständig gemacht und ",
          link: "Sentinel Security",
          after: " gegründet. Heute entwickle ich eine Cybersicherheitsplattform für Schwachstellenanalyse, Risikopriorisierung und die Automatisierung von Sicherheitsprozessen.",
        },
      ],
    },
  },
  en: {
    left: {
      heading: "Hey, I'm Aylin.",
      paragraphs: [
        "I'm a software engineer and founder based in Germany. Besides running my own company, I spend a lot of my time working on personal software projects.",
        "Outside of tech, I enjoy music, going to concerts and learning new languages. Many of the projects you'll find here are inspired by my own interests or things I simply wanted to build for myself.",
        "MISC.EXE is a collection of those projects. Some are practical, others are purely for fun. From mobile apps to games, I enjoy working on different kinds of software without restricting myself to a particular field.",
        "Feel free to look around. There might even be a few hidden surprises.",
      ],
    },
    right: {
      heading: "A little about my journey",
      paragraphs: [
        "My professional journey began with a dual study programme at FH Aachen, where I earned a Bachelor of Science in Applied Mathematics and Computer Science alongside vocational training as a Mathematical-Technical Software Developer (MATSE).",
        "Over the years, I've worked across different industries, including insurance and financial technology. My experience ranges from established mainframe systems to modern web applications, scalable microservices and enterprise applications.",
        "Beyond software development, I've developed a strong interest in system architecture, cloud infrastructure, DevOps and cybersecurity.",
        {
          before: "In 2026, I decided to take the next step and become self-employed, founding my own company, ",
          link: "Sentinel Security",
          after: ". Today, I'm building a cybersecurity platform focused on vulnerability intelligence, risk prioritisation and security automation.",
        },
      ],
    },
  },
};
