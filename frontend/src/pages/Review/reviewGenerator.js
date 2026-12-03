const CATEGORY_PROFILES = {
    "restaurants & food": { experience: "dining experience", focus: "dining experience" },
    healthcare: { experience: "healthcare visit", focus: "care and support" },
    "pgs & stays": { experience: "stay", focus: "accommodation" },
    "beauty & wellness": { experience: "beauty and wellness experience", focus: "treatment and service" },
    "travel & tourism": { experience: "travel experience", focus: "travel arrangements" },
    "home & furniture": { experience: "home and furniture experience", focus: "products and home services" },
    "glass & aluminium": { experience: "glass and aluminium service experience", focus: "products and installation work" },
    automotive: { experience: "automotive experience", focus: "vehicle-related service" },
    education: { experience: "learning experience", focus: "teaching and learning" },
    fitness: { experience: "fitness experience", focus: "training and fitness facilities" },
    shopping: { experience: "shopping experience", focus: "products and shopping service" },
    "professional services": { experience: "professional service experience", focus: "professional support" },
    "events & photography": { experience: "event experience", focus: "event and photography services" },
    "packers & movers": { experience: "moving experience", focus: "packing and moving service" },
    "real estate": { experience: "property service experience", focus: "property assistance" },
    "repair & maintenance": { experience: "repair service experience", focus: "repair and maintenance work" },
  };
  
  const normalize = (value) => String(value || "").trim().toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
  
  const getExperienceLabel = (business) => {
    const category = normalize(business?.category);
    const type = normalize(business?.businessType || business?.type);
    const specialization = normalize(business?.specialization);
    const profile = `${category} ${type} ${specialization}`;
  
    if (/lawyer|advocate|law firm|legal/.test(profile)) return "legal consultation experience";
    if (/chartered accountant|\bca\b|tax consultant|auditor|accounting/.test(profile)) return "accounting and tax service experience";
    if (/showroom/.test(type) && /automotive/.test(category)) return "vehicle showroom experience";
    if (/showroom/.test(type)) return "showroom experience";
  
    const categoryKey = Object.keys(CATEGORY_PROFILES).find((key) => normalize(key) === category);
    if (categoryKey) return CATEGORY_PROFILES[categoryKey].experience;
  
    if (type) return `${business.businessType || business.type} experience`;
    if (business?.category) return `${business.category} experience`;
    return "experience";
  };
  
  // Extract only the subject actually mentioned in the saved question. This
  // prevents a showroom review from receiving accommodation, gym or legal text.
  const getQuestionFocus = (question, business) => {
    const text = String(typeof question === "string" ? question : question?.question || "").toLowerCase();
    const profile = `${normalize(business?.category)} ${normalize(business?.businessType)} ${normalize(business?.specialization)}`;
  
    if (/recommend|return|visit again|use .* again|choose .* again/.test(text)) return "recommendation";
    if (/checkout/.test(text)) return "checkout process";
    if (/professional services/.test(profile) && /lawyer|advocate|legal|case|court|litigation/.test(text)) return "legal advice and consultation";
    if (/packers|movers|relocation/.test(profile) && /packed|packing|belongings|moving|relocation|shifting|loading|unloading/.test(text)) return "packing, handling and moving arrangements";
    if (/repair|maintenance/.test(profile) && /technician|repair|maintenance|fault|problem|servicing|service visit/.test(text)) return "technician support and repair work";
    if (/travel|tourism/.test(profile) && /travel|trip|tour|itinerary|journey|pickup|drop.?off|transport/.test(text)) return "travel arrangements and trip coordination";
    if (/invoice|billing|bill|payment|charges?|fees?|deposit|rent|price|pricing|cost|budget/.test(text)) return "pricing and charges";
    if (/parking|park(?:ing)? space/.test(text)) return "parking arrangements";
    if (/delivery|delivered|shipping|dispatch|pickup|drop.?off/.test(text)) return "delivery arrangements";
    if (/booking|book(?:ing)?|reservation|appointment|registration|check.?in|check.?out|schedule/.test(text)) return "booking and appointment arrangements";
    if (/\broom\b|\bbed\b|mattress|cupboard|washroom|hostel|accommodation|housekeeping|common area|kitchen/.test(text)) return "room conditions and accommodation facilities";
    if (/food|meal|dish|taste|flavou?r|menu|portion|ingredient|drink|beverage|catering/.test(text)) return "food quality and dining arrangements";
    if (/trainer|coach/.test(text) && /fitness|gym|yoga|sports|training/.test(profile)) return "trainer support and guidance";
    if (/training|workout|exercise|fitness|gym|yoga|class|equipment/.test(text) && /fitness|gym|yoga|sports|training/.test(profile)) return "training sessions and fitness facilities";
    if (/teacher|instructor|class|course|lesson|curriculum|student|learning|academic/.test(text)) return "teaching and learning support";
    if (/doctor|dentist|medical|patient|treatment|diagnosis|clinic|hospital|health/.test(text)) return "medical care and patient support";
    if (/glass|aluminium|aluminum|upvc|mirror|fitting|installation|fabrication/.test(text)) return "glass or aluminium products and installation";
    if (/vehicle|\bcar\b|\bbike\b|automobile|engine|tyre|tire|battery|workshop|servicing/.test(text)) return "vehicle service and workmanship";
    if (/photograph|photo|video|camera|event|wedding|decoration|venue|sound|lighting/.test(text)) return "event arrangements and photography service";
    if (/packing|packed|belongings|moving|relocation|shifting|loading|unloading/.test(text)) return "packing, handling and moving arrangements";
    if (/property|house|apartment|flat|site visit|builder|construction|listing|real estate/.test(text)) return "property information and assistance";
    if (/\bshowroom\b/.test(text)) return /model|vehicle|car|bike/.test(text) ? "available models and showroom displays" : "showroom layout and product displays";
    if (/option|selection|product range|range of products/.test(text)) return "available product options and selection";
    if (/furniture|sofa|wardrobe|curtain|mattress|interior|decor|material|finish|product|model|item|display/.test(text)) return "product quality, selection and finish";
   // Apply beauty-related wording only to actual beauty businesses.
if (
  /beauty|wellness|salon|spa/.test(profile) &&
  /stylist|hair|skin|facial|massage|salon|spa|nail|makeup|beauty/.test(text)
) {
  return "beauty treatment and salon service";
}
    if (/clean|cleanliness|hygiene|sanit|tidy|neat|maintenance|maintained|upkeep/.test(text)) return "cleanliness and upkeep";
    if (/safe|safety|secure|security|guard|privacy/.test(text)) return "safety and security arrangements";
    if (/staff|employee|team|waiter|manager|reception|front desk|helpful|friendly|polite|professional/.test(text)) return "staff assistance and customer service";
    if (/communicat|explained|explanation|information|response|update|question|guidance|advice/.test(text)) return "communication and information provided";
    if (/location|located|access|accessible|near|distance|transport/.test(text)) return "location and accessibility";
    if (/facility|facilities|amenity|amenities|wifi|wi.?fi|internet|lift|elevator|pool|workspace/.test(text)) return "available facilities and amenities";
    if (/quality|standard|durability|performance|result|workmanship/.test(text)) return "quality of the products or work";
  
    // The fallback is deliberately tied to the configured business rather than
    // selecting an unrelated industry-specific phrase.
    const type = String(business?.businessType || business?.category || "business").trim().toLowerCase();
    return `${type} service and overall experience`;
  };
  
  const sentimentFor = (answer) => {
    const score = Number(answer?.score);
    if (Number.isFinite(score)) return score >= 4 ? "positive" : score <= 2 ? "negative" : "neutral";
    const text = String(answer?.text || answer?.selectedOption || "").toLowerCase();
    if (/excellent|very good|very satisfied|helpful|easy|likely|yes|good|clean|clear/.test(text)) return "positive";
    if (/poor|very poor|not satisfied|difficult|unlikely|no|bad|disappointed/.test(text)) return "negative";
    return "neutral";
  };
  
  
