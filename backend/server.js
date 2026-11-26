const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;
const MONGODB_URI = process.env.MONGODB_URI;

const EMAIL_HOST = process.env.EMAIL_HOST || "smtp.gmail.com";
const EMAIL_PORT = Number(process.env.EMAIL_PORT || 465);
const EMAIL_SECURE = process.env.EMAIL_SECURE !== "false";
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD;
const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:5173";

const emailTransporter =
  EMAIL_USER && EMAIL_APP_PASSWORD
    ? nodemailer.createTransport({
        host: EMAIL_HOST,
        port: EMAIL_PORT,
        secure: EMAIL_SECURE,
        auth: {
          user: EMAIL_USER,
          pass: EMAIL_APP_PASSWORD.replace(/\s/g, ""),
        },
      })
    : null;

// --------------------------------------------------
// ENVIRONMENT VALIDATION
// --------------------------------------------------

if (
  !ADMIN_EMAIL ||
  !ADMIN_PASSWORD ||
  !JWT_SECRET ||
  !MONGODB_URI
) {
  console.error(
    "Missing required environment variables."
  );

  console.error(
    "Required: ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET, MONGODB_URI"
  );

  process.exit(1);
}

// --------------------------------------------------
// MIDDLEWARE
// --------------------------------------------------

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// --------------------------------------------------
// MONGODB MODELS
// --------------------------------------------------

const businessSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    businessType: {
      type: String,
      default: "",
    },

    specialization: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      default: "",
    },

    googleReviewUrl: {
      type: String,
      default: "",
    },

    selectedQuestions: {
      type: [
        mongoose.Schema.Types.Mixed,
      ],
      default: [],
    },

    status: {
      type: String,
      default: "Active",
    },

    qrStatus: {
      type: String,
      default: "Pending",
    },

    reviewsGenerated: {
      type: Number,
      default: 0,
    },

    createdAt: {
      type: String,
      default: () =>
        new Date()
          .toISOString()
          .split("T")[0],
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

const reviewActivitySchema =
  new mongoose.Schema(
    {
      id: {
        type: String,
        required: true,
        unique: true,
      },

      businessId: {
        type: String,
        required: true,
        index: true,
      },

      event: {
        type: String,
        enum: [
          "started",
          "generated",
          "copied",
          "google_opened",
        ],
        required: true,
      },

      answers: {
        type: [
          mongoose.Schema.Types.Mixed,
        ],
        default: [],
      },

      generatedReview: {
        type: String,
        default: "",
      },

      createdAt: {
        type: String,
        default: () =>
          new Date().toISOString(),
      },
    },
    {
      timestamps: true,
    }
  );

// Admin credentials are stored separately
// from business data.

const adminCredentialSchema =
  new mongoose.Schema(
    {
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
      },

      passwordHash: {
        type: String,
        required: true,
      },

      resetOtpHash: {
        type: String,
        default: undefined,
      },
      
      resetOtpExpires: {
        type: Date,
        default: undefined,
      },

      resetOtpVerifiedAt: {
        type: Date,
        default: undefined,
      },
    },
    {
      timestamps: true,
    }
  );

const Business =
  mongoose.model(
    "Business",
    businessSchema
  );

const ReviewActivity =
  mongoose.model(
    "ReviewActivity",
    reviewActivitySchema
  );

const AdminCredential =
  mongoose.model(
    "AdminCredential",
    adminCredentialSchema
  );

// --------------------------------------------------
// AUTHENTICATION MIDDLEWARE
// --------------------------------------------------

const requireAuth = (
  req,
  res,
  next
) => {
  try {
    const authHeader =
      req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith(
        "Bearer "
      )
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required.",
      });
    }

    const token =
      authHeader.split(" ")[1];

    const decoded =
      jwt.verify(
        token,
        JWT_SECRET
      );

    if (
      decoded.email
        ?.trim()
        .toLowerCase() !==
      ADMIN_EMAIL
        .trim()
        .toLowerCase()
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Unauthorized access.",
      });
    }

    req.admin = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        "Session expired or invalid.",
    });
  }
};

// --------------------------------------------------
// FREE LOCAL QUESTION GENERATOR
// No OpenAI API or paid service required
// --------------------------------------------------


