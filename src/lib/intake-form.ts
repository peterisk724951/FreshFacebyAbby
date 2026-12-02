// Client intake forms: the questions, in the same order and wording as the
// printed form ("Fresh Face by Abby – New Client Intake"). The public pages
// render these definitions; the admin detail page uses them to label answers.

export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "date"
  | "textarea"
  | "checkboxes" // pick any
  | "yesno" // Yes / No
  | "radio"; // pick one

export interface Field {
  id: string;
  type: FieldType;
  /** Label shown to the client. Empty string = unlabeled line (as on the printed form). */
  label: string;
  /** Italic note after the label, e.g. "(topical or oral)". */
  hint?: string;
  options?: string[];
  required?: boolean;
  placeholder?: string;
  /** Layout: full width (default) or half. */
  half?: boolean;
}

export interface Group {
  title: string;
  /** Italic note after the title, e.g. "(answer what applies to you)". */
  titleNote?: string;
  /** Question line shown above the fields. */
  intro?: string;
  fields: Field[];
}

export interface Step {
  id: string;
  title: string;
  groups: Group[];
}

export type Answers = Record<string, string | string[]>;

export type IntakeKind = "new" | "update";

const yn = (id: string, label: string): Field => ({ id, type: "yesno", label });
const txt = (id: string, label: string, extra: Partial<Field> = {}): Field => ({
  id,
  type: "text",
  label,
  ...extra,
});
const area = (id: string, label: string, extra: Partial<Field> = {}): Field => ({
  id,
  type: "textarea",
  label,
  ...extra,
});
const checks = (id: string, label: string, options: string[], extra: Partial<Field> = {}): Field => ({
  id,
  type: "checkboxes",
  label,
  options,
  ...extra,
});

// ---------------------------------------------------------------------------
// New client intake (printed pages 1-4). The Agreements step is rendered by the
// form component, not from this list, because it has fixed legal text.
// ---------------------------------------------------------------------------

