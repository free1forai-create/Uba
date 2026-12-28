import {
  ABOUT_INTRO,
  ACTIVITIES_TIMELINE,
  CLUSTER_CONTEXT_NOTE,
  CONTACT_INFO,
  DEPARTMENT_FLOWCHART,
  ELIGIBILITY_CHECKLIST,
  FACULTY_COORDINATORS,
  FLIP_CARDS,
  MEMBER_LEAVES,
  MISSION_OBJECTIVES,
  OFFICE_BEARERS,
  RECRUITMENT_FLOWCHART,
  RESPONSIBILITIES_CHECKLIST,
  RIT_DEPARTMENTS,
  SITE_META,
  SOCIAL_INITIATIVES,
  SUPPORT_US,
  VILLAGE_ROOTS,
  VISION_MIND_MAP,
} from '../src/data/ubaData.ts';

export interface RawKnowledgeChunk {
  id: string;
  docId: string;
  title: string;
  section: string;
  content: string;
  keywords: string;
}

/**
 * Builds clean, source-grounded RAG chunks strictly from the official
 * project data file (src/data/ubaData.ts) — zero fabricated facts.
 */
export function buildOfficialKnowledgeChunks(): RawKnowledgeChunk[] {
  const chunks: RawKnowledgeChunk[] = [];

  chunks.push({
    id: 'overview-01',
    docId: 'overview',
    title: 'UBA CLUB Overview',
    section: 'About',
    content: [
      `${SITE_META.brandShort} stands for ${SITE_META.brandFull} at ${SITE_META.institution}.`,
      SITE_META.programNote,
      ABOUT_INTRO.description,
      `Chapter motto under the banyan tree: "${SITE_META.treeTagline}"`,
      'Note: This website is a demo using editable sample data for names, phone, Instagram, and adopted village labels (Village A, B, C). No real personal names are included.',
    ].join('\n'),
    keywords: 'uba unnat bharat abhiyan rit chennai rajalakshmi institute of technology about overview demo',
  });

  chunks.push({
    id: 'why-not-uba-01',
    docId: 'joining-faq',
    title: 'Common Doubts (Why Not UBA?)',
    section: 'Fresher FAQ',
    content: FLIP_CARDS.map(
      (c) => `Doubt: "${c.excuse}" — ${c.answerTitle} ${c.answer} Key takeaway: ${c.takeaway}`
    ).join('\n\n'),
    keywords: 'time schedule saturday exam busy skills experience fresher first year department cse ece mech civil join doubts',
  });

  chunks.push({
    id: 'departments-eligible-01',
    docId: 'joining-faq',
    title: 'Eligible RIT Departments',
    section: 'Eligibility',
    content: `Students from any year and any RIT department can join UBA, including: ${RIT_DEPARTMENTS.join(', ')}.`,
    keywords: 'departments branch eligible cse ai ml data science it ece eee mechanical civil biotech',
  });

  for (const village of VILLAGE_ROOTS) {
    chunks.push({
      id: `village-${village.id}`,
      docId: 'villages',
      title: `Adopted Village Root: ${village.name}`,
      section: 'Villages',
      content: [
        `${village.name} (${village.clusterNote}).`,
        `What we found: ${village.whatWeFound.join(' ')}`,
        `What we did: ${village.whatWeDid.join(' ')}`,
        `What's left: ${village.whatsLeft.join(' ')}`,
      ].join('\n'),
      keywords: `${village.name.toLowerCase()} village root adopted found did left water drain school digital solar sapling hygiene`,
    });
  }

  chunks.push({
    id: 'village-context-01',
    docId: 'villages',
    title: 'Village Adoption Context',
    section: 'Villages',
    content: `${CLUSTER_CONTEXT_NOTE} The Banyan tree displays three roots: Village A, Village B, and Village C.`,
    keywords: 'village cluster nemam agaramel kuthambakkam sample placeholder adopted villages',
  });

  chunks.push({
    id: 'vision-01',
    docId: 'vision-mission',
    title: 'Vision Mind Map',
    section: 'Vision',
    content: VISION_MIND_MAP.map(
      (n) => `${n.label} (${n.subtitle}): ${n.description} Key points: ${n.points.join('; ')}.`
    ).join('\n\n'),
    keywords: 'vision mind map rural dignity sustainable ecosystems appropriate technology student citizenship shared knowledge',
  });

  chunks.push({
    id: 'mission-01',
    docId: 'vision-mission',
    title: 'Mission & Objectives',
    section: 'Mission',
    content: MISSION_OBJECTIVES.map(
      (m) => `${m.title}: ${m.description}`
    ).join('\n'),
    keywords: 'mission objectives goals connect campus village water sanitation digital literacy low-cost tech stewardship',
  });

  for (const track of DEPARTMENT_FLOWCHART) {
    chunks.push({
      id: `track-${track.id}`,
      docId: 'tracks',
      title: track.name,
      section: 'Team Structure',
      content: [
        `${track.name} (${track.leadPlaceholder}): ${track.summary}`,
        `Beginner / first-time tasks: ${track.beginnerTasks.join(' ')}`,
        `Skills gained: ${track.skillsGained.join(', ')}.`,
      ].join('\n'),
      keywords: `${track.name.toLowerCase()} track role team structure beginner tasks skills lead`,
    });
  }

  chunks.push({
    id: 'leadership-01',
    docId: 'team',
    title: 'Faculty Coordinators & Office Bearers (Placeholder Names)',
    section: 'Leadership',
    content: [
      'Faculty Coordinators (sample placeholders — no real names stored):',
      ...FACULTY_COORDINATORS.map((f) => `- ${f.name}, ${f.designation} (${f.department}): ${f.focus}`),
      'Student Office Bearers (sample placeholders):',
      ...OFFICE_BEARERS.map((o) => `- ${o.name}, ${o.designation} (${o.department}): ${o.focus}`),
    ].join('\n'),
    keywords: 'faculty coordinator professor office bearers secretary joint secretary lead mentor names',
  });

  chunks.push({
    id: 'banyan-members-01',
    docId: 'team',
    title: 'Banyan Tree: 30 Member Leaves Summary',
    section: 'Members',
    content: [
      `The Banyan Tree honors ${MEMBER_LEAVES.length} student member leaves plus one glowing empty leaf labeled "Waiting for you" that opens the join form.`,
      'Sample member entries (placeholder names XXXX, YYYY, etc.):',
      ...MEMBER_LEAVES.slice(0, 15).map(
        (m) => `Leaf ${m.id} (${m.name}): ${m.role}, ${m.track}, ${m.department} ${m.year} — ${m.contribution}`
      ),
    ].join('\n'),
    keywords: 'banyan tree leaves 30 members xxxx yyyy waiting for you join leaf contributions',
  });

  chunks.push({
    id: 'banyan-members-02',
    docId: 'team',
    title: 'Banyan Tree: Member Leaves 16–30',
    section: 'Members',
    content: MEMBER_LEAVES.slice(15).map(
      (m) => `Leaf ${m.id} (${m.name}): ${m.role}, ${m.track}, ${m.department} ${m.year} — ${m.contribution}`
    ).join('\n'),
    keywords: 'banyan tree leaves members fresher volunteer mentor plantation design archive',
  });

  chunks.push({
    id: 'timeline-01',
    docId: 'activities',
    title: 'Semester Activities Timeline',
    section: 'Activities',
    content: ACTIVITIES_TIMELINE.map(
      (t) => `${t.phase} — ${t.title}: ${t.description}`
    ).join('\n'),
    keywords: 'timeline schedule semester activities orientation briefing baseline survey gram sabha drives prototype debrief',
  });

  chunks.push({
    id: 'initiatives-01',
    docId: 'activities',
    title: 'Five Social Initiative Focus Areas',
    section: 'Initiatives',
    content: SOCIAL_INITIATIVES.map(
      (s) => `${s.title}: ${s.summary} Example action: ${s.sampleAction}. Best for: ${s.bestFor}.`
    ).join('\n'),
    keywords: 'social initiatives focus areas water sanitation education digital literacy livelihoods tech health hygiene environment documentation gis',
  });

  chunks.push({
    id: 'eligibility-responsibilities-01',
    docId: 'membership',
    title: 'Membership Eligibility & Responsibilities Checklists',
    section: 'Membership',
    content: [
      'Eligibility checklist:',
      ...ELIGIBILITY_CHECKLIST.map((e) => `- ${e.text}`),
      'Member responsibilities checklist:',
      ...RESPONSIBILITIES_CHECKLIST.map((r) => `- ${r.text}`),
    ].join('\n'),
    keywords: 'eligibility responsibilities checklist rules safety consent attendance exams fresher requirements',
  });

  chunks.push({
    id: 'recruitment-01',
    docId: 'membership',
    title: 'Recruitment Flowchart & How to Join',
    section: 'Recruitment',
    content: [
      ...RECRUITMENT_FLOWCHART.map((r) => `Step ${r.step} — ${r.title}: ${r.description}`),
      'Note on the website Join Form: Submitting the demo join form displays a confirmation message and stores nothing.',
    ].join('\n'),
    keywords: 'how to join recruitment flowchart steps apply interest form open briefing buddy pairing village visit',
  });

  chunks.push({
    id: 'contact-support-01',
    docId: 'contact',
    title: 'Contact, Secretary WhatsApp, Social Media & Support Us',
    section: 'Contact',
    content: [
      `Phone (placeholder): ${CONTACT_INFO.phoneDisplay}`,
      `Secretary WhatsApp placeholder number: ${CONTACT_INFO.secretaryWhatsappNumber}`,
      `Email placeholder: ${CONTACT_INFO.email}`,
      `Instagram handle placeholder: ${CONTACT_INFO.instagramHandle}`,
      `Location: ${CONTACT_INFO.campusLocation}`,
      `Support Us: ${SUPPORT_US.status}. ${SUPPORT_US.description}`,
      'Community chat note: The "Your Voice" board on the main page is a browser-local demo chat ("Demo chat: others can\'t see your messages yet.").',
    ].join('\n'),
    keywords: 'contact secretary whatsapp call phone email instagram social media support donations money your voice demo',
  });

  return chunks;
}