const LOCAL_QUESTION_TEMPLATES = {
  food: [
    "Which dishes did you try, and did their taste meet your expectations?",
    "Were the ingredients and food items fresh when served?",
    "Did the menu offer enough options to suit your preferences?",
    "Were the portion sizes sufficient for the price?",
    "Was your food served at the right temperature?",
    "Did the presentation of the dishes make them appealing?",
    "Were your customizations or special food requests followed?",
    "Did your order arrive with all the items you requested?",
    "Was your order prepared within the expected time?",
    "Did the staff help you choose dishes or explain the menu?",
    "Were the prices reasonable for the food and portions served?",
    "Was the dining area clean and properly maintained?",
    "Did the packaging keep your takeaway food fresh and secure?",
    "Which part of the food experience stood out most to you?",
    "Would you visit this restaurant again for its food?"
  ],

  healthcare: [
    "Did the doctor take enough time to understand your symptoms?",
    "Were your diagnosis and treatment options explained in simple terms?",
    "Did you receive clear answers to your medical questions?",
    "Was the consultation handled with care and professionalism?",
    "Were you given clear instructions about medicines or treatment?",
    "Did the medical staff respond promptly when you needed assistance?",
    "Was your medical history considered during the consultation?",
    "Were the registration and appointment arrangements organized?",
    "Was the waiting time reasonable for your appointment?",
    "Did the staff handle your personal and medical information respectfully?",
    "Were the consultation and treatment charges explained clearly?",
    "Were the clinic or hospital premises clean and hygienic?",
    "Did you receive the guidance you needed about your next steps?",
    "What stood out most about the medical care you received?",
    "Would you choose this healthcare facility again for medical care?"
  ],

  dental: [
    "Did the dentist explain the dental problem and available treatment options?",
    "Were the steps of your dental procedure explained before treatment?",
    "Did the dentist address your concerns about pain or discomfort?",
    "Was the dental examination thorough?",
    "Were you given clear instructions for aftercare?",
    "Did the dentist explain the expected treatment duration?",
    "Were the dental instruments and treatment area properly sterilized?",
    "Did the dental team handle your treatment with care?",
    "Was your appointment managed without unnecessary delays?",
    "Were the treatment costs explained before the procedure?",
    "Did the dentist answer your questions about oral health?",
    "Were follow-up appointments or additional treatments explained clearly?",
    "Did the treatment address the dental concern you came in for?",
    "What did you appreciate most about the dental care?",
    "Would you return to this clinic for your future dental needs?"
  ],

  hospitality: [
    "Was your room ready and properly prepared when you arrived?",
    "Were the bedsheets, bathroom and room facilities clean?",
    "Did the room match the description and photographs provided?",
    "Were the amenities promised during booking available?",
    "Was the check-in process handled without unnecessary delays?",
    "Did the staff respond promptly to requests during your stay?",
    "Were any maintenance issues resolved quickly?",
    "Was the food served at the property satisfactory, if you used it?",
    "Were the noise levels suitable for a comfortable stay?",
    "Was the location convenient for the purpose of your visit?",
    "Were the booking details and additional charges communicated clearly?",
    "Was the checkout process straightforward?",
    "Did the property provide the facilities you expected for the price?",
    "What made the stay memorable, or what could have been better?",
    "Would you book a stay at this property again?"
  ],

  pg: [
    "Was your room clean and ready when you moved in?",
    "Are the bed, cupboard and other room facilities in usable condition?",
    "Are the washrooms cleaned and maintained regularly?",
    "Are the drinking water and electricity facilities reliable?",
    "Does the Wi-Fi connection support your everyday needs?",
    "Is the food served at the PG suitable in quality and quantity?",
    "Are the common areas and kitchen kept clean?",
    "Are entry restrictions and security arrangements properly managed?",
    "Does the management respond when residents report problems?",
    "Are repairs and maintenance requests handled on time?",
    "Are the rent, deposit and additional charges communicated clearly?",
    "Are the house rules and facilities explained before moving in?",
    "Is the PG conveniently located for your college or workplace?",
    "Which facility or aspect of living here do you appreciate most?",
    "Would you recommend this PG to someone looking for accommodation?"
  ],

  beauty: [
    "Did the stylist or beautician understand the look or treatment you wanted?",
    "Did the final hairstyle or beauty treatment match your request?",
    "Were the products used suitable for your hair or skin requirements?",
    "Did the staff explain the treatment process before starting?",
    "Were your preferences followed throughout the service?",
    "Was the staff careful while performing the treatment?",
    "Were the tools, towels and service areas clean?",
    "Did the appointment start close to the scheduled time?",
    "Were the available treatments and their prices explained clearly?",
    "Did the staff suggest options that suited your requirements?",
    "Was the service completed within the expected time?",
    "Were you given useful aftercare instructions?",
    "Did the final result match what was discussed before the service?",
    "Which part of the salon experience did you appreciate most?",
    "Would you book another appointment at this salon?"
  ],

  travel: [
    "Did the travel plan match the destinations and activities you requested?",
    "Were the itinerary and travel schedule shared clearly before the trip?",
    "Were the hotel and transport arrangements as promised?",
    "Did the team help you choose options within your travel budget?",
    "Were booking confirmations and tickets provided on time?",
    "Did the trip follow the agreed schedule?",
    "Were pickup and drop-off arrangements handled as planned?",
    "Did the team communicate changes or delays promptly?",
    "Were your questions answered before and during the trip?",
    "Were the accommodation details and inclusions explained accurately?",
    "Did the package cover the services mentioned at the time of booking?",
    "Were additional costs or exclusions communicated in advance?",
    "Was assistance available when you needed help during the trip?",
    "Which part of the travel arrangements did you find most useful?",
    "Would you book another trip through this travel agency?"
  ],

  furniture: [
    "Did the furniture designs available match the style you were looking for?",
    "Were the material, fabric and finish options explained clearly?",
    "Did the displayed furniture match the product details provided?",
    "Were the measurements suitable for the space you had in mind?",
    "Were you given useful options for customization?",
    "Did the staff help you compare different materials or designs?",
    "Was the quality of the furniture construction satisfactory?",
    "Were the finishing, joints and fittings properly done?",
    "Were the product prices and customization charges explained clearly?",
    "Was the order confirmation and payment process straightforward?",
    "Did the furniture arrive on the promised delivery date?",
    "Was the packaging sufficient to prevent damage during delivery?",
    "Was the installation or assembly completed properly, if included?",
    "Which product or design caught your attention most?",
    "Would you purchase furniture from this store again?"
  ],

  automotive: [
    "Was the vehicle problem diagnosed correctly?",
    "Did the service advisor explain the repairs your vehicle needed?",
    "Were the estimated repair costs shared before work began?",
    "Were genuine or suitable replacement parts used?",
    "Was the repair completed within the promised time?",
    "Did the vehicle perform properly after the service?",
    "Were the additional repairs discussed with you before being carried out?",
    "Was your vehicle handled carefully during the service?",
    "Did the technician explain the work completed on your vehicle?",
    "Were the service charges and parts costs itemized clearly?",
    "Was the service area organized and properly maintained?",
    "Did the staff answer your questions about vehicle maintenance?",
    "Was the vehicle returned in a clean and satisfactory condition?",
    "Which part of the vehicle service did you appreciate most?",
    "Would you bring your vehicle here for its next service?"
  ],

  carShowroom: [
    "Did the showroom have the car models you were interested in?",
    "Were you able to compare different variants and their features?",
    "Did the sales executive understand your budget and vehicle requirements?",
    "Were the engine, mileage and safety features explained clearly?",
    "Did you receive accurate information about the car's specifications?",
    "Was a test drive arranged when you requested one?",
    "Did the test drive give you a clear idea of the car's performance?",
    "Were the ex-showroom and on-road prices explained separately?",
    "Were discounts, exchange benefits and current offers communicated clearly?",
    "Did the team explain the available loan and EMI options?",
    "Were insurance, registration and other additional charges disclosed?",
    "Did the showroom provide a clear booking and payment process?",
    "Were the expected vehicle delivery date and documentation explained?",
    "Was the sales team helpful without pressuring you into a purchase?",
    "Would you consider purchasing a car from this showroom?"
  ],

  education: [
    "Did the instructor explain difficult topics with clear examples?",
    "Were the lessons aligned with the course syllabus?",
    "Did the classes include practical exercises or hands-on activities?",
    "Were your doubts addressed during or after the sessions?",
    "Did the teaching pace allow you to understand each topic?",
    "Were assignments and assessments relevant to what was taught?",
    "Were study materials and learning resources useful?",
    "Did you receive feedback that helped you improve?",
    "Were class schedules and cancellations communicated in advance?",
    "Did the institute provide the promised lab or classroom facilities?",
    "Were course duration, syllabus and fees explained before enrollment?",
    "Did the training help you develop the skills you enrolled to learn?",
    "Was support available when you needed academic assistance?",
    "Which subject, session or learning activity did you find most useful?",
    "Would you recommend this course or institution to other learners?"
  ],

  fitness: [
    "Did the trainer understand your fitness goals before planning your workouts?",
    "Were the exercises demonstrated with proper technique?",
    "Did the training plan suit your current fitness level?",
    "Was the trainer available to correct your form during workouts?",
    "Were workout sessions conducted according to the schedule?",
    "Was the gym equipment functional and properly maintained?",
    "Were the workout areas and changing rooms kept clean?",
    "Did the trainer explain how to use unfamiliar equipment?",
    "Were different workout options available for your fitness goals?",
    "Did you receive useful guidance on improving your performance?",
    "Were membership plans and additional charges explained clearly?",
    "Was it easy to book or attend your preferred training sessions?",
    "Have the training sessions helped you work towards your fitness goals?",
    "Which facility or training support do you find most valuable?",
    "Would you continue your membership or training here?"
  ],

  shopping: [
    "Did the store have the product or brand you were looking for?",
    "Were there enough sizes, colours or models to choose from?",
    "Did the displayed products match their descriptions and labels?",
    "Could you compare different products before making your choice?",
    "Did the staff help you find the right product when needed?",
    "Were product prices and discounts displayed clearly?",
    "Were the product quality and warranty details explained?",
    "Were you able to find what you needed without difficulty?",
    "Was the billing process accurate?",
    "Were payment and return policies explained before purchase?",
    "Was the store organized so products were easy to locate?",
    "Were your purchased items packed properly?",
    "Did the products offer good value for the price paid?",
    "Which product or part of the shopping experience stood out to you?",
    "Would you shop at this store again?"
  ],

  lawyer: [
    "Did the advocate listen carefully to the details of your legal matter?",
    "Were your legal rights and available options explained in understandable terms?",
    "Did the advocate identify the important issues in your case?",
    "Were the possible legal procedures and next steps discussed clearly?",
    "Did you receive clear answers to your questions about the case?",
    "Were the documents required for your matter explained?",
    "Did the advocate explain the applicable legal fees and other expenses?",
    "Were the likely timelines and procedural requirements discussed realistically?",
    "Did the advocate keep you informed about updates or developments?",
    "Was your personal and case-related information handled confidentially?",
    "Did the consultation address the specific legal concern you brought forward?",
    "Were you given clear guidance about the documents or actions needed from your side?",
    "Did the advocate communicate in a professional and respectful manner?",
    "Which part of the legal consultation was most helpful to you?",
    "Would you approach this advocate again for a legal matter?"
  ],

  ca: [
    "Did the CA understand your tax, audit or accounting requirements?",
    "Were the applicable tax rules and filing requirements explained clearly?",
    "Did you receive a clear list of documents needed for your work?",
    "Was your tax return or accounting work completed accurately?",
    "Were filing deadlines and important dates communicated in advance?",
    "Did the CA explain the calculations and figures in your documents?",
    "Were your tax-related questions answered with relevant explanations?",
    "Did the team keep you informed about the status of your work?",
    "Were GST, income tax or other applicable services explained clearly?",
    "Were professional fees and statutory charges communicated in advance?",
    "Was your financial information handled confidentially?",
    "Did you receive copies or confirmation of completed filings?",
    "Were errors or additional requirements communicated promptly?",
    "Which part of the accounting or tax assistance did you find most useful?",
    "Would you consult this CA firm for your future accounting or tax needs?"
  ],

  professional: [
    "Did the consultant understand the specific problem you wanted to solve?",
    "Was the proposed solution relevant to your business or personal requirements?",
    "Were the scope of work and expected deliverables explained clearly?",
    "Did you receive a clear breakdown of the project costs?",
    "Were the timelines and milestones agreed upon before work began?",
    "Did the team provide updates as the work progressed?",
    "Were your questions answered with practical and relevant information?",
    "Did the completed work match the agreed requirements?",
    "Were changes or additional requests handled clearly?",
    "Did the team explain the recommendations and their expected benefits?",
    "Was the final output delivered in the agreed format?",
    "Were revisions or follow-up support handled as discussed?",
    "Did the service provide a useful solution to your original requirement?",
    "Which part of the professional service was most valuable to you?",
    "Would you work with this consultant or firm again?"
  ],

  events: [
    "Were the event arrangements ready before guests arrived?",
    "Did the venue setup match the theme or layout you requested?",
    "Was the event schedule followed as planned?",
    "Did the coordination team manage the event activities smoothly?",
    "Were sound, lighting and stage arrangements properly set up?",
    "Did the team understand and follow your specific event requirements?",
    "Were guests guided and assisted during the event?",
    "Were changes or last-minute requests handled effectively?",
    "Did the decoration and setup match what was agreed?",
    "Was the food or catering arrangement handled as discussed, if included?",
    "Were the agreed services delivered within the quoted budget?",
    "Did the team communicate clearly before and during the event?",
    "Was the venue cleaned and organized after the event, if included?",
    "Which part of the event arrangement impressed you most?",
    "Would you hire this team for another event?"
  ],

  photography: [
    "Did the photographer understand the style and shots you requested?",
    "Were the poses and compositions suited to the occasion?",
    "Did the photographer guide you during the photo session?",
    "Was the team prepared with the required cameras and equipment?",
    "Did the shoot begin and finish at the agreed time?",
    "Were the lighting and backgrounds suitable for the photographs?",
    "Did the photographer capture the important moments you requested?",
    "Were the edited photographs consistent with the style discussed?",
    "Did the final images meet the quality you expected?",
    "Were the number of edited photographs and deliverables as agreed?",
    "Were the photos shared within the promised delivery period?",
    "Were the package details and additional editing charges explained clearly?",
    "Did the team handle your photo preferences and revision requests?",
    "Which photographs or moments did you like the most?",
    "Would you book this photographer for another occasion?"
  ],

  movers: [
    "Did the team arrive at the agreed pickup time?",
    "Were your belongings packed with suitable protective materials?",
    "Were fragile items handled and labeled carefully?",
    "Did the team follow the inventory or item list provided?",
    "Were the moving charges explained before the move began?",
    "Was the loading process organized and careful?",
    "Were your belongings transported in the agreed vehicle?",
    "Did the team communicate any delays during the move?",
    "Were your items delivered to the correct destination?",
    "Were the belongings unloaded and placed as requested?",
    "Did you receive all the items that were collected?",
    "Were any damaged or missing items handled appropriately?",
    "Was the move completed within the estimated time?",
    "Which part of the moving service made the process easier?",
    "Would you use this moving company for another relocation?"
  ],

  realEstate: [
    "Did the property options match your budget and location preferences?",
    "Were the property size, layout and specifications explained accurately?",
    "Did the consultant provide the information you needed before a site visit?",
    "Was the property visit arranged at a convenient time?",
    "Did the actual property match the details shared in the listing?",
    "Were the pricing, booking amount and payment stages explained clearly?",
    "Were maintenance charges and other additional costs disclosed?",
    "Did the team explain the ownership and property documentation requirements?",
    "Were your questions about the property answered honestly?",
    "Did the consultant communicate updates about availability or negotiations?",
    "Were the construction status or handover timelines explained, if applicable?",
    "Did the team assist with the booking or agreement process?",
    "Were the next steps after your enquiry clearly communicated?",
    "Which part of the property assistance was most useful to you?",
    "Would you contact this real estate team for another property requirement?"
  ],

  repair: [
    "Did the technician identify the actual cause of the problem?",
    "Was the issue explained before the repair work started?",
    "Were the repair options discussed before any parts were replaced?",
    "Did the technician arrive at the scheduled time?",
    "Was the repair completed within the estimated time?",
    "Were the replacement parts suitable for the equipment?",
    "Were the repair charges and parts costs explained in advance?",
    "Did the technician test the equipment after completing the repair?",
    "Was the original problem resolved after the service?",
    "Were additional issues communicated before extra work was done?",
    "Did the technician handle your property or equipment carefully?",
    "Was the work area cleaned after the repair?",
    "Were warranty or service guarantee details explained, if available?",
    "Which part of the repair service did you appreciate most?",
    "Would you contact this service provider for another repair?"
  ],

  glass: [
    "Did the showroom have the glass type and design you needed?",
    "Were the available thickness, finish and colour options explained?",
    "Were the measurements taken accurately for your requirements?",
    "Did the glass specifications match what you ordered?",
    "Were customization options available for your project?",
    "Was the quoted price explained along with fitting or installation charges?",
    "Were the edges and finishing completed neatly?",
    "Was the glass delivered in suitable protective packaging?",
    "Did the delivery arrive within the agreed timeframe?",
    "Was the installation carried out carefully, if included?",
    "Did the installed glass fit the required space correctly?",
    "Were your questions about maintenance and durability answered?",
    "Was any breakage or fitting issue handled appropriately?",
    "Which product or part of the glass service met your expectations?",
    "Would you purchase glass products or services from this business again?"
  ]
};

