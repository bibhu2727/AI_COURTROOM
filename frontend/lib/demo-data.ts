import { TrialInput } from "./types";

export interface DemoScenario {
  id: string;
  title: string;
  category: string;
  tagline: string;
  region?: "Global" | "India";
  data: Partial<TrialInput>;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "unpaid-rent",
    title: "Roommate Not Paying Shared Utility & Rent",
    category: "Roommate conflict",
    tagline: "Unsettled electric bills and two months of delayed shared rent contribution.",
    data: {
      plaintiff_name: "Alex Rivera",
      defendant_name: "Marcus Vance",
      preferences: {
        case_category: "Roommate conflict",
        advocate_style: "Professional",
        judicial_style: "Detailed analysis",
        trial_depth: "Standard Trial",
        evidence_options: "Include written evidence",
        output_preferences: "Full trial transcript",
      },
      plaintiff_grievance:
        "Marcus has withheld his half of the electric and Wi-Fi bills for three consecutive months, totaling $480. When confronted, he claims he was traveling for two weeks each month and shouldn't have to pay full utility share. However, our lease agreement and verbal understanding when moving in clearly stated utilities would be split 50/50 regardless of personal travel schedules.",
      defendant_response:
        "I was genuinely away on job site rotations for over 40% of the summer and barely used air conditioning or internet. Alex sets the thermostat to 68 degrees constantly when home. I offered to pay 25% of the electric bill and full Wi-Fi, but Alex refused and demanded full payment with late fees that were never agreed upon.",
      evidence_text:
        "1. ConEd utility statements: June ($310), July ($340), August ($310).\n2. Text exchange on June 12: Marcus says 'Will Venmo you by Friday', no dispute raised at that time.\n3. Signed lease addendum showing both tenants named as co-lessees.",
      desired_resolution: "Payment of the $480 balance or a formalized agreement on seasonal utility splits.",
    },
  },
  {
    id: "unreturned-camera",
    title: "Borrowed Camera Returned With Damaged Lens",
    category: "Borrowed property",
    tagline: "Professional camera loaned for a wedding returned with a cracked optic.",
    data: {
      plaintiff_name: "Elena Rostova",
      defendant_name: "Devon Clark",
      preferences: {
        case_category: "Borrowed property",
        advocate_style: "Assertive",
        judicial_style: "Formal courtroom language",
        trial_depth: "Standard Trial",
      },
      plaintiff_grievance:
        "I loaned Devon my Sony 24-70mm GM lens (valued at $1,800) for a weekend event. When he returned it in its soft bag, there was a visible radial crack across the front glass element. Devon claimed it was 'already like that', but I used the lens two days prior for a client shoot with zero defects.",
      defendant_response:
        "I treated the lens with absolute care and never dropped or bumped it. When Elena handed me the bag, the zipper was caught and the lens was loosely placed without front cap protection. The hairline fissure only became visible under bright direct sun. I shouldn't be held liable for pre-existing micro-fractures.",
      evidence_text:
        "1. Camera RAW file metadata and test images from October 14 (pre-loan) showing crisp corner-to-corner focus.\n2. Repair invoice estimate from B&H Photo Video: $520 front-element replacement.",
      desired_resolution: "50% or 100% reimbursement of the repair estimate ($520).",
    },
  },
  {
    id: "group-project",
    title: "Unequal Contribution in University Capstone Project",
    category: "Group project disagreement",
    tagline: "Team members disagree over workload credits and final peer evaluations.",
    data: {
      plaintiff_name: "Chloe Zhang",
      defendant_name: "Tyler Scott",
      preferences: {
        case_category: "Group project disagreement",
        advocate_style: "Dramatic courtroom",
        judicial_style: "Detailed analysis",
        trial_depth: "Detailed Examination",
      },
      plaintiff_grievance:
        "Tyler failed to complete the database schema and API tests assigned to him for our final senior design deliverable. I had to stay up 36 hours before submission to write his modules from scratch. In the peer review, I deducted his contribution points, and Tyler is now accusing me of sabotage.",
      defendant_response:
        "Chloe refused to communicate through our shared Discord and reorganized the codebase without notifying me, overwriting the branch I was actively working on. When I asked for an extension to reconcile merge conflicts, she shut me out of the repository permissions.",
      evidence_text:
        "1. GitHub commit history: Chloe (78 commits, 4,200 lines), Tyler (2 commits, documentation edits only).\n2. Slack screenshot showing Tyler asking for repo access 12 hours prior to deadline.",
      desired_resolution: "Fair reflection in peer grading and acknowledgment of workload disparity.",
    },
  },
  {
    id: "freelance-scope",
    title: "Scope Creep & Withheld Final Payment for Web Design",
    category: "Workplace misunderstanding",
    tagline: "Freelancer and client disagree on revision boundaries and launch deliverable.",
    data: {
      plaintiff_name: "Siddharth Rao (Designer)",
      defendant_name: "Kendra Hill (Client)",
      preferences: {
        case_category: "Workplace misunderstanding",
        advocate_style: "Professional",
        judicial_style: "Detailed analysis",
        trial_depth: "Standard Trial",
      },
      plaintiff_grievance:
        "Kendra hired me to design a 5-page e-commerce website for $2,500. After delivering the initial wireframes and completing the two contractually allotted revision rounds, Kendra requested complete layout redesigns and an additional blog integration, withholding the final $1,000 milestone payment until these extra features are done.",
      defendant_response:
        "The deliverables did not match the modern design references we agreed upon in the initial kick-off call. The mobile navigation was buggy and incomplete. I don't consider the original scope finished if key responsive components don't work reliably.",
      evidence_text:
        "1. Signed statement of work detailing 5 pages and 2 revision rounds.\n2. Loom video recording demonstrating functional mobile navigation on iOS Safari.\n3. Email thread showing new requests introduced 3 weeks post-freeze.",
      desired_resolution: "Release of $1,000 final payment with optional hourly quote for future add-ons.",
    },
  },
  {
    id: "borrowed-car",
    title: "Unaccounted Toll Fees and Scratched Bumper on Borrowed Car",
    category: "Borrowed property",
    tagline: "Friend borrowed vehicle for a road trip, returning it dirty with unpaid tolls.",
    data: {
      plaintiff_name: "Jordan Lee",
      defendant_name: "Samira Patel",
      preferences: {
        case_category: "Borrowed property",
        advocate_style: "Concise",
        judicial_style: "Simple English",
        trial_depth: "Quick Review",
      },
      plaintiff_grievance:
        "I let Samira borrow my Honda Civic for a weekend camping trip. Two weeks later, I received $115 in E-ZPass violations and toll fees from New Jersey turnpike. Additionally, there is a curb scrape along the lower passenger wheel rim.",
      defendant_response:
        "I thought Jordan's E-ZPass transponder automatically billed tolls to his account, and I told him to send me the receipt as soon as it came. The rim scratch was likely already present from parallel parking in the city. I am happy to pay the tolls immediately, but not a $300 wheel restoration.",
      evidence_text:
        "1. E-ZPass toll violation notice matching weekend timestamps.\n2. Photo of wheel rim scuff.",
      desired_resolution: "Immediate reimbursement of $115 tolls and a modest $50 goodwill settlement for detailing.",
    },
  },
  {
    id: "neighbor-noise",
    title: "Late Night Drum Practice vs Work-From-Home Sleep Schedule",
    category: "Neighbor dispute",
    tagline: "Condo neighbors at odds over soundproofing and acceptable rehearsal hours.",
    data: {
      plaintiff_name: "David Miller",
      defendant_name: "Julian Brooks",
      preferences: {
        case_category: "Neighbor dispute",
        advocate_style: "Assertive",
        judicial_style: "Detailed analysis",
        trial_depth: "Standard Trial",
      },
      plaintiff_grievance:
        "Julian plays electronic drums with heavy kick pedal vibrations after 10:30 PM on weekdays directly above my bedroom. Despite multiple polite text messages and building management complaints, the rhythmic floor thumping continues, severely disrupting my sleep and healthcare work schedule.",
      defendant_response:
        "I play on a Roland mesh kit with headphones specifically to avoid noise. The building quiet hours officially begin at 11:00 PM. I invested in an isolation mat, but David pounds on his ceiling aggressively even during late afternoon hours at 5:00 PM.",
      evidence_text:
        "1. Decibel meter vibration log on floor joists.\n2. Building bylaws showing 10:00 PM quiet hours.\n3. Security incident log from building lobby.",
      desired_resolution: "Strict cutoff at 9:30 PM for percussion and addition of second damping platform.",
    },
  },
  {
    id: "vacation-airbnb",
    title: "Cancellation Loss on Shared Group Vacation Booking",
    category: "Shared expenses",
    tagline: "Friend drops out of booked group cabin last-minute, leaving remaining party with the bill.",
    data: {
      plaintiff_name: "Rachel Green",
      defendant_name: "Brett Simmons",
      preferences: {
        case_category: "Shared expenses",
        advocate_style: "Professional",
        judicial_style: "Detailed analysis",
        trial_depth: "Standard Trial",
      },
      plaintiff_grievance:
        "Six friends agreed to split an Airbnb cabin for ski trip ($3,600 total, $600 each). Five days before departure, Brett canceled due to a personal scheduling conflict and refused to pay his $600 portion because he 'did not stay there'. The remaining five of us had to absorb the extra cost.",
      defendant_response:
        "I never signed the booking and gave 5 days notice. The group could have easily invited an alternate mutual friend from our group chat. Rachel booked the non-refundable luxury cabin option without confirming everyone's flexible work cancellation policies.",
      evidence_text:
        "1. WhatsApp chat transcript poll where Brett voted '100% in, book it'.\n2. Airbnb non-refundable payment receipt timestamped 6 weeks prior.",
      desired_resolution: "Brett covers at least half ($300) of his committed share as cancellation compromise.",
    },
  },
];