export const NEW_CLIENT_STEPS: Step[] = [
  {
    id: "about",
    title: "About you",
    groups: [
      {
        title: "About you",
        fields: [
          txt("name", "Name", { required: true, placeholder: "First and last name" }),
          { id: "dob", type: "date", label: "Date of birth", half: true },
          { id: "phone", type: "tel", label: "Phone", half: true },
          { id: "email", type: "email", label: "Email", required: true },
          txt("address", "Address"),
          txt("city", "City", { half: true }),
          txt("zip", "Zip", { half: true }),
          txt("emergency_contact", "Emergency contact"),
          { id: "emergency_phone", type: "tel", label: "Phone", half: true },
          txt("emergency_relationship", "Relationship", { half: true }),
          txt("occupation", "Occupation"),
          txt("physician", "Physician (optional)", { half: true }),
          { id: "physician_phone", type: "tel", label: "Physician phone", half: true },
          checks("heard_about", "How did you hear about me?", [
            "Instagram",
            "Google",
            "TikTok",
            "Walked by the suite",
            "Other",
          ]),
          txt("referred_by", "Referred by a friend or client? Their name"),
        ],
      },
    ],
  },
  {
    id: "reasons",
    title: "What brings you in",
    groups: [
      {
        title: "What brings you in",
        fields: [
          checks("reasons", "", [
            "A custom facial, just for me",
            "Acne treatment and management",
            "Fine lines, firmness, age management",
            "Dark spots, melasma, uneven tone",
            "Skincare advice and home care products",
            "Relaxation, I just want to be taken care of",
          ]),
          area("skin_change_wish", "What would you love to change about your skin?"),
        ],
      },
    ],
  },
  {
    id: "medical",
    title: "Medical history",
    groups: [
      {
        title: "Medical history",
        intro: "Please mark anything you currently have, or have had in the past.",
        fields: [
          checks("conditions", "", [
            "Acne",
            "Autoimmune disorder",
            "Cancer",
            "Cold sores / herpes simplex",
            "COPD or asthma",
            "Dermatitis",
            "Diabetes",
            "Eczema",
            "Epilepsy",
            "Glaucoma",
            "Heart condition / pacemaker",
            "High blood pressure",
            "Low blood pressure",
            "Hepatitis B or C",
            "Hemophilia",
            "HIV / AIDS",
            "Keloids or hypertrophic scars",
            "Migraines",
            "Psoriasis",
            "Rosacea",
            "Skin infections",
            "Seborrheic dermatitis",
            "Thyroid condition",
            "Hives (urticaria)",
            "Warts",
            "Contact lenses",
            "None of these",
            "Other",
          ]),
          area("current_treatment", "If you are currently being treated for any condition, please describe"),
          area("recent_surgery", "Any surgery or cosmetic procedure in the last 9 months? If yes, what and where"),
        ],
      },
    ],
  },
  {
    id: "skin",
    title: "Your skin",
    groups: [
      {
        title: "Main concerns",
        fields: [
          checks("concerns", "", [
            "Acne, breakouts",
            "Blackheads",
            "Whiteheads",
            "Enlarged pores",
            "Dry skin",
            "Oily skin",
            "Dull skin",
            "Dehydrated skin",
            "Fine lines and wrinkles",
            "Premature aging",
            "Loss of firmness",
            "Dark circles",
            "Under-eye puffiness",
            "Hyperpigmentation (dark spots)",
            "Melasma",
            "Sun damage / age spots",
            "Uneven skin tone",
            "Uneven texture",
            "Skin redness",
            "Rosacea",
            "Scars",
            "Eczema / psoriasis",
            "Keratosis pilaris",
            "Ingrown hairs / razor burn",
          ]),
        ],
      },
      {
        title: "Skin type",
        intro: "How would you describe your skin?",
        fields: [
          checks("skin_type", "", [
            "Normal",
            "Dry",
            "Oily",
            "Combination",
            "Sensitive",
            "Acne-prone",
            "Dehydrated",
            "Aging",
            "Sun-damaged",
            "Not sure, help me!",
          ]),
        ],
      },
      {
        title: "Your current routine",
        intro: "Mark everything you use regularly.",
        fields: [
          checks("routine", "", [
            "Cleanser",
            "Makeup remover",
            "Toner",
            "Serum",
            "Moisturizer",
            "Eye cream",
            "Sunscreen",
            "Exfoliant / scrub",
            "Face mask",
            "Spot treatment",
            "Facial oil",
            "Retinol / retinoid",
          ]),
          area("brands", "Brands or products you use (as many as you remember)"),
          yn("sunscreen_daily", "Do you wear sunscreen daily?"),
          txt("sunscreen_which", "Which one / SPF", { half: true }),
          txt("changed_brands", "Changed brands this year? Why", { half: true }),
        ],
      },
      {
        title: "Skincare history",
        fields: [
          yn("treated_before", "Have you ever been treated for a skin condition? If yes, what was it and how did you treat it?"),
          area("treated_before_detail", "", { placeholder: "What was it, and how did you treat it?" }),
          checks("treated_by", "Treated by", ["Dermatologist", "Esthetician", "On my own"]),
          yn("happy_result", "Happy with the result?"),
          yn("currently_treating", "Are you currently treating, or being treated for, any skin condition?"),
          area("currently_treating_detail", "", { placeholder: "Please describe" }),
        ],
      },
      {
        title: "Recent treatments",
        intro: "Have you had any of these in the last 2 weeks?",
        fields: [
          checks("recent_treatments", "", [
            "Chemical peel",
            "Microdermabrasion",
            "Microneedling",
            "Laser or IPL",
            "Botox or fillers",
            "Facial waxing or threading",
            "Lash or brow tint",
            "Tanning bed or sunburn",
          ]),
          txt("recent_when", "When, and where on your face?"),
        ],
      },
    ],
  },
  {
    id: "health",
    title: "Health and lifestyle",
    groups: [
      {
        title: "Allergies and sensitivities",
        intro: "Have you ever had an allergic reaction to any of the following?",
        fields: [
          checks("allergies", "", [
            "Cosmetics",
            "Skin products",
            "Fragrance",
            "Essential oils",
            "Sunscreen",
            "Alpha hydroxy acids",
            "Latex",
            "Iodine",
            "Aspirin",
            "Medication",
            "Nuts",
            "Shellfish",
            "Food (other)",
            "Pollen",
            "Animals",
          ]),
          area("allergies_detail", "Please describe, and list any product that ever caused an unexpected reaction"),
        ],
      },
      {
        title: "Medications",
        fields: [
          area("medications", "All prescription, over-the-counter medications, vitamins and supplements you take"),
          checks(
            "skin_meds",
            "Have you ever used any of these for your skin?",
            [
              "Accutane (isotretinoin)",
              "Retin-A / tretinoin",
              "Retinol",
              "Benzoyl peroxide",
              "Clindamycin",
              "Glycolic, lactic or salicylic acid",
              "Cortisone / steroid cream",
              "Metrogel",
              "Sulfur",
              "Spironolactone",
              "Antibiotics for acne",
              "Other",
            ],
            { hint: "(topical or oral)" }
          ),
          txt("skin_meds_treating", "What were you treating?", { half: true }),
          txt("skin_meds_last", "When did you last use it?", { half: true }),
        ],
      },
      {
        title: "Lifestyle",
        fields: [
          yn("sun_tanning", "Do you spend a lot of time in the sun, or use a tanning bed?"),
          yn("smoke", "Do you smoke or vape?"),
          yn("caffeine", "More than 4 caffeinated drinks a day?"),
          yn("cold_sores", "Do you get cold sores?"),
          yn("chemicals", "Do you work around chemicals, heat or cold?"),
          txt("water", "Water per day", { half: true }),
          txt("sleep", "Hours of sleep", { half: true }),
          txt("alcohol", "Alcohol per week", { half: true }),
          txt("exercise", "Exercise per week", { half: true }),
          { id: "stress", type: "radio", label: "Stress level", options: ["Low", "Medium", "High"] },
          txt("sun_minutes", "Minutes a day in direct sun"),
        ],
      },
      {
        title: "Hormonal health",
        titleNote: "(answer what applies to you)",
        fields: [
          yn("pregnant", "Are you pregnant, trying, or nursing?"),
          yn("birth_control", "Are you on birth control?"),
          yn("hormone_therapy", "Any hormone therapy?"),
          yn("menopause", "Going through menopause?"),
          yn("hormone_imbalance", "Any known hormone imbalance (PCOS, thyroid, etc.)?"),
          yn("cycle_breakouts", "Do breakouts follow your cycle?"),
          area("anything_else", "Anything else I should know about your health or your skin?"),
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Returning client quick update (printed page 5). The signature step is rendered
// by the form component.
// ---------------------------------------------------------------------------

export const UPDATE_STEPS: Step[] = [
  {
    id: "details",
    title: "Your details",
    groups: [
      {
        title: "Your details",
        fields: [
          txt("name", "Name", { required: true, placeholder: "First and last name" }),
          { id: "email", type: "email", label: "Email", hint: "(so I can find your file)" },
        ],
      },
    ],
  },
  {
    id: "changes",
    title: "Changes since last visit",
    groups: [
      {
        title: "Changes since last visit",
        intro: "Leave blank if nothing has changed.",
        fields: [
          txt("change_contact", "Address, phone or email"),
          txt("change_health", "Health or medical conditions"),
          txt("change_meds", "Medications, vitamins or supplements"),
          txt("change_skincare", "Skincare products or routine"),
          txt("change_hormones", "Hormones (pregnancy, birth control, hormone therapy)"),
          txt("change_allergies", "New allergies or reactions"),
        ],
      },
    ],
  },
  {
    id: "recent",
    title: "Recently",
    groups: [
      {
        title: "In the last 5 days, have you",
        fields: [
          yn("waxing", "Had waxing, threading or hair removal on your face?"),
          txt("waxing_when", "When"),
          yn("sun", "Had a lot of sun, a sunburn, or used a tanning bed?"),
          txt("sun_when", "When"),
          yn("sick", "Been sick?"),
          txt("sick_when", "When"),
          yn("procedure", "Had any procedure (Botox, fillers, laser, peel, surgery)?"),
          txt("procedure_when", "When"),
        ],
      },
      {
        title: "In the last 24 hours, have you",
        fields: [
          yn("retinol", "Used retinol, Retin-A or an acid?"),
          yn("exercise_heavy", "Exercised heavily?"),
          yn("stress_sleep", "Had unusual stress or very little sleep?"),
          yn("new_product", "Started any new product?"),
        ],
      },
    ],
  },
  {
    id: "coming",
    title: "Coming up",
    groups: [
      {
        title: "Coming up",
        fields: [
          txt("plans_today", "Plans for the rest of today"),
          txt("next7", "Anything in the next 7 days? (event, travel, lots of sun)"),
          area("focus", "What would you like to focus on today?"),
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Fixed text for the Agreements / Signature steps (verbatim from the printed form)
// ---------------------------------------------------------------------------

export const LEGAL = {
  consent:
    "I confirm that I have completed this questionnaire truthfully and that it supersedes any previous verbal or written disclosures. I understand that withholding information, or providing inaccurate information, may result in contraindications or irritation to my skin from the treatments I receive. I understand that results vary with age, skin condition, lifestyle and home care, that no specific outcome is guaranteed, and that additional treatments may be recommended at an additional cost. I have been given the opportunity to ask questions about my treatment and the home care recommended to me, and I agree to follow the aftercare instructions I am given. For future visits, I agree to let my esthetician know of any changes to my health, medications or skincare. The treatments I receive are voluntary, and I release Fresh Face by Abby and my esthetician from liability for any condition that was present but not disclosed at the time of service.",
  cancellation:
    "Your appointment time is reserved just for you. I kindly ask for at least 24 hours' notice to cancel or reschedule, so the time can be offered to another client. Cancellations or reschedules within 24 hours are charged 50% of the service. No-shows are charged the full service price. If you arrive late, your service may be shortened so the next client starts on time, and you will be charged for the service you booked. If you are more than 15 minutes late and there is not enough time to perform the service, the full price is charged.",
  cancellationAck:
    "I have read the cancellation policy and understand that I will be charged the applicable fee if I do not give at least 24 hours' notice.",
  photo:
    "Progress photos help me track your skin from visit to visit. They stay in your private file unless you tell me otherwise below. If you choose to share, you allow Fresh Face by Abby to use photos or video of your skin, without payment, on its website and social media (Instagram, TikTok) and for educational purposes. You can change your mind at any time by letting me know in writing, and I will stop using new images going forward.",
  signature:
    "I certify that I have read and understand everything above, that my questions have been answered, and that I consent to treatment at Fresh Face by Abby.",
  signatureMinor:
    "Clients under 18 also need a parent or guardian to sign the parental consent form.",
  signatureAgree: "I agree this typed name is my signature.",
  updateSignature:
    "I confirm the information in my file is still accurate except for the changes noted above, and I agree to the treatment consent and cancellation policy I signed at my first visit.",
  thanks: "I'm so glad you're here. Let's get your skin glowing.",
};

export type PhotoConsent = "share" | "anonymous" | "no";

export const PHOTO_CONSENT_OPTIONS: { value: PhotoConsent; title: string; detail: string }[] = [
  { value: "share", title: "Yes, share my before and afters.", detail: "My face may be shown." },
  {
    value: "anonymous",
    title: "Yes, but keep me anonymous.",
    detail: "Only close-ups of the treated area, no full face, no name or identifying features.",
  },
  { value: "no", title: "No thank you.", detail: "Photos are for my file only." },
];

export const PHOTO_CONSENT_LABELS: Record<PhotoConsent, string> = {
  share: "Share, face may be shown",
  anonymous: "Share anonymously (treated area only)",
  no: "No, file only",
};

export function stepsFor(kind: IntakeKind): Step[] {
  return kind === "update" ? UPDATE_STEPS : NEW_CLIENT_STEPS;
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? "";
}