// --------------------------------------------------
// NORMALIZE BUSINESS DETAILS
// --------------------------------------------------

const normalizeLocalText = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// --------------------------------------------------
// SELECT THE EXACT BUSINESS-TYPE TEMPLATE
// --------------------------------------------------

const getLocalQuestionTemplateKey = (
  category,
  businessType
) => {
  const type = normalizeLocalText(businessType);
  const cat = normalizeLocalText(category);

  // Specific business types must be checked first.
// Car showroom
if (
  cat === "showroom" &&
  (
    type === "car" ||
    type.includes("car showroom") ||
    type.includes("automobile showroom")
  )
) {
  return "carShowroom";
}


  if (
    type.includes("lawyer") ||
    type.includes("advocate") ||
    type.includes("legal")
  ) return "lawyer";

  if (
    type === "ca" ||
    type.includes("chartered accountant")
  ) return "ca";

  if (type.includes("dental")) return "dental";

  if (
    type.includes("doctor") ||
    type.includes("clinic") ||
    type.includes("hospital") ||
    type.includes("diagnostic") ||
    type.includes("pharmacy") ||
    cat === "healthcare"
  ) return "healthcare";

  if (
    type.includes("restaurant") ||
    type.includes("cafe") ||
    type.includes("bakery") ||
    type.includes("food truck") ||
    type.includes("cloud kitchen") ||
    type.includes("fast food") ||
    cat === "restaurants food"
  ) return "food";

  if (
    type.includes("hotel") ||
    type.includes("resort") ||
    type.includes("homestay")
  ) return "hospitality";

  if (
    type.includes("pg") ||
    type.includes("hostel") ||
    type.includes("co living")
  ) return "pg";

  if (
    type.includes("salon") ||
    type.includes("beauty parlour") ||
    type.includes("spa") ||
    type.includes("skin clinic") ||
    type.includes("wellness")
  ) return "beauty";

  if (
    type.includes("travel agency") ||
    type.includes("tour operator") ||
    type.includes("taxi") ||
    type.includes("car rental") ||
    type.includes("tour guide")
  ) return "travel";

  if (
    type.includes("furniture") ||
    type.includes("interior designer") ||
    type.includes("home decor") ||
    type.includes("hardware")
  ) return "furniture";

  if (
    type.includes("glass") ||
    cat === "glass"
  ) return "glass";

  if (
    type.includes("car service") ||
    type.includes("bike service") ||
    type.includes("car dealer") ||
    type.includes("bike dealer") ||
    type.includes("car wash") ||
    type.includes("detailing")
  ) return "automotive";

  if (
    type.includes("school") ||
    type.includes("college") ||
    type.includes("coaching") ||
    type.includes("tuition") ||
    type.includes("training institute") ||
    type.includes("online course")
  ) return "education";

  if (
    type.includes("gym") ||
    type.includes("yoga") ||
    type.includes("fitness") ||
    type.includes("zumba") ||
    type.includes("sports academy")
  ) return "fitness";

  if (
    type.includes("clothing") ||
    type.includes("electronics store") ||
    type.includes("grocery") ||
    type.includes("jewellery") ||
    type.includes("supermarket") ||
    type.includes("general store")
  ) return "shopping";

  if (
    type.includes("photographer")
  ) return "photography";

  if (
    type.includes("event planner") ||
    type.includes("wedding planner") ||
    type.includes("event venue")
  ) return "events";

  if (
    type.includes("packers") ||
    type.includes("mover") ||
    type.includes("relocation")
  ) return "movers";

  if (
    type.includes("real estate") ||
    type.includes("property management") ||
    type.includes("builder") ||
    type.includes("developer")
  ) return "realEstate";

  if (
    type.includes("electrician") ||
    type.includes("plumber") ||
    type.includes("repair") ||
    type.includes("ac repair")
  ) return "repair";

  if (
    type.includes("consultant") ||
    type.includes("it services") ||
    type.includes("digital marketing") ||
    type.includes("financial advisor")
  ) return "professional";

  // Category-based fallback is used only if the
  // business type did not identify a more specific template.
  if (cat === "professional services") return "professional";
  if (cat === "packers and movers") return "movers";
  if (cat === "real estate") return "realEstate";
  if (cat === "repair and maintenance") return "repair";
  if (cat === "events and photography") return "events";
  if (cat === "education") return "education";
  if (cat === "fitness") return "fitness";
  if (cat === "shopping") return "shopping";
  if (cat === "automotive") return "automotive";
  if (cat === "beauty and wellness") return "beauty";
  if (cat === "travel and tourism") return "travel";
  if (cat === "home and furniture") return "furniture";
  if (cat === "pgs and stays") return "hospitality";
  if (cat === "pg") return "pg";

  // Do not silently use an unrelated industry template.
  return null;
};