const pickRandom = (items) =>
    items[Math.floor(Math.random() * items.length)];
  
  const normalizeReview = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  
  const shuffle = (items) => {
    const result = [...items];
  
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
  
    return result;
  };
  
  const getStoredReviews = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  };
  
  const saveStoredReview = (key, review) => {
    try {
      const reviews = getStoredReviews(key);
      reviews.push(normalizeReview(review));
      localStorage.setItem(key, JSON.stringify([...new Set(reviews)]));
    } catch (error) {
      console.warn("Could not save generated review history:", error);
    }
  };
  
  const OPENINGS = {
    positive: [
      "I had a very positive experience at BUSINESS.",
      "My overall experience at BUSINESS was excellent.",
      "I was genuinely pleased with my experience at BUSINESS.",
      "I had a really good experience with BUSINESS.",
      "Overall, I am happy with my experience at BUSINESS.",
      "BUSINESS left me with a positive impression.",
      "I enjoyed my overall experience at BUSINESS.",
      "My experience with BUSINESS was very satisfying.",
      "I was impressed with my overall experience at BUSINESS.",
      "I am glad I chose BUSINESS for this experience.",
    ],
    neutral: [
      "My overall experience at BUSINESS was satisfactory.",
      "I had a reasonable experience at BUSINESS.",
      "My experience at BUSINESS was fairly average.",
      "Overall, the experience at BUSINESS was acceptable.",
      "I found my experience at BUSINESS satisfactory.",
    ],
    negative: [
      "My experience at BUSINESS could have been better.",
      "I was not fully satisfied with my experience at BUSINESS.",
      "Overall, my experience at BUSINESS was disappointing.",
      "I expected a better experience from BUSINESS.",
      "There were several aspects of my experience at BUSINESS that could improve.",
    ],
  };
  
  const DETAIL_LEADS = {
    positive: [
      "I appreciated the",
      "I was pleased with the",
      "I was happy with the",
      "I particularly liked the",
      "I was impressed by the",
      "I had a good experience with the",
      "One thing I liked was the",
      "I found the",
      "The",
      "I was satisfied with the",
    ],
    neutral: [
      "I found the",
      "I felt the",
      "The",
      "Overall, the",
      "I thought the",
      "My experience with the",
      "I found that the",
    ],
    negative: [
      "I felt the",
      "I was disappointed with the",
      "I was not satisfied with the",
      "I thought the",
      "The",
      "I expected better from the",
      "There was room to improve the",
    ],
  };
  
  const DETAIL_ENDINGS = {
    positive: [
      "was very good.",
      "was handled well.",
      "met my expectations.",
      "made the experience enjoyable.",
      "was a positive part of my experience.",
      "was something I was happy with.",
    ],
    neutral: [
      "was satisfactory overall.",
      "was acceptable for my needs.",
      "was reasonably good.",
      "was fine, although there is room for improvement.",
    ],
    negative: [
      "could have been better.",
      "did not meet my expectations.",
      "needs more attention.",
      "was not as good as I expected.",
      "would benefit from improvement.",
    ],
  };
  
  const buildDetailSentence = (focus, sentiment) => {
    const lead = pickRandom(DETAIL_LEADS[sentiment]);
    const ending = pickRandom(DETAIL_ENDINGS[sentiment]);
  
    return `${lead} ${focus} ${ending}`;
  };
  
  const buildClosing = (businessName, sentiment) => {
    const closings = {
      positive: [
        `I would happily recommend ${businessName} to others.`,
        `I would consider visiting ${businessName} again.`,
        `I would be glad to recommend ${businessName}.`,
        `I would be happy to choose ${businessName} again.`,
        `I can see myself recommending ${businessName} to others.`,
      ],
      neutral: [
        `I would consider returning to ${businessName}.`,
        `There is some room for improvement, but I would keep ${businessName} in mind.`,
        `My decision to return would depend on my future needs.`,
      ],
      negative: [
        `I hope ${businessName} improves these areas for future customers.`,
        `I would like to see a better experience on my next visit.`,
        `I would hesitate to recommend ${businessName} at this point.`,
      ],
    };
  
    return pickRandom(closings[sentiment]);
  };
  
  export const buildLocalReview = ({
    business,
    answers = [],
    generationNumber = 0,
  }) => {
    if (!business || !answers.length) return "";
  
    const businessName = String(business.name || "the business").trim();
  
    const sentiments = answers.map(sentimentFor);
    const positives = sentiments.filter((value) => value === "positive").length;
    const negatives = sentiments.filter((value) => value === "negative").length;
  
    const overall =
      positives > negatives
        ? "positive"
        : negatives > positives
          ? "negative"
          : "neutral";
  
    // A separate history is maintained for each business and exact answer set.
    const answerSignature = answers
      .map((answer) =>
        [
          normalizeReview(answer.question),
          normalizeReview(answer.text),
          answer.score ?? "",
        ].join("|")
      )
      .join("::");
  
    const businessKey = normalizeReview(
      business.id || business._id || businessName
    );
  
    const combinationKey =
      `reviewqr_combination_${businessKey}_${answerSignature}`;
  
    // Also check the existing per-review-page history.
    let pageHistoryKey = "";
  
    if (typeof window !== "undefined") {
      pageHistoryKey =
        `reviewqr_used_reviews_${window.location.pathname}`;
    }
  
    const usedCombinationReviews = new Set(
      getStoredReviews(combinationKey)
    );
  
    const usedPageReviews = new Set(
      pageHistoryKey ? getStoredReviews(pageHistoryKey) : []
    );
  
    const usedFocus = new Set();
  
    const details = answers.slice(0, 4).map((answer) => {
      const focus = getQuestionFocus(answer.question, business);
  
      if (focus === "recommendation") return null;
  
      const focusKey = normalizeReview(focus);
  
      if (usedFocus.has(focusKey)) return null;
  
      usedFocus.add(focusKey);
  
      return {
        focus,
        sentiment: sentimentFor(answer),
      };
    }).filter(Boolean);
  
    // Try many combinations until an unused complete review is found.
    for (let attempt = 0; attempt < 1500; attempt++) {
      const opening = pickRandom(OPENINGS[overall])
        .replace("BUSINESS", businessName);
  
      const detailSentences = details.map(({ focus, sentiment }) =>
        buildDetailSentence(focus, sentiment)
      );
  
      const orderedDetails = shuffle(detailSentences);
  
      const recommendationAnswer = answers.find((answer) =>
        /recommend|return|visit again|use .* again|choose .* again/i.test(
          answer.question || ""
        )
      );
  
      const closing = recommendationAnswer
        ? buildClosing(businessName, sentimentFor(recommendationAnswer))
        : "";
  
      const review = [
        opening,
        ...orderedDetails,
        closing,
      ]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
  
      const reviewKey = normalizeReview(review);
  
      if (
        reviewKey &&
        !usedCombinationReviews.has(reviewKey) &&
        !usedPageReviews.has(reviewKey)
      ) {
        saveStoredReview(combinationKey, review);
  
        return review;
      }
    }
  
    // Do not silently return an identical review when the available
    // variations have been exhausted.
    return "";
  };
  