export interface ImageCaptionEntry {
  title: string;
  caption: string;
  alt: string;
  needsReview: boolean;
  /** Percentage (0-30) cropped from the bottom edge to hide phone watermark bars. */
  cropBottom?: number;
}

/**
 * Captions & metadata keyed by public path for every image in
 * /public/assets/gallery/** and /public/assets/workshops/**.
 */
export const GALLERY_CAPTIONS: Record<string, ImageCaptionEntry> = {
  // ===== GALLERY: COMPANY =====
  '/assets/gallery/company/01.jpeg': {
    title: 'Opening Ceremony of CNC Machine @IEA Building',
    caption:
      'Opening ceremony beside a blue CNC machine marked "200 3A" with a floral garland.\nPrinted label reads: "Opening Ceremony of CNC Machine @IEA Building By Rajeevvo .B. Kage."',
    alt: 'Opening Ceremony of CNC Machine @IEA Building By Rajeevvo .B. Kage',
    needsReview: true,
  },
  '/assets/gallery/company/02.jpeg': {
    title: 'Conference Room Presentation & Group Meet',
    caption:
      'Six people gathered around a conference table with flowers and a projector.\nA wall sign reads "Good Observation Good Analysis" beside a whiteboard.',
    alt: 'Six people around a conference table with flowers, projector, and Good Observation Good Analysis sign',
    needsReview: true,
  },
  '/assets/gallery/company/03.jpeg': {
    title: 'Technical & Entrepreneurship Training Session',
    caption:
      'A speaker addressing attendees beside a "GLOBAL TECHNOLOGY for INNOVATIVE ENGINEERS" standee.\nThe wall banner reads "महाराष्ट्र शासन" and "जिल्हा उद्योग केंद्र, कोल्हापूर पुरस्कृत".',
    alt: 'Speaker addressing attendees next to Creative Computers standee and Maharashtra Government DIC Kolhapur banner',
    needsReview: true,
  },
  '/assets/gallery/company/04.jpeg': {
    title: 'Students & Faculty Outside Creative Computers Center',
    caption:
      'Group of uniformed students with faculty standing beneath the "CREATIVE Computers" signboard.\nSignboard reads "Master in Training & Placement" and "93 72 555 234".',
    alt: 'Uniformed students standing with faculty outside the Creative Computers training center signboard',
    needsReview: true,
  },
  '/assets/gallery/company/05.jpeg': {
    title: 'JYOTI DX 200 3A CNC Lathe Installation',
    caption:
      'Rajeevvo .B. Kage standing beside the "JYOTI" "DX 200 3A" CNC turning center inside the green-floored hall.\nMachine plaques read "ICHALKARANJI ENGINEERING ASSOCIATION" and "KEIHIN FIE PVT. LTD.".',
    alt: 'Rajeevvo .B. Kage standing beside the JYOTI DX 200 3A CNC lathe controller in the green-floored lab',
    needsReview: true,
  },

  // ===== GALLERY: PRACTICALS =====
  '/assets/gallery/practicals/01.jpeg': {
    title: 'CNC Practical Student Batch 2019',
    caption:
      'Students and instructors gathered around a blue CNC machine in the training bay.\nPrinted label reads: "CNC Practical Student Batch 2019."',
    alt: 'Students and instructors gathered around a blue CNC machine — CNC Practical Student Batch 2019',
    needsReview: true,
  },
  '/assets/gallery/practicals/02.jpeg': {
    title: 'Technical Vocational CNC Training @ IEA',
    caption:
      'Five people in discussion around a table beneath an "ICHALKARANJI ENGINEERING ASSOCIATION" sign.\nPrinted label reads: "Technical Vocational CNC Training @ IEA".',
    alt: 'Discussion around conference table beneath Ichalkaranji Engineering Association sign',
    needsReview: true,
  },
  '/assets/gallery/practicals/03.jpeg': {
    title: 'Valedictory Function of Vocational CNC Training 2019',
    caption:
      'Students holding certificates under an "ICHALKARANJI ENGINEERING ASSOCIATION" banner.\nPrinted label reads: "Valedictory Function of Vocational CNC Traning 2019."',
    alt: 'Students holding certificates with seated guests under Ichalkaranji Engineering Association banner',
    needsReview: true,
  },

  // ===== GALLERY: VISIT =====
  '/assets/gallery/visit/01.jpeg': {
    title: 'Industrial Visit to Netmech Engineering Pvt. Ltd., Yadrav',
    caption:
      'Students and faculty standing outdoors beside a "NETMECH" company signboard.\nPrinted label reads: "INDUSTRIAL VISIT TO NETMECH ENGINEERING PVT. LTD. , YADRAV."',
    alt: 'Group standing beside Netmech Engineering Pvt. Ltd. signboard in Yadrav',
    needsReview: true,
  },
  '/assets/gallery/visit/02.jpeg': {
    title: 'Felicitation Ceremony in Auditorium',
    caption:
      'Two attendees presenting a potted plant while colleagues applaud before a screen.\nPrinted label reads: "Felicitation of Rajeevvo .B. Kage By Biradar Sir".',
    alt: 'Felicitation of Rajeevvo .B. Kage by Biradar Sir in auditorium',
    needsReview: true,
  },
  '/assets/gallery/visit/03.jpeg': {
    title: 'Free CNC Training Program via Association',
    caption:
      'CNC control panel demo and uniformed student group outdoors.\nText reads: "असोसिएशन मार्फत मोफत सीएनसी ट्रेनिंग प्रोग्राम देताना श्री. राजू कागे सर व प्रशिक्षणार्थी विद्यार्थी".',
    alt: 'CNC panel demonstration and student group with Marathi caption on free CNC training program',
    needsReview: true,
  },

  // ===== WORKSHOPS: DKTE ICHALKARANJI 2025 =====
  '/assets/workshops/dkte-ichalkaranji-2025/cover.jpeg': {
    title: 'DKTE Society’s Textile & Engineering Institute Campus',
    caption:
      'Two visitors standing before the "D.K.T.E. SOCIETY\'S TEXTILE & ENGINEERING INSTITUTE" sign.\nCampus display boards stand in front of the main stone building.',
    alt: 'Two visitors standing in front of DKTE Society Textile and Engineering Institute entrance',
    needsReview: true,
    cropBottom: 11,
  },
  '/assets/workshops/dkte-ichalkaranji-2025/01.jpeg': {
    title: 'Hands-On Computer Lab Session at DKTE',
    caption:
      'An instructor addressing students seated at rows of desktop computers in a lab.\nStudents follow along on monitors with CAD screens open.',
    alt: 'Instructor addressing students seated at desktop computers in DKTE lab',
    needsReview: true,
    cropBottom: 11,
  },
  '/assets/workshops/dkte-ichalkaranji-2025/02.jpeg': {
    title: 'Group Photo in CAD Laboratory at DKTE',
    caption:
      'Students and instructors standing together in front of a screen showing a 3D CAD model.\nRows of computer workstations line the laboratory behind them.',
    alt: 'Group of students and instructors in front of large display showing 3D CAD model',
    needsReview: true,
    cropBottom: 11,
  },
  '/assets/workshops/dkte-ichalkaranji-2025/03.jpeg': {
    title: '3D CAD Assembly Demonstration at DKTE',
    caption:
      'An instructor presenting a 3D CAD assembly on a large projector screen.\nStudents sit at blue computer desks watching the demonstration.',
    alt: 'Instructor demonstrating a 3D CAD assembly on projector screen to seated students',
    needsReview: true,
    cropBottom: 11,
  },

  // ===== WORKSHOPS: J. J. MAGDUM JAYSINGPUR 2019 =====
  '/assets/workshops/jjmagdum-jaysingpur-2019/cover.jpeg': {
    title: 'Workshop on CNC / VMC at J. J. Magdum College, Jaysingpur',
    caption:
      'Students and an instructor lined up outdoors in front of the college building.\nPrinted label reads: "Workshop on CNC / VMC , J. J. Magdum College of Engineering @ Jaysingpur".',
    alt: 'Group standing outdoors at J. J. Magdum College of Engineering Jaysingpur for CNC VMC workshop',
    needsReview: true,
  },

  // ===== WORKSHOPS: SIT ICHALKARANJI 2019 =====
  '/assets/workshops/sit-ichalkaranji-2019/cover.jpeg': {
    title: '3D Max Workshop Presentation at SIT Polytechnic',
    caption:
      'Speaker with headset mic beside a slide reading "SHARAD INSTITUTE OF TECHNOLOGY, POLYTECHNIC".\nThe slide also reads "CREATIVE COMPUTERS ICHALKARANJI Offers you 3D MAX WORKSHOP".',
    alt: 'Speaker in front of projected slide for 3D Max Workshop at Sharad Institute of Technology Polytechnic',
    needsReview: true,
  },
  '/assets/workshops/sit-ichalkaranji-2019/01.jpeg': {
    title: 'Welcome Felicitation at SIT Polytechnic Workshop',
    caption:
      'Two presenters exchanging a flower bouquet in front of the projected workshop slide.\nThe screen behind them displays the SIT logo and "CREATIVE COMPUTERS".',
    alt: 'Two presenters exchanging a flower bouquet in front of SIT and Creative Computers slide',
    needsReview: true,
  },
  '/assets/workshops/sit-ichalkaranji-2019/02.jpeg': {
    title: 'Guided Computer Lab Session at SIT Polytechnic',
    caption:
      'Instructors standing beside rows of students working at desktop computers.\nWall posters read "Sharad Institute of Technology, Polytechnic".',
    alt: 'Instructors guiding students at desktop computers inside SIT Polytechnic lab',
    needsReview: true,
  },
  '/assets/workshops/sit-ichalkaranji-2019/03.jpeg': {
    title: 'Students Practicing 3D Modeling in SIT Lab',
    caption:
      'Four instructors standing beside rows of students seated at computer workstations.\nStudents practice 3D modeling across the computer laboratory.',
    alt: 'Four instructors standing next to rows of students working on computers at SIT lab',
    needsReview: true,
  },

  // ===== WORKSHOPS: WALCHAND SANGLI 2020 =====
  '/assets/workshops/walchand-sangli-2020/cover.jpeg': {
    title: 'VISION 2020 SolidWorks Workshop Poster — WCE Sangli',
    caption:
      'Poster reading "WALCHAND COLLEGE OF ENGINEERING, SANGLI" and "VISION 2020".\nIt reads "IN ASSOCIATION WITH CREATIVE COMPUTER" and "WORKSHOP ON \\"SOLIDWORKS\\"".',
    alt: 'VISION 2020 poster for SolidWorks Workshop at Walchand College of Engineering Sangli',
    needsReview: true,
  },
  '/assets/workshops/walchand-sangli-2020/01.jpeg': {
    title: 'Mechanical Part Demonstration at WCE Sangli',
    caption:
      'A presenter holding a mechanical ring model before seated students and a standee.\nPrinted label reads: "Workshop on Walchand College of Engineerig, Sangli."',
    alt: 'Presenter holding a circular mechanical model before students at Walchand College of Engineering Sangli',
    needsReview: true,
  },
  '/assets/workshops/walchand-sangli-2020/02.jpeg': {
    title: 'Interactive Session in WCE Sangli Lab',
    caption:
      'A participant speaking at the front of the lab beside instructors and a standee.\nAttendees sit facing the front in a computer-equipped classroom.',
    alt: 'Participant speaking at the front of computer classroom at Walchand College of Engineering Sangli',
    needsReview: true,
  },
  '/assets/workshops/walchand-sangli-2020/03.jpeg': {
    title: 'SolidWorks Practice Session at WCE Sangli',
    caption:
      'Students seated at desktop computers practicing 3D part modeling on screen.\nPrinted label reads: "Workshop on Walchand College of Engineerig, Sangli."',
    alt: 'Students practicing 3D CAD part modeling on computers at Walchand College of Engineering Sangli',
    needsReview: true,
  },

  // ===== WORKSHOPS: NEW DRAFT ENTRIES =====
  '/assets/workshops/sanjayghodawat-atigrah-2023/cover.jpeg': {
    title: 'Sanjay Ghodawat University Campus Visit',
    caption:
      'Faculty coordinator standing with Rajeevvo .B. Kage on the drive outside "Sanjay Ghodawat University".\nCampus facade with "A Block" and university rooftop lettering appears behind them.',
    alt: 'Rajeevvo .B. Kage standing on the campus entrance plaza at Sanjay Ghodawat University',
    needsReview: true,
  },
  '/assets/workshops/sanjayghodawat-atigrah-2023/01.jpeg': {
    title: 'Group Photo Beside CNC Machine at SGU Lab',
    caption:
      'Students and faculty lined up inside the CNC laboratory beside a blue-and-white CNC unit.\nWorkshop session held at Sanjay Ghodawat University in 2023.',
    alt: 'Workshop participants and Rajeevvo .B. Kage lined up beside the CNC turning center at Sanjay Ghodawat University',
    needsReview: true,
  },
  '/assets/workshops/sanjayghodawat-atigrah-2023/02.jpeg': {
    title: 'Faculty & Rajeevvo .B. Kage at JYOTI DX 135 CNC Machine',
    caption:
      'Faculty member and Rajeevvo .B. Kage standing beside the "JYOTI" "135" CNC turning center.\nMachine chuck area, keypad controller, and safety labels are shown in the lab.',
    alt: 'Rajeevvo .B. Kage with faculty member beside the JYOTI CNC lathe at Sanjay Ghodawat University',
    needsReview: true,
  },
  '/assets/workshops/sanjayghodawat-atigrah-2023/03.jpeg': {
    title: 'Students & Rajeevvo .B. Kage Around JYOTI CNC Lathe',
    caption:
      'Rajeevvo .B. Kage standing with engineering students around the "JYOTI" CNC turning center.\nPractical machine demonstration in the university laboratory.',
    alt: 'Students standing with Rajeevvo .B. Kage beside the JYOTI CNC machine in the university workshop hall',
    needsReview: true,
  },
  '/assets/workshops/own-cnc-2023/1.jpeg': {
    title: 'CNC Training Batch Beside DX 200 3A Machine',
    caption:
      'Trainees and faculty lined up in the green-floored lab beside the "DX 200 3A" CNC machine.\nGroup orientation session during the 2023 CNC training workshop.',
    alt: 'Trainees lined up on green floor beside the DX 200 3A CNC lathe during 2023 workshop',
    needsReview: true,
  },
  '/assets/workshops/own-cnc-2023/2.jpeg': {
    title: 'Classroom Lecture in the CNC Training Hall',
    caption:
      'Rajeevvo .B. Kage lecturing while uniformed students write notes inside the green-floored hall.\nClassroom briefing prior to practical CNC machine sessions.',
    alt: 'Rajeevvo .B. Kage lecturing seated students taking notes in the green-floored CNC training hall',
    needsReview: true,
  },
  '/assets/workshops/own-cnc-2023/3.jpeg': {
    title: 'Hands-On CNC Controller Demonstration',
    caption:
      'Rajeevvo .B. Kage demonstrating controls to trainees beside the "DX 200 3A" CNC turning machine.\nMachine plaque reads "ICHALKARANJI ENGINEERING ASSOCIATION" / "KEIHIN FIE PVT. LTD.".',
    alt: 'Rajeevvo .B. Kage demonstrating CNC control panel operation to trainees beside the DX 200 3A lathe',
    needsReview: true,
  },
  '/assets/workshops/own-cnc-2023/4.jpeg': {
    title: 'Students Attending CNC Theory Briefing',
    caption:
      'Batch of engineering trainees seated on cream chairs inside the green-floored training room.\nFocused classroom briefing prior to live machine operation.',
    alt: 'Engineering trainees seated in classroom rows during CNC training briefing',
    needsReview: true,
  },
  '/assets/workshops/ichalkaranhi-eng-ssociation/cover.jpeg': {
    title: 'Group Outside Ichalkaranji Engineering Association',
    caption:
      'Students and trainers outside "ICHALKARANJI ENGINEERING ASSOCIATION" ("IEA") building.\nSignage reads "SHANKARRAO DAJI KULKARNI UDYOG BHAVAN / ICHALKARANJI".',
    alt: 'Students and trainers standing outside Ichalkaranji Engineering Association Shankarrao Daji Kulkarni Udyog Bhavan',
    needsReview: true,
  },
  '/assets/workshops/ichalkaranhi-eng-ssociation/01.jpeg': {
    title: 'Participants at IEA Udyog Bhavan Entrance',
    caption:
      'Group standing at the gate of "ICHALKARANJI ENGINEERING ASSOCIATION" Udyog Bhavan.\nExterior group photograph captured outside the blue-and-white IEA building.',
    alt: 'Training batch gathered outside the gate of Ichalkaranji Engineering Association building',
    needsReview: true,
  },
  '/assets/workshops/Entrepreneurship Development and Guidence Program -2015-16/1.jpeg': {
    title: 'Entrepreneurship Development & Guidance Programme (2015–16)',
    caption:
      'Trainees attending the Entrepreneurship Development and Guidance Training Programme (2015–16).\nUnder the Special Component Scheme, organised by District Industries Centre, Kolhapur.',
    alt: 'Trainees seated at the Entrepreneurship Development and Guidance Training Programme 2015-16 organised by District Industries Centre Kolhapur',
    needsReview: false,
  },
  '/assets/workshops/Entrepreneurship Development and Guidence Program -2015-16/2.jpeg': {
    title: 'Guidance Session — Special Component Scheme (2015–16)',
    caption:
      'Addressing participants beside the Creative Computers standee under the DIC Kolhapur banner.\nEntrepreneurship Development and Guidance Training Programme (2015–16).',
    alt: 'Speaker addressing participants beside the Creative Computers standee under the District Industries Centre Kolhapur 2015-16 banner',
    needsReview: false,
  },

  // ===== GALLERY: AWARDS & CERTIFICATIONS =====
  '/assets/gallery/certifications/1..jpeg': {
    title: 'Diploma in Export Management — IIITBM Bangalore',
    caption:
      'Diploma in Export Management awarded to "Rajeevvo .B. Kage" ("First" class).\n"Indian Institute of International Trade and Business Management", 2004.',
    alt: 'Diploma in Export Management certificate awarded to Rajeevvo .B. Kage by Indian Institute of International Trade and Business Management',
    needsReview: true,
  },
  '/assets/gallery/certifications/2.jpeg': {
    title: 'Founder Member Certificate — Giants International',
    caption:
      '"Giants International" admits "Rajeevvo .B. Kage" — "Giants Group of Kabnoor".\nFounder member certificate dated "21 day of July, 2002" (Nana Chudasama).',
    alt: 'Giants International founder member certificate admitting Rajeevvo .B. Kage to Giants Group of Kabnoor dated 21 July 2002',
    needsReview: true,
  },
  '/assets/gallery/certifications/3.jpeg': {
    title: 'Membership Certificate — Ichalkaranji Engineering Association',
    caption:
      '"MEMBERSHIP CERTIFICATE" to "M/S. Creative Computers" ("23.11.2007").\nIssued by "Ichalkaranji Engineering Association, Ichalkaranji".',
    alt: 'Ichalkaranji Engineering Association Membership Certificate issued to M/S Creative Computers dated 23.11.2007',
    needsReview: true,
  },
  '/assets/gallery/certifications/4.jpeg': {
    title: "German Language Course Certificate — D.K.T.E. Society's TEI",
    caption:
      '"GERMAN LANGUAGE COURSE" certificate to "Rajeevvo .B. Kage" (TEQIP).\nD.K.T.E. Ichalkaranji, "23rd Jan 2006" to "31st Mar. 2006" ("1st April 2006.").',
    alt: "German Language Course certificate awarded to Rajeevvo .B. Kage at D.K.T.E. Society's Textile and Engineering Institute, Ichalkaranji",
    needsReview: true,
  },
  '/assets/gallery/certifications/5.jpeg': {
    title: 'Certificate of Participation — Static Career Fair 2015',
    caption:
      '"CERTIFICATE OF PARTICIPATION" — "Creative Computers" ("02/01/2015").\n"STATIC CAREER FAIR - 2015", MSBTE & DKTE\'s YCP, Ichalkaranji.',
    alt: "Certificate of Participation issued to Creative Computers for Static Career Fair 2015 at DKTE's Yashwantrao Chavan Polytechnic",
    needsReview: true,
  },
  '/assets/gallery/certifications/6.jpeg': {
    title: 'Institutional Appreciation Trophies & Mementos',
    caption:
      '"CAREER FAIR - 2015" (DKTE YCP) & C. B. Kore Polytechnic (2005) trophies.\nIncludes "Annasaheb Dange College of Engineering & Technology ★ Ashta ★".',
    alt: 'Three institutional trophies from DKTE Yashwantrao Chavan Polytechnic, C. B. Kore Polytechnic Chikodi, and ADCET Ashta',
    needsReview: true,
  },
};

const warnedMissingPaths = new Set<string>();

export function getImageCaption(
  publicPath: string,
  fallbackTitle = 'Training Lab Photo',
  fallbackCaption = 'Students and instructors during a hands-on technical session.\nCaptured at a Creative Computers training activity.'
): ImageCaptionEntry {
  const entry =
    GALLERY_CAPTIONS[publicPath] ??
    GALLERY_CAPTIONS[publicPath.replace(/\/Certifications\//, '/certifications/')];
  if (entry) return entry;

  if (import.meta.env.DEV && !warnedMissingPaths.has(publicPath)) {
    warnedMissingPaths.add(publicPath);
    console.warn(`[galleryCaptions] Missing caption entry for image: ${publicPath}`);
  }

  return {
    title: fallbackTitle,
    caption: fallbackCaption,
    alt: fallbackTitle,
    needsReview: true,
  };
}