// --------------------------------------------------
// SPECIALIZATION-SPECIFIC QUESTION ADJUSTMENTS
// --------------------------------------------------

const LOCAL_SPECIALIZATION_QUESTIONS = {
  legal: [
    "How clearly were your legal rights and options explained?",
    "How well did the lawyer understand the details of your matter?",
    "How professionally was your legal matter handled?"
  ],

  tax: [
    "How clearly were your tax requirements explained?",
    "How accurately was your tax-related work handled?",
    "How well were the applicable filing deadlines communicated?"
  ],

  finance: [
    "How clearly were the financial options explained?",
    "How well did the advisor understand your financial requirements?",
    "How transparently were the fees and charges communicated?"
  ],

  marketing: [
    "How well did the team understand your marketing goals?",
    "How clearly was the marketing strategy explained?",
    "How satisfied were you with the quality of the marketing work?"
  ],

  technology: [
    "How well did the team understand your technical requirements?",
    "How effectively were the technical solutions explained?",
    "How satisfied were you with the quality of the technical work?"
  ],

  sofa: [
    "How satisfied were you with the sofa design options?",
    "How would you rate the sofa material and upholstery quality?",
    "How satisfied were you with the sofa finishing?"
  ],

  beds: [
    "How satisfied were you with the bed design options?",
    "How would you rate the bed's material and build quality?",
    "How satisfied were you with the bed finishing?"
  ],

  curtains: [
    "How satisfied were you with the curtain fabric options?",
    "How would you rate the curtain stitching and finishing?",
    "How well did the curtains match your requirements?"
  ],

  jewellery: [
    "How satisfied were you with the jewellery designs?",
    "How would you rate the product finishing?",
    "How clearly were the product materials and details explained?"
  ],

  hair: [
    "How satisfied were you with the hair service?",
    "How well did the stylist understand your preferred hairstyle?",
    "How satisfied were you with the final hair result?"
  ],

  skin: [
    "How clearly was the skin service process explained?",
    "How professionally was the selected service performed?",
    "How satisfied were you with the overall service experience?"
  ]
};