export const INDIA_DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "india-pg-deposit",
    title: "Bengaluru Flatmate Security Deposit & BESCOM Bill Split",
    category: "Roommate conflict",
    tagline: "Flatmate vacates Koramangala 2BHK without clearing ₹12,500 electricity, maid & Wi-Fi dues.",
    region: "India",
    data: {
      plaintiff_name: "Aarav Sharma",
      defendant_name: "Rohan Verma",
      preferences: {
        case_category: "Roommate conflict",
        advocate_style: "Professional",
        judicial_style: "Detailed analysis",
        trial_depth: "Standard Trial",
        jurisdiction_mode: "India",
        language: "English",
        evidence_options: "Include written evidence",
        output_preferences: "Full trial transcript",
      },
      plaintiff_grievance:
        "Rohan moved out of our shared 2BHK flat in Koramangala with only 4 days notice instead of the agreed 30-day notice period. He is refusing to pay his ₹12,500 share of the BESCOM electricity bill, Airtel fiber Wi-Fi, cook/maid salary, and society maintenance, telling me to adjust it against our landlord's refundable security deposit which won't be released for 45 days.",
      defendant_response:
        "I had to relocate urgently to Hyderabad for a new job offer. I helped Aarav find two prospective flatmate replacements via Flat and Flatmates Bengaluru, which Aarav rejected because of minor preference issues. Also, Aarav's cousin stayed in the hall for 3 weeks using AC nonstop, inflating the BESCOM bill unfairly.",
      evidence_text:
        "1. BESCOM electricity bill (₹7,840) and Airtel Fiber invoice (₹1,415).\n2. GPay / UPI screenshot of last month's maid payment (₹6,000 split).\n3. WhatsApp flat group chat showing 30-day move-out notice rule agreed at move-in.",
      desired_resolution: "Immediate UPI settlement of ₹10,000 pending bills or written agreement deducting ₹12,500 from Rohan's security deposit share.",
    },
  },
  {
    id: "india-goa-trip",
    title: "Goa Group Trip UPI & Splitwise Settlement Dispute",
    category: "Shared expenses",
    tagline: "Friend backs out after villa & Scooty bookings, disputing ₹9,800 Splitwise balance.",
    region: "India",
    data: {
      plaintiff_name: "Ananya Iyer",
      defendant_name: "Siddharth Joshi",
      preferences: {
        case_category: "Shared expenses",
        advocate_style: "Assertive",
        judicial_style: "Detailed analysis",
        trial_depth: "Standard Trial",
        jurisdiction_mode: "India",
        language: "English",
      },
      plaintiff_grievance:
        "Five college friends booked a North Goa villa and rental Scootys for a 4-day long weekend. I paid ₹48,000 upfront via UPI after everyone confirmed on WhatsApp. Two days before departure, Siddharth canceled citing a family function and is now refusing to clear his ₹9,800 Splitwise share for the non-refundable villa and advance cab booking.",
      defendant_response:
        "My grandmother was hospitalized unexpectedly, which was a genuine family medical emergency, not a casual cancellation. I informed the group immediately and didn't use the Scooty, food, or cab at all. Charging me for non-stay expenses and full villa share without trying to sublet or negotiate with the host is unfair.",
      evidence_text:
        "1. Splitwise ledger breakdown showing ₹9,800 per head for villa + cab advance.\n2. PhonePe UPI payment confirmation to Goa Villa Host.\n3. WhatsApp poll screenshot where Siddharth replied 'Done hai, book karo'.",
      desired_resolution: "Siddharth pays his ₹6,500 fixed non-refundable villa share while waiving food/Scooty costs.",
    },
  },
  {
    id: "india-bullet-bike",
    title: "Borrowed Royal Enfield Returned With Dent & Broken Indicator",
    category: "Borrowed property",
    tagline: "Friend borrows bike for Lonavala ride and refuses ₹6,200 service center repair estimate.",
    region: "India",
    data: {
      plaintiff_name: "Priya Nair",
      defendant_name: "Kabir Mehta",
      preferences: {
        case_category: "Borrowed property",
        advocate_style: "Professional",
        judicial_style: "Formal courtroom language",
        trial_depth: "Standard Trial",
        jurisdiction_mode: "India",
        language: "English",
      },
      plaintiff_grievance:
        "Kabir borrowed my Royal Enfield Classic 350 for a Sunday morning Lonavala ride. When he returned it at night, the fuel tank had a deep dent, the right indicator was broken, and the clutch lever was bent. The authorized Royal Enfield service center quoted ₹6,200, but Kabir claims a stray scooter brushed it in parking and refuses to pay more than ₹1,500.",
      defendant_response:
        "I rode carefully at 50 kmph the entire trip. While parked outside a highway dhaba in Lonavala, another two-wheeler bumped the bike and sped away. It was third-party parking damage, not rash driving. Furthermore, Priya's bike insurance has zero-depreciation cover which she refuses to claim because she doesn't want to lose her No Claim Bonus (NCB).",
      evidence_text:
        "1. Authorized RE Service Center job card estimate: ₹6,200 (Tank denting/painting + indicator + lever).\n2. Photo taken by Priya before handing over keys showing scratch-free tank.\n3. WhatsApp message from Kabir: 'Yaar parking mein kisi ne thok diya, dekhte hain kya karna hai.'",
      desired_resolution: "Full ₹6,200 repair reimbursement or payment of insurance claim file charges + NCB difference.",
    },
  },
  {
    id: "india-hindi-rent",
    title: "हिन्दी केस: कमरे का किराया और बिजली बिल विवाद (राहुल बनाम अमित)",
    category: "Roommate conflict",
    tagline: "दिल्ली मुखर्जी नगर में रूममेट के बीच ₹4,500 बिजली बिल और सिक्योरिटी डिपॉज़िट का विवाद।",
    region: "India",
    data: {
      plaintiff_name: "राहुल शर्मा (वादी)",
      defendant_name: "अमित कुमार (प्रतिवादी)",
      preferences: {
        case_category: "Roommate conflict",
        advocate_style: "Professional",
        judicial_style: "Detailed analysis",
        trial_depth: "Standard Trial",
        jurisdiction_mode: "India",
        language: "Hindi",
      },
      plaintiff_grievance:
        "मैं और अमित दिल्ली के मुखर्जी नगर में एक साथ कमरा लेकर UPSC की तैयारी कर रहे थे। पिछले दो महीने से अमित ने अपने हिस्से का ₹4,500 बिजली और वाई-फाई बिल नहीं दिया है। जब मैंने UPI से पैसे भेजने को कहा, तो वह बिना 15 दिन का नोटिस दिए कमरा छोड़कर चला गया और अब सिक्योरिटी डिपॉज़िट पूरा वापस मांग रहा है।",
      defendant_response:
        "मई और जून में मैं अपने गांव घर गया हुआ था और पूरे 40 दिन कमरे में नहीं था। कूलर और एसी का इस्तेमाल सिर्फ राहुल ने किया। मैंने पहले ही कहा था कि मैं केवल वाई-फाई और फिक्स्ड मीटर चार्ज का आधा दूंगा, लेकिन राहुल पूरा बिजली बिल मुझ पर डाल रहा है और मकान मालिक से मेरा डिपॉज़िट रोक रखा है।",
      evidence_text:
        "1. मई और जून का बिजली बिल (कुल ₹7,200) और वाई-फाई बिल (₹1,800)।\n2. व्हाट्सएप चैट जिसमें शुरुआत में सभी खर्चे 50-50 बांटने की सहमति हुई थी।\n3. अमित की गांव जाने की ट्रेन टिकट (12 मई से 20 जून)।",
      desired_resolution: "तर्कसंगत बंटवारे के साथ बकाया ₹3,000 का तुरंत UPI भुगतान और शांतिपूर्ण समझौता।",
    },
  },
];

export const ALL_DEMO_SCENARIOS: DemoScenario[] = [...DEMO_SCENARIOS, ...INDIA_DEMO_SCENARIOS];

