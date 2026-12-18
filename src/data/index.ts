import bioFr from './sections/bio-fr.json';
import bioEn from './sections/bio-en.json';
import profilMedia from './sections/profil-media.json';
import experiencesFr from './sections/experiences-fr.json';
import experiencesEn from './sections/experiences-en.json';
import ouverturesFr from './sections/ouvertures-fr.json';
import ouverturesEn from './sections/ouvertures-en.json';
import formationsFr from './sections/formations-fr.json';
import formationsEn from './sections/formations-en.json';
import competencesFr from './sections/competences-fr.json';
import competencesEn from './sections/competences-en.json';
import merchandisingFr from './sections/merchandising-fr.json';
import merchandisingEn from './sections/merchandising-en.json';
import merchandisingMedia from './sections/merchandising-media.json';
import coordonnees from './sections/coordonnees.json';
import identiteFr from './sections/identite-fr.json';
import identiteEn from './sections/identite-en.json';
import menuFr from './sections/menu-fr.json';
import menuEn from './sections/menu-en.json';
import seoFr from './sections/seo-fr.json';
import seoEn from './sections/seo-en.json';
import indexation from './sections/indexation.json';
import mentionsFr from './sections/mentions-fr.json';
import mentionsEn from './sections/mentions-en.json';

export const common = { ...profilMedia, ...merchandisingMedia, ...coordonnees, ...indexation };

export const copy = {
  fr: {
    profile: bioFr,
    career: { ...experiencesFr, ...ouverturesFr, ...formationsFr },
    skills: { ...competencesFr, ...merchandisingFr },
    identity: identiteFr,
    nav: menuFr,
    seo: seoFr,
    footer: mentionsFr,
  },
  en: {
    profile: bioEn,
    career: { ...experiencesEn, ...ouverturesEn, ...formationsEn },
    skills: { ...competencesEn, ...merchandisingEn },
    identity: identiteEn,
    nav: menuEn,
    seo: seoEn,
    footer: mentionsEn,
  },
};