const getLocalSpecializationQuestions = (specialization) => {
  const value = normalizeLocalText(specialization);

  if (!value || value === "general" || value === "other") {
    return [];
  }

  if (
    value.includes("legal") ||
    value.includes("law")
  ) return LOCAL_SPECIALIZATION_QUESTIONS.legal;

  if (
    value.includes("tax")
  ) return LOCAL_SPECIALIZATION_QUESTIONS.tax;

  if (
    value.includes("finance")
  ) return LOCAL_SPECIALIZATION_QUESTIONS.finance;

  if (
    value.includes("marketing")
  ) return LOCAL_SPECIALIZATION_QUESTIONS.marketing;

  if (
    value.includes("technology") ||
    value.includes("computer science")
  ) return LOCAL_SPECIALIZATION_QUESTIONS.technology;

  if (value.includes("sofa")) return LOCAL_SPECIALIZATION_QUESTIONS.sofa;
  if (value.includes("bed")) return LOCAL_SPECIALIZATION_QUESTIONS.beds;
  if (value.includes("curtain")) return LOCAL_SPECIALIZATION_QUESTIONS.curtains;
  if (value.includes("jewellery")) return LOCAL_SPECIALIZATION_QUESTIONS.jewellery;
  if (value.includes("hair")) return LOCAL_SPECIALIZATION_QUESTIONS.hair;
  if (value.includes("skin")) return LOCAL_SPECIALIZATION_QUESTIONS.skin;

  return [];
};

// --------------------------------------------------
// GENERATE LOCAL QUESTIONS
// --------------------------------------------------

app.post(
  "/api/questions/generate",
  requireAuth,
  async (req, res) => {
    try {
      const {
        category,
        businessType,
        specialization
      } = req.body || {};

      const categoryText = String(category || "").trim();
      const businessTypeText = String(businessType || "").trim();
      const specializationText = String(specialization || "General").trim();

      if (!categoryText || !businessTypeText) {
        return res.status(400).json({
          success: false,
          message: "Category and business type are required."
        });
      }

      const templateKey = getLocalQuestionTemplateKey(
        categoryText,
        businessTypeText
      );

      if (!templateKey || !LOCAL_QUESTION_TEMPLATES[templateKey]) {
        return res.status(422).json({
          success: false,
          message:
            `No suitable local question template is configured for "${categoryText} → ${businessTypeText}". Please add a matching template instead of using unrelated questions.`,
          data: {
            category: categoryText,
            businessType: businessTypeText,
            specialization: specializationText
          }
        });
      }

      const baseQuestions = [
        ...LOCAL_QUESTION_TEMPLATES[templateKey]
      ];

      const specializationQuestions =
        getLocalSpecializationQuestions(specializationText);

      // Replace selected general questions with specialization-specific
      // questions while keeping exactly 15 unique questions.
      specializationQuestions.forEach((specialQuestion, index) => {
        const replaceIndex = 2 + index;

        if (
          replaceIndex < baseQuestions.length &&
          !baseQuestions.includes(specialQuestion)
        ) {
          baseQuestions[replaceIndex] = specialQuestion;
        }
      });

      const optionSets = [
        ["Very poor", "Below expectations", "Good", "Excellent"],
        ["Not satisfied", "Somewhat dissatisfied", "Satisfied", "Very satisfied"],
        ["Not helpful", "Slightly helpful", "Helpful", "Very helpful"],
        ["Very difficult", "Difficult", "Easy", "Very easy"],
        ["Very unlikely", "Unlikely", "Likely", "Very likely"],
        ["Not clear", "Somewhat clear", "Clear", "Very clear"]
      ];

      const questions = baseQuestions.slice(0, 15).map(
        (questionText, index) => {
          const optionSet = optionSets[index % optionSets.length];

          return {
            id: `LOCAL_${Date.now()}_${index + 1}_${Math.random()
              .toString(36)
              .slice(2, 8)}`,

            category: categoryText,
            businessType: businessTypeText,
            specialization: specializationText,

            question: questionText,

            options: optionSet.map((text, optionIndex) => ({
              id: `LOCAL_OPT_${index + 1}_${optionIndex + 1}`,
              text,
              score: [1, 2, 4, 5][optionIndex]
            })),

            status: "Active",
            source: "LOCAL"
          };
        }
      );

      if (questions.length !== 15) {
        throw new Error("The local generator must return exactly 15 questions.");
      }

      return res.json({
        success: true,
        message: "15 questions generated successfully using the local generator.",
        data: {
          category: categoryText,
          businessType: businessTypeText,
          specialization: specializationText,
          source: "LOCAL",
          questions
        }
      });

    } catch (error) {
      console.error("Local question generation error:", error);

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to generate local questions."
      });
    }
  }
);

