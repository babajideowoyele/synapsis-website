// English text of the DPIA tool: questions, results and the text for participants.
// Still in other files: the section text of the Word document (report.js) and the buttons and headings (app.js, index.html).
// To add a language, copy this file (content.nl.js, ...), translate the values and keep the ids.
// A privacy officer should check each translation:
// the legal terms have fixed official versions in every EU language (see the GDPR on EUR-Lex).
// `say` is what Maskot comments when an option is picked.

export default {
    lang: 'en',

    chapters: ['The recording', 'The people', 'The use', 'The protection'],

    questions: [
        {
            id: 'setting', chapter: 0, icon: 'video', title: 'Where do you record?',
            options: [
                { id: 'classroom', icon: 'chalkboard-user', label: 'In a classroom or school' },
                { id: 'care', icon: 'hospital', label: 'In a hospital, clinic or care home' },
                { id: 'work', icon: 'briefcase', label: 'At a workplace' },
                { id: 'public', icon: 'city', label: 'In a public place', hint: 'Street, museum, station, event', say: 'People walking past count too, even if they are not part of your study.' },
                { id: 'home', icon: 'house', label: 'At people’s homes, or in interviews' },
                { id: 'lab', icon: 'flask', label: 'In a lab or studio' },
                { id: 'existing', icon: 'box-archive', label: 'I use existing recordings', hint: 'An archive, a corpus, online video', say: 'Check what the people in these recordings were told at the time. Video that is public online is still personal data.' },
            ],
        },
        {
            id: 'identifiers', chapter: 0, icon: 'fingerprint', multi: true, title: 'What can be seen or heard?',
            help: 'Pick everything that could help someone recognise a person.',
            options: [
                { id: 'face', icon: 'face-smile', label: 'Faces' },
                { id: 'voice', icon: 'microphone', label: 'Voices', say: 'Voices identify people as well as faces do. We come back to the sound later.' },
                { id: 'body', icon: 'person-walking', label: 'Bodies, clothing and movement' },
                { id: 'place', icon: 'location-dot', label: 'A recognisable place' },
                { id: 'names', icon: 'id-badge', label: 'Names, spoken or visible', hint: 'Name tags, screens, papers', say: 'Names are easy to miss. Masking faces does not remove a name that someone says.' },
            ],
        },
        {
            id: 'scale', chapter: 0, icon: 'users', title: 'How large is the recording?',
            help: 'The law gives no number. It looks at how many people, how much data, how long and how many places.',
            options: [
                { id: 'few', icon: 'user', label: 'Small', hint: 'A few people, a few sessions' },
                { id: 'some', icon: 'user-group', label: 'In between', hint: 'Dozens of people, or recordings over several months' },
                { id: 'big', icon: 'users', label: 'Large', hint: 'Many people, many hours, or several sites or years' },
                { id: 'unsure', icon: 'circle-question', label: 'I don’t know yet' },
            ],
        },
        {
            id: 'people', chapter: 1, icon: 'children', multi: true, title: 'Who is in the recordings?',
            help: 'Think about everyone on camera, not only your participants.',
            options: [
                { id: 'adults', icon: 'user', label: 'Adults, none of the groups below' },
                { id: 'children', icon: 'children', label: 'Children', say: 'Children need extra protection. Usually a parent or guardian has to agree too, and the child should understand what happens.' },
                { id: 'students', icon: 'graduation-cap', label: 'Students', say: 'If their own teacher or supervisor is involved, saying no can be hard.' },
                { id: 'patients', icon: 'heart-pulse', label: 'Patients or clients in care' },
                { id: 'employees', icon: 'briefcase', label: 'Employees at their work' },
                { id: 'other', icon: 'hand-holding-heart', label: 'Others who may find it hard to say no', hint: 'Elderly people, asylum seekers, people with a mental illness' },
            ],
        },
        {
            id: 'topics', chapter: 1, icon: 'comments', multi: true, exclusive: 'none', title: 'Can the recordings show something sensitive?',
            help: 'For example what people say, or what their surroundings show.',
            options: [
                { id: 'health', icon: 'heart-pulse', label: 'Yes, about health or disability' },
                { id: 'special', icon: 'scale-balanced', label: 'Yes, another protected topic', hint: 'Ethnic origin, religion, politics, trade union, sexuality, criminal record' },
                { id: 'chance', icon: 'circle-question', label: 'Not planned, but it could come up', say: 'In open conversation this happens often. Decide now what you do when it does, for example cutting that part.' },
                { id: 'none', icon: 'circle-check', label: 'No' },
            ],
        },
        {
            id: 'monitor', chapter: 1, icon: 'eye', title: 'How do people get recorded?',
            options: [
                { id: 'announced', icon: 'calendar-check', label: 'In sessions they know about and agreed to' },
                { id: 'repeated', icon: 'repeat', label: 'Regularly, over a longer time', hint: 'The same class, ward or team, week after week', say: 'Regular recording counts as systematic monitoring in many cases. Tell people when the camera is on.' },
                { id: 'passers', icon: 'eye-slash', label: 'Some may not notice, or cannot avoid it', say: 'This is one of the things regulators look at most. Signs at the entrance and a camera-free area both help.' },
            ],
        },
        {
            id: 'refuse', chapter: 1, icon: 'hand', title: 'Can people say no?',
            options: [
                { id: 'free', icon: 'circle-check', label: 'Yes, without any disadvantage' },
                { id: 'partly', icon: 'scale-unbalanced', label: 'In principle, but there is some pressure', hint: 'The teacher, doctor or employer is the one asking', say: 'It helps if someone outside that relationship asks, and if there is a real alternative for people who say no.' },
                { id: 'no', icon: 'ban', label: 'No, recording is part of the course, care or job', say: 'Then consent is probably not a valid legal basis. Talk to your privacy officer early.' },
            ],
        },
        {
            id: 'purpose', chapter: 2, icon: 'magnifying-glass-chart', multi: true, title: 'What do you do with the recordings?',
            options: [
                { id: 'observe', icon: 'pen-to-square', label: 'Watch, transcribe and annotate' },
                { id: 'pose', icon: 'person-running', label: 'Track movement or gesture automatically' },
                { id: 'score', icon: 'chart-line', label: 'Score or predict things about individuals', hint: 'Performance, emotion, behaviour, health' },
                { id: 'recognise', icon: 'fingerprint', label: 'Recognise who someone is from face or voice', say: 'This is the point where video becomes biometric data, which the law protects more strictly. Ordinary video is not biometric data by itself.' },
                { id: 'decide', icon: 'gavel', label: 'Use the results for decisions about them', hint: 'Grades, treatment, work' },
                { id: 'teach', icon: 'person-chalkboard', label: 'Show them in teaching or talks' },
            ],
        },
        {
            id: 'link', chapter: 2, icon: 'link', title: 'Do you combine them with other data?',
            help: 'For example grades, medical records, surveys or social media.',
            options: [
                { id: 'no', icon: 'circle-xmark', label: 'No' },
                { id: 'expected', icon: 'circle-check', label: 'Yes, and people are told about it' },
                { id: 'unexpected', icon: 'triangle-exclamation', label: 'Yes, and people may not expect it' },
                { id: 'unsure', icon: 'circle-question', label: 'I don’t know yet' },
            ],
        },
        {
            id: 'share', chapter: 2, icon: 'share-nodes', title: 'Who gets to see the videos?',
            help: 'Pick the widest group, also after the project ends.',
            options: [
                { id: 'team', icon: 'user-lock', label: 'Only the project team' },
                { id: 'restricted', icon: 'users-gear', label: 'Other researchers, on request and with conditions' },
                { id: 'public', icon: 'globe', label: 'Anyone', hint: 'Open archive, website, public talk', say: 'Once a video is public you cannot take it back. Watch how the picture and the risks change when you choose the masking.' },
            ],
        },
        {
            id: 'basis', chapter: 2, icon: 'file-signature', title: 'What is your legal basis?',
            help: 'Your privacy officer can confirm this. Your best guess is fine for now.',
            options: [
                { id: 'consent', icon: 'file-signature', label: 'Consent of the people recorded', say: 'Agreeing to take part in a study (ethics) and consent as a legal basis (GDPR) are two separate things. A consent form does not always mean that consent is your legal basis.' },
                { id: 'publictask', icon: 'landmark', label: 'Public interest, as a public university' },
                { id: 'interest', icon: 'scale-balanced', label: 'Legitimate interest' },
                { id: 'unsure', icon: 'circle-question', label: 'I don’t know yet' },
            ],
        },
        {
            id: 'where', chapter: 3, icon: 'server', title: 'Where are the recordings processed?',
            options: [
                { id: 'own', icon: 'laptop', label: 'On our own computers', hint: 'For example Masking Lite, or MaskAnyone on a lab PC', say: 'The videos stay with you. Make sure the disk is encrypted: laptops get lost.' },
                { id: 'uni', icon: 'building-columns', label: 'On a server of our university' },
                { id: 'national', icon: 'server', label: 'On national research infrastructure', hint: 'For example SURF' },
                { id: 'cloudeu', icon: 'cloud', label: 'In a commercial cloud, inside the EU' },
                { id: 'cloudout', icon: 'earth-americas', label: 'In a service outside the EU', say: 'Sending personal data outside the EU needs extra legal safeguards. Online transcription and AI services often fall under this.' },
                { id: 'unsure', icon: 'circle-question', label: 'I don’t know yet' },
            ],
        },
        {
            id: 'mask', chapter: 3, icon: 'mask', title: 'How do you mask the people?',
            help: 'Try the options and watch the picture. Your choice should still leave you what you need to study.',
            options: [
                { id: 'none', icon: 'user', label: 'Not at all' },
                { id: 'face', icon: 'face-meh-blank', label: 'Hide the faces', say: 'Faces are covered, but people who know them may still recognise clothing, posture or the place.' },
                { id: 'blur', icon: 'person', label: 'Hide the whole body', hint: 'Blur or solid shape, the background stays' },
                { id: 'replace', icon: 'person-running', label: 'Keep only the movement', hint: 'Skeleton on an empty background', say: 'This hides the most. Even so, the way someone moves can sometimes identify them, so call this masked, not anonymous.' },
            ],
        },
        {
            id: 'sound', chapter: 3, icon: 'volume-high', title: 'What happens to the voices?', when: { identifiers: ['voice'] },
            options: [
                { id: 'remove', icon: 'volume-xmark', label: 'The sound is removed' },
                { id: 'disguise', icon: 'wave-square', label: 'The voices are disguised', say: 'The speaker is harder to recognise, but everything that is said stays audible, names included.' },
                { id: 'keep', icon: 'volume-high', label: 'The original sound stays' },
            ],
        },
        {
            id: 'check', chapter: 3, icon: 'magnifying-glass', title: 'Who checks the masked video?', whenNot: { mask: ['none'] },
            help: 'Automatic masking can miss a person in some frames.',
            options: [
                { id: 'all', icon: 'list-check', label: 'Someone watches every video before it is used' },
                { id: 'sample', icon: 'shuffle', label: 'We check a sample' },
                { id: 'nobody', icon: 'circle-xmark', label: 'Nobody, we trust the tool', say: 'Please plan a check. One missed frame can be enough to recognise someone.' },
            ],
        },
        {
            id: 'originals', chapter: 3, icon: 'film', title: 'What happens to the original videos?',
            options: [
                { id: 'delete', icon: 'trash-can', label: 'Deleted once masking is checked', say: 'Check first whether your university asks you to keep raw data for research integrity.' },
                { id: 'separate', icon: 'vault', label: 'Kept apart, with limited access and an end date' },
                { id: 'together', icon: 'folder-open', label: 'Kept with the rest of the data' },
                { id: 'unsure', icon: 'circle-question', label: 'Not decided yet' },
            ],
        },
        {
            id: 'measures', chapter: 3, icon: 'shield-halved', measures: true, title: 'What have you arranged?',
            help: 'Planned is fine. Everything you mark as “not yet” goes on your to-do list.',
            options: [
                { id: 'info', icon: 'circle-info', label: 'Clear information for the people recorded', todo: 'Write clear information for the people recorded: what you record, why, who sees it, for how long, and whom to contact.' },
                { id: 'withdraw', icon: 'person-walking-arrow-right', label: 'A way to withdraw or ask for deletion', todo: 'Set up how people can withdraw or ask for deletion, and say until when that is possible.' },
                { id: 'access', icon: 'key', label: 'Access only for named people', todo: 'Limit access to the recordings to named people, and review that list regularly.' },
                { id: 'encrypt', icon: 'lock', label: 'Encrypted storage and transfer', todo: 'Encrypt the storage, including laptops and memory cards, and every transfer.' },
                { id: 'retention', icon: 'clock', label: 'An end date for keeping the data', todo: 'Set an end date for the originals and for the masked videos, and name who deletes them. Do not count on the tool: MaskAnyone does not delete automatically yet.' },
                { id: 'agreement', icon: 'handshake', label: 'Agreements with outside parties', hint: 'Processor or data-sharing agreement', todo: 'Make a processor or data-sharing agreement with every outside party that handles the data.' },
                { id: 'terms', icon: 'file-contract', label: 'Conditions for anyone who reuses the videos', todo: 'Write conditions for reuse: no attempts to identify people, no other purposes, no sharing onwards.' },
                { id: 'incident', icon: 'bell', label: 'A plan for when something goes wrong', todo: 'Agree whom to call when data leaks or an unmasked video gets out. A serious data breach has to be reported to the supervisory authority within 72 hours.' },
                { id: 'views', icon: 'comments', label: 'Asked participants what they think of this', todo: 'Ask some participants, parents or a representative what they think of the plan. You can show them the text for the people you record, which is part of this DPIA.' },
            ],
        },
    ],

    measureStates: { no: 'Not yet', planned: 'Planned', done: 'In place' },

    criteria: {
        scoring: 'Scoring or predicting things about people',
        decisions: 'Automated decisions with serious effects',
        monitoring: 'Systematic monitoring',
        sensitive: 'Sensitive or very personal data',
        scale: 'Large scale',
        matching: 'Combining data in ways people do not expect',
        vulnerable: 'People who may find it hard to say no',
        newtech: 'New technology',
        blocking: 'People cannot use a right or a service',
    },
    criteriaWhy: {
        scoring: 'You score or predict things about individuals.',
        decisions: 'Results are used for decisions about the people recorded. This criterion is met if software makes or largely steers those decisions.',
        monitoring_repeated: 'You record the same people or place regularly.',
        monitoring_passers: 'Some people may not notice the recording or cannot avoid it.',
        sensitive_topics: 'The recordings can show health or another protected topic.',
        sensitive_patients: 'Recording someone as a patient shows something about their health.',
        sensitive_bio: 'Recognising people by face or voice makes the data biometric.',
        sensitive_maybe: 'A sensitive topic could come up.',
        scale_yes: 'Many people, hours, sites or years.',
        scale_maybe: 'There is no fixed number, so your privacy officer should judge this.',
        matching_yes: 'You combine data in a way people may not expect.',
        matching_maybe: 'You do not know yet whether you combine data.',
        vulnerable: 'Your recordings include: {list}.',
        newtech_yes: 'Automatic scoring or recognition of people.',
        newtech_maybe: 'Automatic masking and movement tracking use AI models. Whether that counts as new depends on your university’s experience with it.',
        blocking: 'People cannot refuse the recording without missing the course, care or job.',
    },

    lists: {
        art35b: { ref: 'GDPR, Art. 35(3)(b)', text: 'Large-scale processing of special categories of data' },
        art35c: { ref: 'GDPR, Art. 35(3)(c)', text: 'Systematic, large-scale monitoring of a public place' },
        art35a: { ref: 'GDPR, Art. 35(3)(a)', text: 'Extensive automated evaluation of people, used for decisions with serious effects' },
        nl7: { ref: 'Dutch list, no. 7', text: 'Large-scale processing of health data' },
        nl9: { ref: 'Dutch list, no. 9', text: 'Large-scale or systematic camera monitoring of public places' },
        nl11: { ref: 'Dutch list, no. 11', text: 'Large-scale, systematic monitoring of employees' },
        nl15: { ref: 'Dutch list, no. 15', text: 'Systematic and extensive automated assessment of people (profiling)' },
        nl16: { ref: 'Dutch list, no. 16', text: 'Large-scale automated recording or monitoring of behaviour' },
        nl17: { ref: 'Dutch list, no. 17', text: 'Large-scale or systematic use of biometric data to identify people' },
    },

    verdicts: {
        required: { title: 'You very likely have to do a DPIA', text: 'Your plan resembles processing for which the law or the Dutch regulator’s list requires a DPIA. Finish it before you start recording.' },
        should: { title: 'Plan on doing a DPIA', text: 'Your plan meets {n} of the 9 European criteria. With two or more, a DPIA is needed in most cases. Finish it before you start recording.' },
        ask: { title: 'Ask your privacy officer', text: 'Your plan meets {n} of the 9 European criteria, and {u} more could apply. One criterion can be enough for a DPIA, so this needs a decision by a person.' },
        unlikely: { title: 'A DPIA is probably not required', text: 'None of the 9 European criteria seems to apply. Keep the download as a record of why you decided this, and check again if your plan changes.' },
    },
    verdictNote: 'Masking makes the risks smaller, but it does not change whether you need a DPIA. The European guidelines judge that on the plan itself, regardless of the measures you take.',

    risks: {
        face: { name: 'Someone is recognised by face or body', threat: 'A viewer knows the person, or compares the video with photos online.', impact: 'Loss of privacy, embarrassment, or harm if the topic is sensitive.' },
        voice: { name: 'Someone is recognised by voice', threat: 'A viewer or software recognises the voice.', impact: 'Loss of privacy. What was said can be linked to the person.' },
        context: { name: 'Someone is recognised from the surroundings', threat: 'A place, clothing, or a name gives the person away.', impact: 'The person is recognised even though the face is hidden.' },
        miss: { name: 'The masking misses someone', threat: 'The tool loses a person in some frames, for example when people cross.', impact: 'An unmasked person ends up in a video that others believe is safe.' },
        access: { name: 'The original videos get into the wrong hands', threat: 'Lost laptop, shared password, misconfigured server, hacked account.', impact: 'Everyone in the recordings is exposed, with sound and image.' },
        retention: { name: 'The recordings are kept too long', threat: 'Nobody is responsible for deleting, or copies are forgotten.', impact: 'People stay exposed long after the research has ended.' },
        freedom: { name: 'People could not really choose', threat: 'Pressure, unclear information, or no way to withdraw.', impact: 'People lose control over their own image. The legal basis may not hold.' },
        misuse: { name: 'The videos are used for something else', threat: 'Reuse to identify or assess people, to train AI models, or to make fake video.', impact: 'People are affected in ways they never agreed to.' },
        provider: { name: 'An outside provider exposes or reuses the data', threat: 'The provider stores, views or passes on the recordings, possibly under other laws.', impact: 'The university and the people recorded lose control over the data.' },
    },
    levels: { low: 'Low', medium: 'Medium', high: 'High' },
    likelihood: ['', 'Unlikely', 'Possible', 'Likely', 'Very likely'],
    severity: ['', 'Minor', 'Noticeable', 'Serious', 'Very serious'],

    triggers: [
        'You record a new group of people or in a new place',
        'You share the videos with more people than planned',
        'You use a new tool, AI model or provider',
        'You start a new analysis, for example scoring or recognition',
        'Something went wrong, or someone complained',
        'A year has passed',
    ],

    todos: {
        dpo: 'Send this document to your privacy officer or data protection officer. For a DPIA, the university must ask the data protection officer for advice (GDPR Art. 35(2)).',
        basis: 'Settle the legal basis with your privacy officer before you recruit anyone.',
        freeconsent: 'Check whether consent is valid here. Consent has to be free, and some people in your plan may feel they cannot say no.',
        guardian: 'Arrange agreement from parents or guardians, and explain the recording to the children in words they understand.',
        art9: 'Processing sensitive data is forbidden unless an exception applies (GDPR Art. 9). Write down which one you use, for example explicit consent or scientific research.',
        transfer: 'Find a provider inside the EU, or arrange the legal safeguards for sending data abroad (GDPR Chapter V).',
        where: 'Decide where the recordings are processed. Ask your data steward which storage your university approves for sensitive video.',
        check: 'Plan for someone to watch every masked video in full before it is used or shared.',
        names: 'Listen for spoken names and cut or beep them, because speech stays audible in your videos.',
        originals: 'Decide what happens to the original videos, and keep them apart from the masked ones.',
    },

    // Plain summary for the people recorded.
    people: {
        title: 'What we do with your recording',
        lead: 'We make video or audio recordings for research. This page tells you what that means for you.',
        see: 'What we record',
        use: 'What we do with it',
        mask: 'How we protect you',
        maskText: {
            none: 'We do not hide your face or body in the video.',
            face: 'We cover your face in the video. People who know you well may still recognise you.',
            blur: 'We cover your whole body in the video. The place stays visible.',
            replace: 'We replace you with a moving stick figure on an empty background.',
        },
        soundText: { remove: 'We remove the sound.', disguise: 'We disguise your voice. What you say can still be heard.', keep: 'Your voice stays as it is.' },
        share: 'Who can see it',
        shareText: { team: 'Only the project team.', restricted: 'The project team, and other researchers who accept our conditions.', public: 'Anyone. Once it is online we cannot fully take it back.' },
        originals: 'The original video',
        originalsText: { delete: 'We delete it after we have checked the masked version.', separate: 'We keep it in a separate, protected place until a fixed date.', together: 'We keep it with our research data.', unsure: '[To decide: what happens to the original video]' },
        choice: 'Your choice',
        choiceText: { free: 'You can say no. That has no disadvantage for you.', partly: 'You can say no. Please tell us, or someone you trust, if you feel pressure to take part.', no: '[To explain: why the recording is part of the course, care or job, and what people can do if they object]' },
        withdraw: 'You can also change your mind later: [until when, and how].',
        contact: 'Questions?', contactText: 'Contact {contact}.', contactGap: '[name and contact details]',
        ask: 'We would like to know what you think',
        askItems: ['Is anything here unclear or surprising?', 'Is there something you would not want us to record or share?', 'What would make you feel safer?'],
        identifiers: { face: 'your face', voice: 'your voice', body: 'how you move and what you wear', place: 'the place you are in', names: 'names that are said or visible' },
        purposes: { observe: 'We watch the recordings and write down what happens.', pose: 'A computer measures how people move.', score: 'We use software to score or predict things about people.', recognise: 'Software recognises people by their face or voice.', decide: 'The results are used for decisions about people.', teach: 'We show parts of the recordings in lessons or talks.' },
    },

    // The Word document. Section names follow the EDPB template, version 1.0 (2026).
    doc: {
        title: 'Data Protection Impact Assessment',
        subtitle: 'Draft for video and audio research',
        intro: 'This draft was filled in from the answers given in the SYNAPSIS DPIA tool. It follows the main sections of the DPIA template of the European Data Protection Board (EDPB), version 1.0, published for consultation in 2026. Yellow text still has to be written or confirmed. The draft is a starting point for the privacy officer and is not legal advice.',
        fill: 'To fill in: {x}',
        yes: 'Yes', no: 'No', maybe: 'To judge', none: 'None',
        footer: 'Draft made with the SYNAPSIS DPIA tool, synapsismasking.org',
        page: 'Page',
        file: 'DPIA-draft',
    },

    sources: [
        'Regulation (EU) 2016/679 (GDPR), Articles 4(14), 6, 9, 33, 35 and 36, and recital 51. https://eur-lex.europa.eu/eli/reg/2016/679/oj',
        'Guidelines on Data Protection Impact Assessment (WP248 rev.01). https://ec.europa.eu/newsroom/article29/items/611236',
        'Dutch Data Protection Authority, list of processing for which a DPIA is mandatory, Staatscourant 2019, 64418. https://zoek.officielebekendmakingen.nl/stcrt-2019-64418.html',
        'EDPB, Template for Data Protection Impact Assessment, version 1.0, 2026 (consultation version). https://www.edpb.europa.eu/public-consultations/template-for-data-protection-impact-assessment_en',
    ],
};