// --------------------------------------------------
// ROOT & HEALTH
// --------------------------------------------------

app.get(
  "/",
  (req, res) => {
    res.json({
      success: true,
      message:
        "ReviewQR Backend API is running",
    });
  }
);

app.get(
  "/api/health",
  (req, res) => {
    const connected =
      mongoose.connection.readyState ===
      1;

    res
      .status(
        connected
          ? 200
          : 503
      )
      .json({
        success:
          connected,

        message:
          connected
            ? "Backend and database connected successfully"
            : "Backend is running, but database is not connected",

        server:
          "ReviewQR API",

        port:
          PORT,

        database:
          connected
            ? "connected"
            : "disconnected",
      });
  }
);

// --------------------------------------------------
// ADMIN LOGIN
// --------------------------------------------------

app.post(
  "/api/auth/login",
  async (req, res) => {
    try {
      const {
        email,
        password,
      } = req.body;

      if (
        !email ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Email and password are required.",
        });
      }

      const normalizedEmail =
        String(email)
          .trim()
          .toLowerCase();

      if (
        normalizedEmail !==
        ADMIN_EMAIL
          .trim()
          .toLowerCase()
      ) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid email or password.",
        });
      }

      const savedCredential =
        await AdminCredential.findOne(
          {
            email:
              normalizedEmail,
          }
        );

      let isPasswordValid =
        false;

      if (
        savedCredential
      ) {
        isPasswordValid =
          await bcrypt.compare(
            password,
            savedCredential.passwordHash
          );
      } else {
        // Use the .env password until
        // the first password change.

        isPasswordValid =
          password ===
          ADMIN_PASSWORD;
      }

      if (
        !isPasswordValid
      ) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid email or password.",
        });
      }

      const token =
        jwt.sign(
          {
            email:
              ADMIN_EMAIL,

            role:
              "admin",
          },

          JWT_SECRET,

          {
            expiresIn:
              "8h",
          }
        );

      return res.json({
        success: true,

        message:
          "Login successful.",

        token,

        admin: {
          email:
            ADMIN_EMAIL,

          role:
            "admin",
        },
      });
    } catch (error) {
      console.error(
        "Admin login error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Login failed. Please try again.",
      });
    }
  }
);

// --------------------------------------------------
// CHECK ADMIN SESSION
// --------------------------------------------------

app.get(
  "/api/auth/me",
  requireAuth,
  (req, res) => {
    res.json({
      success: true,
      admin: {
        email: req.admin.email,
        role: req.admin.role,
      },
    });
  }
);

// --------------------------------------------------
// CHANGE ADMIN PASSWORD
// --------------------------------------------------

app.put(
  "/api/auth/change-password",
  requireAuth,
  async (req, res) => {
    try {
      const {
        currentPassword,
        newPassword,
      } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message:
            "Current password and new password are required.",
        });
      }

      if (String(newPassword).length < 8) {
        return res.status(400).json({
          success: false,
          message:
            "New password must be at least 8 characters long.",
        });
      }

      if (currentPassword === newPassword) {
        return res.status(400).json({
          success: false,
          message:
            "New password must be different from the current password.",
        });
      }

      const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

      const savedCredential = await AdminCredential.findOne({
        email: normalizedEmail,
      });

      let isCurrentPasswordValid = false;

      if (savedCredential) {
        isCurrentPasswordValid = await bcrypt.compare(
          currentPassword,
          savedCredential.passwordHash
        );
      } else {
        isCurrentPasswordValid = currentPassword === ADMIN_PASSWORD;
      }

      if (!isCurrentPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Current password is incorrect.",
        });
      }

      const passwordHash = await bcrypt.hash(newPassword, 12);

      await AdminCredential.findOneAndUpdate(
        {
          email: normalizedEmail,
        },
        {
          $set: {
            email: normalizedEmail,
            passwordHash,
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );

      return res.json({
        success: true,
        message: "Password changed successfully.",
      });
    } catch (error) {
      console.error("Change password error:", error);

      return res.status(500).json({
        success: false,
        message:
          "Failed to change password. Please try again.",
      });
    }
  }
);

/* =========================================================
   FORGOT ADMIN PASSWORD - SEND / RESEND OTP
========================================================= */

app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

    const adminEmail = String(ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();

    const genericMessage =
      "If the email matches the admin account, an OTP will be sent.";

    if (!email || email !== adminEmail) {
      return res.json({
        success: true,
        message: genericMessage,
      });
    }

    if (!emailTransporter) {
      return res.status(503).json({
        success: false,
        message: "Email is not configured on the server.",
      });
    }

    let credential = await AdminCredential.findOne({
      email: adminEmail,
    });

    if (!credential) {
      credential = await AdminCredential.create({
        email: adminEmail,
        passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    credential.resetOtpHash = await bcrypt.hash(otp, 10);
    credential.resetOtpExpires = new Date(
      Date.now() + 1 * 60 * 1000
    );
    credential.resetOtpVerifiedAt = undefined;

    await credential.save();

    try {
      await emailTransporter.sendMail({
        from: `"ReviewQR" <${EMAIL_USER}>`,
        to: adminEmail,
        subject: "Your ReviewQR password reset OTP",
        text: `Your ReviewQR password reset OTP is ${otp}. It expires in 1 minute. If you did not request this, ignore this email.`,
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.6">
            <h2>ReviewQR Password Reset</h2>
            <p>Your one-time password (OTP) is:</p>
            <div style="font-size:30px;font-weight:bold;letter-spacing:8px">
              ${otp}
            </div>
            <p>This OTP expires in 1 minute.</p>
            <p>If you did not request this, ignore this email.</p>
          </div>
        `,
      });
    } catch (mailError) {
      await AdminCredential.updateOne(
        { email: adminEmail },
        {
          $unset: {
            resetOtpHash: 1,
            resetOtpExpires: 1,
            resetOtpVerifiedAt: 1,
          },
        }
      );

      throw mailError;
    }

    return res.json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Forgot password OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send the OTP. Please try again.",
    });
  }
});

/* =========================================================
   VERIFY OTP - MUST SUCCEED BEFORE SHOWING PASSWORD FIELDS
========================================================= */

app.post("/api/auth/verify-reset-otp", async (req, res) => {
  try {
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

    const otp = String(req.body?.otp || "").trim();

    const adminEmail = String(ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();

    if (
      email !== adminEmail ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Request a new OTP.",
      });
    }

    const credential = await AdminCredential.findOne({
      email: adminEmail,
    });

    if (
      !credential ||
      !credential.resetOtpHash ||
      !credential.resetOtpExpires ||
      credential.resetOtpExpires <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please resend OTP.",
      });
    }

    const matches = await bcrypt.compare(
      otp,
      credential.resetOtpHash
    );

    if (!matches) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP.",
      });
    }

    credential.resetOtpVerifiedAt = new Date();
    await credential.save();

    return res.json({
      success: true,
      message: "OTP verified successfully.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP. Please try again.",
    });
  }
});

/* =========================================================
   RESET PASSWORD - ONLY AFTER OTP VERIFICATION
========================================================= */

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

    const newPassword = req.body?.newPassword;

    const adminEmail = String(ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();

    if (
      email !== adminEmail ||
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid email and password of at least 8 characters are required.",
      });
    }

    const credential = await AdminCredential.findOne({
      email: adminEmail,
    });

    const now = new Date();

    if (
      !credential ||
      !credential.resetOtpHash ||
      !credential.resetOtpExpires ||
      credential.resetOtpExpires <= now ||
      !credential.resetOtpVerifiedAt ||
      credential.resetOtpVerifiedAt > now
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or expired. Please request a new OTP.",
      });
    }

    credential.passwordHash = await bcrypt.hash(
      newPassword,
      12
    );

    // Invalidate the OTP after a successful password reset.
    credential.resetOtpHash = undefined;
    credential.resetOtpExpires = undefined;
    credential.resetOtpVerifiedAt = undefined;

    await credential.save();

    return res.json({
      success: true,
      message: "Password reset successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset the password. Please try again.",
    });
  }
});



// --------------------------------------------------
// RESET ADMIN PASSWORD - VERIFY OTP
// --------------------------------------------------

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

    const otp = String(req.body?.otp || "").trim();
    const newPassword = req.body?.newPassword;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP, and new password are required.",
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit OTP.",
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const adminEmail = String(ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();

    if (email !== adminEmail) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Request a new OTP.",
      });
    }

    const credential = await AdminCredential.findOne({
      email: adminEmail,
    });

    if (
      !credential ||
      !credential.resetOtpHash ||
      !credential.resetOtpExpires ||
      credential.resetOtpExpires <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or expired. Request a new OTP.",
      });
    }

    const otpMatches = await bcrypt.compare(
      otp,
      credential.resetOtpHash
    );

    if (!otpMatches) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP.",
      });
    }

    credential.passwordHash = await bcrypt.hash(
      newPassword,
      12
    );

    // OTP can only be used once.
    credential.resetOtpHash = undefined;
    credential.resetOtpExpires = undefined;

    await credential.save();

    return res.json({
      success: true,
      message: "Password reset successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset the password. Please try again.",
    });
  }
});

// --------------------------------------------------
// RESET ADMIN PASSWORD
// --------------------------------------------------

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};

    if (
      typeof token !== "string" ||
      !token ||
      typeof newPassword !== "string" ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long.",
      });
    }

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const normalizedEmail = String(ADMIN_EMAIL)
      .trim()
      .toLowerCase();

    const passwordHash = await bcrypt.hash(
      newPassword,
      12
    );

    // Atomically validate and consume the token.
    const updatedCredential =
      await AdminCredential.findOneAndUpdate(
        {
          email: normalizedEmail,
          resetTokenHash,
          resetTokenExpires: { $gt: new Date() },
        },
        {
          $set: {
            passwordHash,
          },
          $unset: {
            resetTokenHash: 1,
            resetTokenExpires: 1,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!updatedCredential) {
      return res.status(400).json({
        success: false,
        message:
          "This password reset link is invalid or has expired. Please request a new one.",
      });
    }

    return res.json({
      success: true,
      message:
        "Password reset successfully. You can now log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reset the password. Please try again.",
    });
  }
});

// --------------------------------------------------
// GET ALL BUSINESSES - ADMIN ONLY
// --------------------------------------------------

app.get(
  "/api/businesses",
  requireAuth,
  async (req, res) => {
    try {
      const businesses = await Business.find().sort({
        createdAt: -1,
      });

      res.json({
        success: true,
        data: businesses,
        count: businesses.length,
      });
    } catch (error) {
      console.error("Get businesses error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve businesses.",
      });
    }
  }
);

// --------------------------------------------------
// GET SINGLE BUSINESS - ADMIN ONLY
// --------------------------------------------------

app.get(
  "/api/businesses/:id",
  requireAuth,
  async (req, res) => {
    try {
      const business = await Business.findOne({
        id: req.params.id,
      });

      if (!business) {
        return res.status(404).json({
          success: false,
          message: "Business not found",
        });
      }

      res.json({
        success: true,
        data: business,
      });
    } catch (error) {
      console.error("Get business error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve business.",
      });
    }
  }
);

// --------------------------------------------------
// GET SINGLE BUSINESS - PUBLIC QR PAGE
// --------------------------------------------------

app.get(
  "/api/public/businesses/:id",
  async (req, res) => {
    try {
      const business = await Business.findOne({
        id: req.params.id,
      });

      if (!business) {
        return res.status(404).json({
          success: false,
          message: "Business not found",
        });
      }

      res.json({
        success: true,
        data: business,
      });
    } catch (error) {
      console.error("Public business error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve business.",
      });
    }
  }
);

// --------------------------------------------------
// CREATE BUSINESS - ADMIN ONLY
// --------------------------------------------------

app.post(
  "/api/businesses",
  requireAuth,
  async (req, res) => {
    try {
      const {
        name,
        category,
        businessType,
        specialization,
        address,
        phone,
        googleReviewUrl,
        selectedQuestions,
        status,
        qrStatus,
        reviewsGenerated,
      } = req.body;

      if (!name || !category) {
        return res.status(400).json({
          success: false,
          message: "Business name and category are required",
        });
      }

      const existing = await Business.find(
        {
          id: /^BUS_\d+$/,
        },
        {
          id: 1,
          _id: 0,
        }
      );

      const highestNumber = existing.reduce(
        (max, item) => {
          const match = item.id.match(/^BUS_(\d+)$/);

          return match
            ? Math.max(max, Number(match[1]))
            : max;
        },
        0
      );

      const businessId =
        `BUS_${String(highestNumber + 1).padStart(6, "0")}`;

      const newBusiness = await Business.create({
        id: businessId,
        name: String(name).trim(),
        category,
        businessType: businessType || "",
        specialization: specialization || "",
        address: address || "",
        phone: phone || "",
        googleReviewUrl: googleReviewUrl || "",
        selectedQuestions: Array.isArray(selectedQuestions)
          ? selectedQuestions
          : [],
        status: status || "Active",
        qrStatus: qrStatus || "Pending",
        reviewsGenerated: Number(reviewsGenerated || 0),
        createdAt: new Date().toISOString().split("T")[0],
      });

      res.status(201).json({
        success: true,
        message: "Business created successfully",
        data: newBusiness,
      });
    } catch (error) {
      console.error("Create business error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to create business.",
      });
    }
  }
);

// --------------------------------------------------
// UPDATE BUSINESS - ADMIN ONLY
// --------------------------------------------------

app.put(
  "/api/businesses/:id",
  requireAuth,
  async (req, res) => {
    try {
      const updates = {
        ...req.body,
      };

      delete updates.id;
      delete updates._id;
      delete updates.__v;

      const business = await Business.findOneAndUpdate(
        {
          id: req.params.id,
        },
        {
          $set: updates,
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!business) {
        return res.status(404).json({
          success: false,
          message: "Business not found",
        });
      }

      res.json({
        success: true,
        message: "Business updated successfully",
        data: business,
      });
    } catch (error) {
      console.error("Update business error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to update business.",
      });
    }
  }
);

// --------------------------------------------------
// DELETE BUSINESS - ADMIN ONLY
// --------------------------------------------------

app.delete(
  "/api/businesses/:id",
  requireAuth,
  async (req, res) => {
    try {
      const business = await Business.findOneAndDelete({
        id: req.params.id,
      });

      if (!business) {
        return res.status(404).json({
          success: false,
          message: "Business not found",
        });
      }

      await ReviewActivity.deleteMany({
        businessId: req.params.id,
      });

      res.json({
        success: true,
        message: "Business deleted successfully",
        data: business,
      });
    } catch (error) {
      console.error("Delete business error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to delete business.",
      });
    }
  }
);

// --------------------------------------------------
// CREATE REVIEW ACTIVITY - PUBLIC
// --------------------------------------------------

app.post(
  "/api/reviews/activity",
  async (req, res) => {
    try {
      const {
        businessId,
        event,
        answers,
        generatedReview,
      } = req.body;

      if (!businessId) {
        return res.status(400).json({
          success: false,
          message: "Business ID is required.",
        });
      }

      const business = await Business.findOne({
        id: businessId,
      });

      if (!business) {
        return res.status(404).json({
          success: false,
          message: "Business not found",
        });
      }

      const allowedEvents = [
        "started",
        "generated",
        "copied",
        "google_opened",
      ];

      if (!allowedEvents.includes(event)) {
        return res.status(400).json({
          success: false,
          message: "Invalid review activity event",
        });
      }

      const activity = await ReviewActivity.create({
        id: `REV_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        businessId,
        event,
        answers: Array.isArray(answers)
          ? answers
          : [],
        generatedReview: generatedReview || "",
        createdAt: new Date().toISOString(),
      });

      if (event === "generated") {
        business.reviewsGenerated =
          Number(business.reviewsGenerated || 0) + 1;

        await business.save();
      }

      res.status(201).json({
        success: true,
        message: "Review activity recorded",
        data: activity,
        reviewsGenerated: business.reviewsGenerated,
      });
    } catch (error) {
      console.error("Create review activity error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to record review activity.",
      });
    }
  }
);

// --------------------------------------------------
// GET REVIEW ACTIVITIES - ADMIN ONLY
// --------------------------------------------------

app.get(
  "/api/reviews/activity",
  requireAuth,
  async (req, res) => {
    try {
      const filter = req.query.businessId
        ? {
            businessId: req.query.businessId,
          }
        : {};

      const data = await ReviewActivity.find(
        filter
      ).sort({
        createdAt: -1,
      });

      res.json({
        success: true,
        data,
        count: data.length,
      });
    } catch (error) {
      console.error("Get review activity error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve review activity.",
      });
    }
  }
);

// --------------------------------------------------
// GET REVIEW STATISTICS - ADMIN ONLY
// --------------------------------------------------

app.get(
  "/api/reviews/statistics",
  requireAuth,
  async (req, res) => {
    try {
      const counts = await ReviewActivity.aggregate([
        {
          $group: {
            _id: "$event",
            count: {
              $sum: 1,
            },
          },
        },
      ]);

      const data = {
        started: 0,
        generated: 0,
        copied: 0,
        googleOpened: 0,
      };

      counts.forEach((item) => {
        if (item._id === "started") {
          data.started = item.count;
        }

        if (item._id === "generated") {
          data.generated = item.count;
        }

        if (item._id === "copied") {
          data.copied = item.count;
        }

        if (item._id === "google_opened") {
          data.googleOpened = item.count;
        }
      });

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error("Review statistics error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve review statistics.",
      });
    }
  }
);

// --------------------------------------------------
// START SERVER AFTER DATABASE CONNECTION
// --------------------------------------------------

async function startServer() {
  try {
    await mongoose.connect(
      MONGODB_URI
    );

    console.log(
      "MongoDB connected successfully"
    );

    console.log(
      "Free local question generation enabled. No OpenAI API credits required."
    );

    app.listen(
      PORT,
      process.env.HOST || "127.0.0.1",
      () => {
        console.log(
          `Server running on http://localhost:${PORT}`
        );

        console.log(
          `Admin login configured for: ${ADMIN_EMAIL}`
        );
      }
    );
  } catch (error) {
    console.error(
      "MongoDB connection failed:"
    );

    console.error(
      error.message
    );

    process.exit(1);
  }
}

startServer();