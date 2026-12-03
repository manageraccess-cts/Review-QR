import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import Icon from "../../../components/Icon";
import { useBusiness } from "../../../context/BusinessContext";
import { useQuestion } from "../../../context/QuestionContext";
import { generateQuestions } from "../../../services/api";
import "./CreateBusiness.css";


const CATEGORY_CONFIG = {
  "Restaurants & Food": {
    types: [
      "Restaurant",
      "Cafe",
      "Bakery",
      "Fast Food Restaurant",
      "Cloud Kitchen",
      "Food Truck",
      "Catering Service",
      "Sweet Shop",
      "Juice Shop",
      "Ice Cream Shop",
      "Pizzeria",
      "Food Manufacturer",
      "Tiffin Service",
      "Canteen",
      "Tea Shop",
      "Dessert Shop",
    ],
    specializations: [
      "Vegetarian",
      "Non-Vegetarian",
      "Vegetarian & Non-Vegetarian",
      "Fine Dining",
      "Casual Dining",
      "South Indian",
      "North Indian",
      "Chinese",
      "Continental",
      "Bakery & Cakes",
      "General",
    ],
  },

  Healthcare: {
    types: [
      "Doctor",
      "Clinic",
      "Multi-Speciality Clinic",
      "Hospital",
      "Dental Clinic",
      "Diagnostic Center",
      "Pathology Lab",
      "Pharmacy",
      "Physiotherapy Center",
      "Eye Clinic",
      "Skin Clinic",
      "Maternity Clinic",
      "Veterinary Clinic",
      "Nursing Home",
      "Medical Center",
    ],
    specializations: [
      "General Physician",
      "Dentist",
      "Dermatologist",
      "Pediatrician",
      "Cardiologist",
      "Orthopedic",
      "Gynecologist",
      "ENT",
      "Ophthalmologist",
      "Physiotherapy",
      "Veterinary",
      "Other",
    ],
  },

  "PGs & Stays": {
    types: [
      "Hotel",
      "Resort",
      "Homestay",
      "Guest House",
      "Service Apartment",
      "Gents PG",
      "Ladies PG",
      "Boys PG",
      "Girls PG",
      "Co-Living",
      "Student PG",
      "Hostel",
      "Working Professionals PG",
      "Luxury Accommodation",
      "Budget Accommodation",
    ],
    specializations: [
      "Budget",
      "Business",
      "Luxury",
      "Family",
      "Student",
      "Working Professionals",
      "Men",
      "Women",
      "Short Stay",
      "Long Stay",
      "General",
    ],
  },

  "Beauty & Wellness": {
    types: [
      "Salon",
      "Beauty Parlour",
      "Unisex Salon",
      "Men's Salon",
      "Women's Salon",
      "Spa",
      "Skin Clinic",
      "Wellness Center",
      "Nail Studio",
      "Hair Studio",
      "Bridal Makeup Studio",
      "Tattoo Studio",
      "Makeup Artist",
    ],
    specializations: [
      "Hair",
      "Skin",
      "Nails",
      "Massage",
      "Bridal",
      "Makeup",
      "Hair Styling",
      "Facial",
      "General",
    ],
  },

  "Travel & Tourism": {
    types: [
      "Travel Agency",
      "Tour Operator",
      "Taxi Service",
      "Car Rental",
      "Bike Rental",
      "Tour Guide",
      "Travel Consultant",
      "Holiday Planner",
      "Bus Rental",
      "Airport Transfer Service",
      "Adventure Tour Operator",
      "Cruise Booking Agency",
    ],
    specializations: [
      "Domestic Travel",
      "International Travel",
      "Adventure",
      "Pilgrimage",
      "Family Tours",
      "Corporate Travel",
      "Honeymoon Packages",
      "Group Tours",
      "General",
    ],
  },

  "Home & Furniture": {
    types: [
      "Furniture Store",
      "Furniture Manufacturer",
      "Interior Designer",
      "Interior Design Studio",
      "Home Decor Store",
      "Home Furnishing Store",
      "Mattress Store",
      "Modular Kitchen Store",
      "Wardrobe Manufacturer",
      "Sofa Manufacturer",
      "Curtain Store",
      "Wallpaper Store",
      "Flooring Store",
      "Lighting Store",
      "Hardware Store",
      "Kitchen & Bath Store",
    ],
    specializations: [
      "Sofa",
      "Beds",
      "Dining",
      "Wardrobes",
      "Curtains",
      "Wallpaper",
      "Flooring",
      "Modular Kitchen",
      "Home Decor",
      "Interior Design",
      "Mattresses",
      "General",
    ],
  },

  "Glass & Aluminium": {
    types: [
      "Glass Store",
      "Glass Manufacturer",
      "Glass Installer",
      "Glass Fabricator",
      "Aluminium & Glass",
      "Aluminium Fabricator",
      "UPVC Windows & Doors",
      "Shower Glass Installer",
      "Toughened Glass Supplier",
      "Mirror Shop",
      "Glass & Aluminium Contractor",
    ],
    specializations: [
      "Residential Glass",
      "Commercial Glass",
      "Shower Glass",
      "Office Glass",
      "Toughened Glass",
      "Decorative Glass",
      "Mirrors",
      "Aluminium Windows",
      "Glass Partitions",
      "General",
    ],
  },

  Automotive: {
    types: [
      "Car Service Center",
      "Bike Service Center",
      "Car Repair Shop",
      "Bike Repair Shop",
      "Car Dealer",
      "Bike Dealer",
      "Used Car Dealer",
      "Used Bike Dealer",
      "Car Wash",
      "Bike Wash",
      "Car Detailing Center",
      "Tyre Shop",
      "Battery Shop",
      "Automobile Spare Parts Store",
      "Car Accessories Store",
      "Driving School",
      "EV Service Center",
    ],
    specializations: [
      "General Service",
      "Repair",
      "Body Work",
      "Accessories",
      "Electric Vehicles",
      "Tyres",
      "Battery",
      "Washing & Detailing",
      "General",
    ],
  },

  Education: {
    types: [
      "School",
      "College",
      "University",
      "Coaching Center",
      "Tuition Center",
      "Training Institute",
      "Computer Training Institute",
      "Language Institute",
      "Online Course Provider",
      "Preschool",
      "Daycare Center",
      "Music Academy",
      "Dance Academy",
      "Art School",
      "Competitive Exam Institute",
      "Vocational Training Center",
    ],
    specializations: [
      "Computer Science",
      "Engineering",
      "Medical",
      "Competitive Exams",
      "School Education",
      "Professional Training",
      "Programming",
      "Languages",
      "Arts",
      "General",
    ],
  },

  Fitness: {
    types: [
      "Gym",
      "Yoga Center",
      "Fitness Studio",
      "Zumba Center",
      "Sports Academy",
      "Personal Training Studio",
      "CrossFit Center",
      "Pilates Studio",
      "Martial Arts Academy",
      "Dance Fitness Studio",
      "Swimming Academy",
      "Fitness & Nutrition Center",
    ],
    specializations: [
      "Strength Training",
      "Yoga",
      "Weight Loss",
      "CrossFit",
      "Dance Fitness",
      "Sports Training",
      "Personal Training",
      "Pilates",
      "General",
    ],
  },

  Shopping: {
    types: [
      "Clothing Store",
      "Fashion Boutique",
      "Electronics Store",
      "Mobile Store",
      "Computer Store",
      "Grocery Store",
      "Supermarket",
      "Jewellery Store",
      "Footwear Store",
      "Watch Store",
      "Cosmetics Store",
      "Gift Shop",
      "Toy Store",
      "Book Store",
      "Stationery Store",
      "Optical Store",
      "Furniture Retail Store",
      "General Store",
    ],
    specializations: [
      "Men",
      "Women",
      "Kids",
      "Electronics",
      "Mobiles",
      "Grocery",
      "Jewellery",
      "Footwear",
      "Fashion",
      "Cosmetics",
      "General",
    ],
  },

  "Professional Services": {
    types: [
      "Chartered Accountant",
      "CA",
      "Lawyer",
      "Advocate",
      "Law Firm",
      "Legal Consultant",
      "Consultant",
      "Business Consultant",
      "IT Services",
      "Software Development Company",
      "Digital Marketing Agency",
      "SEO Agency",
      "Web Development Agency",
      "Financial Advisor",
      "Tax Consultant",
      "Company Secretary",
      "Auditor",
      "Architect",
      "HR Consultant",
      "Recruitment Agency",
      "Graphic Design Agency",
      "Management Consultant",
    ],
    specializations: [
      "Tax",
      "Legal",
      "Civil Law",
      "Criminal Law",
      "Corporate Law",
      "Family Law",
      "Property Law",
      "Technology",
      "Software Development",
      "Web Development",
      "Marketing",
      "SEO",
      "Finance",
      "Business Consulting",
      "Accounting",
      "General",
    ],
  },

  "Events & Photography": {
    types: [
      "Photographer",
      "Photography Studio",
      "Videographer",
      "Video Production Company",
      "Event Planner",
      "Wedding Planner",
      "Event Management Company",
      "Event Venue",
      "Wedding Photographer",
      "Candid Photographer",
      "Photo Studio",
      "Catering for Events",
      "Decoration Service",
      "DJ Service",
      "Sound & Lighting Service",
    ],
    specializations: [
      "Wedding",
      "Birthday",
      "Corporate",
      "Pre-Wedding",
      "Product Photography",
      "Maternity Photography",
      "Newborn Photography",
      "Event Photography",
      "Videography",
      "General",
    ],
  },

  "Packers & Movers": {
    types: [
      "Packers & Movers",
      "Local Movers",
      "Domestic Movers",
      "International Movers",
      "Relocation Service",
      "Office Relocation Service",
      "Household Shifting Service",
      "Commercial Shifting Service",
      "Vehicle Transport Service",
      "Storage & Warehousing",
      "Logistics Service",
    ],
    specializations: [
      "Local",
      "Domestic",
      "International",
      "Office Relocation",
      "House Shifting",
      "Vehicle Transport",
      "Storage",
      "Commercial Relocation",
      "General",
    ],
  },

  "Real Estate": {
    types: [
      "Real Estate Agent",
      "Real Estate Broker",
      "Builder",
      "Construction Company",
      "Property Management",
      "Real Estate Developer",
      "Property Consultant",
      "Rental Agency",
      "Commercial Property Dealer",
      "Residential Property Dealer",
      "Land Developer",
      "Property Investment Consultant",
    ],
    specializations: [
      "Residential",
      "Commercial",
      "Luxury",
      "Rental",
      "Buying",
      "Selling",
      "Property Management",
      "Land",
      "General",
    ],
  },

  "Repair & Maintenance": {
    types: [
      "Electrician",
      "Plumber",
      "AC Repair",
      "AC Installation Service",
      "Appliance Repair",
      "Refrigerator Repair",
      "Washing Machine Repair",
      "TV Repair",
      "Computer Repair",
      "Laptop Repair",
      "Mobile Repair",
      "RO Water Purifier Service",
      "Carpenter",
      "Painter",
      "Pest Control Service",
      "Cleaning Service",
      "Home Maintenance Service",
      "CCTV Installation Service",
      "Inverter Repair",
    ],
    specializations: [
      "Home",
      "Office",
      "Electronics",
      "Appliances",
      "Electrical",
      "Plumbing",
      "AC",
      "Computer & Laptop",
      "Mobile",
      "Cleaning",
      "General",
    ],
  },
};
const normalizeGeneratedQuestions = (response) => {
  // Support the common response shapes returned by the existing API helper.
  const raw =
    response?.data?.data?.questions ||
    response?.data?.questions ||
    response?.questions ||
    response?.output?.questions ||
    [];

  if (!Array.isArray(raw) || raw.length !== 30) {
    throw new Error("OpenAI must generate exactly 30 questions.");
  }

  const expectedScores = [5, 4, 2, 1];
  const seenQuestions = new Set();

  return raw.map((item, questionIndex) => {
    const question = String(item?.question || item?.text || "").trim();
    if (!question) {
      throw new Error(`Question ${questionIndex + 1} is empty.`);
    }

    const normalizedQuestion = question.toLowerCase().replace(/\s+/g, " ");
    if (seenQuestions.has(normalizedQuestion)) {
      throw new Error(`OpenAI generated a duplicate question at position ${questionIndex + 1}.`);
    }
    seenQuestions.add(normalizedQuestion);

    if (!Array.isArray(item?.options) || item.options.length !== 4) {
      throw new Error(`Question ${questionIndex + 1} must contain exactly four options.`);
    }

    const options = item.options.map((option, optionIndex) => {
      const text = String(option?.text || option?.label || option?.value || "").trim();
      const emoji = String(option?.emoji || "").trim();
      const score = Number(option?.score);

      if (!text) {
        throw new Error(`Option ${optionIndex + 1} of question ${questionIndex + 1} has no text.`);
      }
      if (!emoji) {
        throw new Error(`Option ${optionIndex + 1} of question ${questionIndex + 1} has no emoji.`);
      }
      if (!Number.isFinite(score) || score !== expectedScores[optionIndex]) {
        throw new Error(`Question ${questionIndex + 1} options must be ordered with scores 5, 4, 2, 1.`);
      }

      return {
        id: option?.id || `AI_OPT_${questionIndex + 1}_${optionIndex + 1}`,
        text,
        emoji,
        score,
      };
    });

    if (new Set(options.map((option) => option.text.toLowerCase())).size !== 4) {
      throw new Error(`Question ${questionIndex + 1} contains duplicate answer options.`);
    }

    return {
      id: item?.id || `AI_Q_${Date.now()}_${questionIndex + 1}`,
      question: question.replace(/[?؟]+$/g, "").trim(),
      options,
      category: item?.category || "",
      businessType: item?.businessType || "",
      specialization: item?.specialization || "",
      status: item?.status || "Active",
      source: "OPENAI",
    };
  });
};
const CUSTOM_CATEGORY_CONFIG_KEY = "reviewqr_custom_category_config_v1";
const loadCustomCategoryConfig = () => {
  try {
    const saved = localStorage.getItem(
      CUSTOM_CATEGORY_CONFIG_KEY
    );
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return {};
    }
    return parsed;
  } catch (error) {
    console.warn(
      "Unable to load custom category configuration:",
      error
    );
    return {};
  }
};
const saveCustomCategoryConfig = (config) => {
  try {
    localStorage.setItem(
      CUSTOM_CATEGORY_CONFIG_KEY,
      JSON.stringify(config)
    );
  } catch (error) {
    console.warn(
      "Unable to save custom category configuration:",
      error
    );
  }
};
const mergeCategoryConfig = (baseConfig, customConfig) => {
  const merged = {};

  Object.entries(baseConfig || {}).forEach(([category, config]) => {
    merged[category] = {
      types: [...(config?.types || [])],
      specializations: [...(config?.specializations || [])],
      includeOther: [...(config?.types || []), ...(config?.specializations || [])].includes("Other"),
    };
  });

  const categoryAliases = {
    PG: "PGs & Stays",
    Glass: "Glass & Aluminium",
  };

  Object.entries(customConfig || {}).forEach(([originalCategory, config]) => {
    const category = categoryAliases[originalCategory] || originalCategory;
    const existing = merged[category] || {
      types: [],
      specializations: [],
      includeOther: false,
    };

    const uniqueValues = (values) => {
      const seen = new Set();
      return (Array.isArray(values) ? values : []).filter((value) => {
        const clean = String(value || "").trim();
        const normalized = clean.toLowerCase();
        if (!normalized || normalized === "other" || seen.has(normalized)) return false;
        seen.add(normalized);
        return true;
      });
    };

    const types = config?.managed
      ? uniqueValues(config.types)
      : uniqueValues([...(existing.types || []), ...(config?.types || [])]);

    const specializations = config?.managed
      ? uniqueValues(config.specializations)
      : uniqueValues([...(existing.specializations || []), ...(config?.specializations || [])]);

    const includeOther = typeof config?.includeOther === "boolean"
      ? config.includeOther
      : Boolean(existing.includeOther);

    merged[category] = {
      types: includeOther ? [...types, "Other"] : types,
      specializations: includeOther ? [...specializations, "Other"] : specializations,
      includeOther,
    };
  });

  Object.entries(merged).forEach(([category, config]) => {
    const includeOther = Boolean(config.includeOther);
    config.types = (config.types || []).filter((value) => value !== "Other");
    config.specializations = (config.specializations || []).filter((value) => value !== "Other");
    if (includeOther) {
      config.types.push("Other");
      config.specializations.push("Other");
    }
  });

  // Keep the existing legacy duplicate cleanup.
  merged["Home & Furniture"].types =
    (merged["Home & Furniture"]?.types || []).filter(
      (type) => String(type).trim().toLowerCase() !== "glass store"
    );

  return merged;
};

const CreateBusiness = ({
  onNavigate,
}) => {
  const {
    addBusiness,
    updateBusiness,
  } = useBusiness();
  const {
    questions,
  } = useQuestion();
  const [step, setStep] =
    useState(1);
  const [customSpecialization, setCustomSpecialization] =
    useState("");
  const [customCategoryConfig, setCustomCategoryConfig] =
    useState(() => loadCustomCategoryConfig());
  const [categoryManager, setCategoryManager] =
    useState({
      open: false,
      mode: "manage",
    });
  const [editingCategory, setEditingCategory] = useState("");
  const [categoryDraft, setCategoryDraft] = useState({
    types: [],
    specializations: [],
    includeOther: false,
  });
  const [managerTab, setManagerTab] = useState("categories");
  const [newCategoryName, setNewCategoryName] =
    useState("");
  const [newBusinessType, setNewBusinessType] =
    useState("");
  const [newSpecialization, setNewSpecialization] =
    useState("");
  const [formData, setFormData] =
    useState({
      name: "",
      category: "",
      businessType: "",
      specialization: "",
      googleReviewUrl: "",
      selectedQuestions: [],
    });
  const [errors, setErrors] =
    useState({});
  const [createdBusiness, setCreatedBusiness] =
    useState(null);
  const [isGeneratingQR, setIsGeneratingQR] =
    useState(false);
  const [qrGenerated, setQrGenerated] =
    useState(false);
  const [selectedQrTemplate, setSelectedQrTemplate] =
    useState("color");
  const [isQrUrlCopied, setIsQrUrlCopied] =
    useState(false);
  const [aiQuestions, setAiQuestions] =
    useState([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] =
    useState(false);
  const [questionsGenerated, setQuestionsGenerated] =
    useState(false);
  const allCategoryConfig = useMemo(
    () =>
      mergeCategoryConfig(
        CATEGORY_CONFIG,
        customCategoryConfig
      ),
    [customCategoryConfig]
  );
  const categoryConfig =
    allCategoryConfig[
    formData.category
    ] || {
      types: [],
      specializations: [],
    };
  const availableSpecializations =
    categoryConfig.specializations || [];
  const selectedSpecialization =
    formData.specialization === "Other"
      ? customSpecialization.trim() || "General"
      : formData.specialization || "General";
  const existingCategoryQuestions =
    useMemo(() => {
      if (
        !formData.category ||
        !Array.isArray(questions)
      ) {
        return [];
      }
      return questions.filter(
        (question) =>
          question.category ===
          formData.category &&
          question.status === "Active"
      );
    }, [
      questions,
      formData.category,
    ]);
    const displayedQuestions = aiQuestions;
  const selectedQuestionObjects = displayedQuestions;
  const [categoryManagerError, setCategoryManagerError] =
    useState("");
  const persistCategoryConfig = (nextConfig) => {
    setCustomCategoryConfig(nextConfig);
    saveCustomCategoryConfig(nextConfig);
  };

  const openCategoryManager = () => {
    setCategoryManager({ open: true, mode: "manage" });
    setManagerTab("categories");
    setEditingCategory("");
    setNewCategoryName("");
    setNewBusinessType("");
    setNewSpecialization("");
    setCategoryManagerError("");
    setCategoryDraft({ types: [], specializations: [], includeOther: false });
  };

  const closeCategoryManager = () => {
    setCategoryManager({ open: false, mode: "manage" });
    setEditingCategory("");
    setNewCategoryName("");
    setNewBusinessType("");
    setNewSpecialization("");
    setCategoryManagerError("");
  };

  const beginEditCategory = (category) => {
    const config = allCategoryConfig[category] || {};
    setEditingCategory(category);
    setCategoryDraft({
      types: (config.types || []).filter((value) => value !== "Other"),
      specializations: (config.specializations || []).filter((value) => value !== "Other"),
      includeOther: Boolean(config.includeOther),
    });
    setNewBusinessType("");
    setNewSpecialization("");
    setCategoryManagerError("");
    setManagerTab("options");
  };

  const addDraftValue = (field) => {
    const value = (field === "types" ? newBusinessType : newSpecialization).trim();
    if (!value) {
      setCategoryManagerError(`Please enter a ${field === "types" ? "business type" : "specialization"}.`);
      return;
    }
    const exists = categoryDraft[field].some(
      (item) => item.toLowerCase() === value.toLowerCase()
    );
    if (exists || value.toLowerCase() === "other") {
      setCategoryManagerError(`This ${field === "types" ? "business type" : "specialization"} already exists.`);
      return;
    }
    setCategoryDraft((current) => ({
      ...current,
      [field]: [...current[field], value],
    }));
    if (field === "types") setNewBusinessType("");
    else setNewSpecialization("");
    setCategoryManagerError("");
  };

  const removeDraftValue = (field, value) => {
    setCategoryDraft((current) => ({
      ...current,
      [field]: current[field].filter((item) => item !== value),
    }));
  };

  const getManagedSnapshot = (source = allCategoryConfig) =>
    Object.fromEntries(
      Object.entries(source).map(([category, config]) => [
        category,
        {
          types: (config.types || []).filter((value) => value !== "Other"),
          specializations: (config.specializations || []).filter((value) => value !== "Other"),
          includeOther: Boolean(config.includeOther),
          managed: true,
        },
      ])
    );

  const saveCategoryDraft = () => {
    const categoryName = editingCategory || newCategoryName.trim();
    if (!categoryName) {
      setCategoryManagerError("Please enter a category name.");
      return;
    }

    const duplicate = Object.keys(allCategoryConfig).some(
      (category) =>
        category.toLowerCase() === categoryName.toLowerCase() &&
        category !== editingCategory
    );
    if (duplicate) {
      setCategoryManagerError("This category already exists.");
      return;
    }

    if (
      !categoryDraft.types.length &&
      !categoryDraft.specializations.length &&
      !categoryDraft.includeOther
    ) {
      setCategoryManagerError("Add at least one business type or specialization.");
      return;
    }

    const snapshot = getManagedSnapshot();
    snapshot[categoryName] = {
      types: [...categoryDraft.types],
      specializations: [...categoryDraft.specializations],
      includeOther: Boolean(categoryDraft.includeOther),
      managed: true,
    };

    persistCategoryConfig(snapshot);

    if (!editingCategory) {
      setFormData((current) => ({
        ...current,
        category: categoryName,
        businessType: "",
        specialization: "",
        selectedQuestions: [],
      }));
      setAiQuestions([]);
      setQuestionsGenerated(false);
      setCustomSpecialization("");
    } else if (formData.category === editingCategory) {
      const updatedTypes = categoryDraft.types;
      const updatedSpecializations = categoryDraft.specializations;
      setFormData((current) => ({
        ...current,
        businessType: updatedTypes.includes(current.businessType) ? current.businessType : "",
        specialization: updatedSpecializations.includes(current.specialization) ||
          (categoryDraft.includeOther && current.specialization === "Other")
          ? current.specialization
          : "",
        selectedQuestions: [],
      }));
      setAiQuestions([]);
      setQuestionsGenerated(false);
    }

    setEditingCategory("");
    setNewCategoryName("");
    setCategoryDraft({ types: [], specializations: [], includeOther: false });
    setManagerTab("categories");
    setCategoryManagerError("");
  };

  const deleteCategory = (category) => {
    const confirmed = window.confirm(`Delete the "${category}" category and its business types and specializations?`);
    if (!confirmed) return;

    const snapshot = getManagedSnapshot();
    delete snapshot[category];
    persistCategoryConfig(snapshot);

    if (formData.category === category) {
      setFormData((current) => ({
        ...current,
        category: "",
        businessType: "",
        specialization: "",
        selectedQuestions: [],
      }));
      setAiQuestions([]);
      setQuestionsGenerated(false);
      setCustomSpecialization("");
    }
    if (editingCategory === category) {
      setEditingCategory("");
      setManagerTab("categories");
    }
  };

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;
    if (name === "category") {
      const nextCategoryConfig =
        allCategoryConfig[value] || {
          types: [],
          specializations: [],
        };
      const nextTypes =
        Array.isArray(nextCategoryConfig.types)
          ? nextCategoryConfig.types
          : [];
      const nextSpecializations =
        Array.isArray(nextCategoryConfig.specializations)
          ? nextCategoryConfig.specializations
          : [];
      setFormData(
        (current) => ({
          ...current,
          category: value,
          businessType:
            nextTypes.length === 1
              ? nextTypes[0]
              : "",
          specialization:
            nextSpecializations.length === 1
              ? nextSpecializations[0]
              : "",
          selectedQuestions: [],
        })
      );
      setAiQuestions([]);
      setCustomSpecialization("");
      setQuestionsGenerated(false);
    }
    else if (
      name === "businessType"
    ) {
      const currentCategoryConfig =
        allCategoryConfig[formData.category] || {
          types: [],
          specializations: [],
        };
      const nextSpecializations =
        Array.isArray(
          currentCategoryConfig.specializations
        )
          ? currentCategoryConfig.specializations
          : [];
      setFormData(
        (current) => ({
          ...current,
          businessType: value,
          specialization:
            nextSpecializations.length === 1
              ? nextSpecializations[0]
              : "",
          selectedQuestions: [],
        })
      );
      setAiQuestions([]);
      setCustomSpecialization("");
      setQuestionsGenerated(false);
    }
    else if (name === "specialization") {
      setFormData(
        (current) => ({
          ...current,
          specialization: value,
        })
      );
      if (value !== "Other") {
        setCustomSpecialization("");
      }
    }
    else {
      setFormData(
        (current) => ({
          ...current,
          [name]: value,
        })
      );
    }
    setErrors(
      (current) => ({
        ...current,
        [name]: "",
        questions: "",
      })
    );
  };
  const validateBusinessDetails =
    () => {
      const newErrors = {};
      if (
        !formData.name.trim()
      ) {
        newErrors.name =
          "Business name is required.";
      }
      if (!formData.category) {
        newErrors.category =
          "Please select a category.";
      }
      if (
        !formData.businessType
      ) {
        newErrors.businessType =
          "Please select a business type.";
      }
      if (
        !formData.googleReviewUrl.trim()
      ) {
        newErrors.googleReviewUrl =
          "Google Review URL is required.";
      }
      setErrors(newErrors);
      return (
        Object.keys(
          newErrors
        ).length === 0
      );
    };
  const generateAIQuestions = async () => {
    if (!formData.category || !formData.businessType) {
      setErrors((current) => ({
        ...current,
        questions: "Please select a category and business type before generating questions.",
      }));
      return false;
    }

    setIsGeneratingQuestions(true);
    setAiQuestions([]);
    setQuestionsGenerated(false);
    setFormData((current) => ({
      ...current,
      selectedQuestions: [],
    }));
    setErrors((current) => ({
      ...current,
      questions: "",
    }));

    try {
      const businessContext = {
        category: formData.category.trim(),
        businessType: formData.businessType.trim(),
        specialization: selectedSpecialization.trim(),
        businessName: formData.name.trim(),
      };

      const instruction = `Generate exactly 30 original customer-feedback questions for this specific business.

BUSINESS DETAILS:
Business name: ${businessContext.businessName}
Category: ${businessContext.category}
Business type: ${businessContext.businessType}
Specialization: ${businessContext.specialization}

STRICT REQUIREMENTS:
1. Every question must be directly relevant to this exact business category, business type, and specialization. Do not use generic questions that could belong to an unrelated business.
2. Generate exactly four answer options for every question.
3. Order each question's options from most positive to most negative.
4. Every option must include its own text, a relevant emoji, and a numeric score attached to that option. The scores in displayed order must be 5, 4, 2, 1.
5. Option wording, emoji, and score must describe the same sentiment.
6. Avoid duplicate or near-duplicate questions.
7. Return structured JSON only, with a top-level questions array. Each question must contain question and options; each option must contain text, emoji, and score.
8. Do not return explanations, markdown fences, or any extra text.`;

      const response = await generateQuestions({
        ...businessContext,
        questionContext: {
          ...businessContext,
          instruction,
        },
        instruction,
        count: 30,
        optionsPerQuestion: 4,
      });

      if (response?.success === false || response?.data?.success === false) {
        throw new Error(
          response?.message ||
          response?.data?.message ||
          "OpenAI could not generate the questions. Please try again."
        );
      }

      const generated = normalizeGeneratedQuestions(response);

      setAiQuestions(generated);
      setQuestionsGenerated(true);
      setFormData((current) => ({
        ...current,
        selectedQuestions: [],
      }));

      return true;
    } catch (error) {
      console.error("OpenAI question generation failed:", error);
      setAiQuestions([]);
      setQuestionsGenerated(false);
      setErrors((current) => ({
        ...current,
        questions:
          error?.message ||
          "Unable to generate questions using OpenAI. Please try again.",
      }));
      return false;
    } finally {
      setIsGeneratingQuestions(false);
    }
  };
  const handleContinue =
    async () => {
      if (step === 1) {
        if (
          !validateBusinessDetails()
        ) {
          return;
        }
        setErrors({});
        const generatedSuccessfully = await generateAIQuestions();
        if (generatedSuccessfully) {
          setStep(3);
        }
        return;
      }
      await handleGenerateQR();
    };
  const handleQuestionToggle = (
    questionId
  ) => {
    setFormData(
      (current) => {
        const selected =
          current.selectedQuestions || [];
        if (
          selected.includes(
            questionId
          )
        ) {
          return {
            ...current,
            selectedQuestions:
              selected.filter(
                (id) =>
                  id !== questionId
              ),
          };
        }
        return {
          ...current,
          selectedQuestions: [
            ...selected,
            questionId,
          ],
        };
      }
    );
    setErrors((current) => ({
      ...current,
      questions: "",
    }));
  };
  const handleBack = () => {
    if (step === 1) {
      onNavigate("businesses");
      return;
    }
    setErrors({});
    setStep(1);
  };
  const handleGenerateQR =
    async () => {
      if (!Array.isArray(aiQuestions) || aiQuestions.length !== 30) {
        setErrors({
          submit:
            "Exactly 30 generated questions are required. Please go back and generate the questions again.",
        });

        return;
      }

      setErrors({});
      setIsGeneratingQR(true);
      setQrGenerated(false);

      try {
        const business =
          await addBusiness({
            name:
              formData.name.trim(),

            category:
              formData.category,

            businessType:
              formData.businessType,

            specialization:
              selectedSpecialization,

            phone:
              formData.phone?.trim?.() ||
              "",

            address:
              formData.address?.trim?.() ||
              "",

            googleReviewUrl:
              formData.googleReviewUrl.trim(),

            selectedQuestions:
              aiQuestions,

            status:
              "Active",

            qrStatus:
              "Generating",
          });

        setCreatedBusiness(
          business
        );

        /*
         * QR generation is complete.
         * Update the business status from
         * "Generating" to "Generated".
         */
        try {
          const generatedBusiness =
            await updateBusiness(
              business.id,
              {
                qrStatus:
                  "Generated",
              }
            );

          setCreatedBusiness(
            generatedBusiness?.data ||
            generatedBusiness ||
            business
          );
        } catch (updateError) {
          console.error(
            "Failed to update QR status:",
            updateError
          );
        }

        setQrGenerated(
          true
        );

      } catch (error) {
        console.error(
          "Business creation failed:",
          error
        );

        setErrors({
          submit:
            error.message ||
            "Unable to create business. Please try again.",
        });
      } finally {
        setIsGeneratingQR(false);
      }
    };
  const qrUrl =
    createdBusiness
      ? `${window.location.origin}/r/${createdBusiness.id}`
      : "";
  const copyQrUrl =
    async () => {

      if (!qrUrl) {
        return;
      }
      try {
        await navigator.clipboard.writeText(
          qrUrl
        );
        setIsQrUrlCopied(true);
        setTimeout(
          () =>
            setIsQrUrlCopied(false),
          2000
        );
      } catch (error) {
        console.error(
          "Failed to copy QR URL:",
          error
        );
      }
    };
  const downloadQR = async () => {
    const svg = document.getElementById("reviewqr-generated");
    const preview = document.querySelector(".qr-template-preview");
    if (!svg || !preview || !createdBusiness) return;

    const templateFiles = {
      color: "/qr-template-color.png",
      black: "/qr-template-black.png",
      wave: "/qr-template-wave.png",
    };

    let svgUrl;

    try {
      const templateImage = new Image();
      templateImage.crossOrigin = "anonymous";
      templateImage.src = templateFiles[selectedQrTemplate];

      await new Promise((resolve, reject) => {
        templateImage.onload = resolve;
        templateImage.onerror = () =>
          reject(new Error(`Could not load ${templateFiles[selectedQrTemplate]}. Make sure the image is in frontend/public.`));
      });

      const svgSource = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgSource], {
        type: "image/svg+xml;charset=utf-8",
      });
      svgUrl = URL.createObjectURL(svgBlob);

      const qrImage = new Image();
      qrImage.src = svgUrl;
      await new Promise((resolve, reject) => {
        qrImage.onload = resolve;
        qrImage.onerror = reject;
      });

      // Export at the exact aspect ratio of the template image.
      const canvas = document.createElement("canvas");
      canvas.width = templateImage.naturalWidth;
      canvas.height = templateImage.naturalHeight;

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not supported in this browser.");

      context.drawImage(templateImage, 0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;
      const centerX = w / 2;
      const isBlackTemplate = selectedQrTemplate === "black";
      const isWaveTemplate = selectedQrTemplate === "wave";

      // Match the preview's heading placement and preserve all text.
      context.save();
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = isWaveTemplate ? "#202a3a" : "#ffffff";
      context.shadowColor = isWaveTemplate
        ? "rgba(255,255,255,0)"
        : "rgba(0,0,0,0.65)";
      context.shadowBlur = Math.max(2, w * 0.003);
      context.shadowOffsetY = 1;
      context.font = `800 ${Math.round(w * 0.045)}px Arial, sans-serif`;
      context.fillText("REVIEW US ON", centerX, h * 0.101);
      context.restore();

      // Draw the Google wordmark in its six official letter colours.
      context.save();
      context.textBaseline = "middle";
      context.font = `700 ${Math.round(w * 0.075)}px Arial, sans-serif`;
      context.textAlign = "left";
      context.shadowColor = "transparent";
      const googleLetters = [
        ["G", "#4285F4"],
        ["o", "#EA4335"],
        ["o", "#FBBC05"],
        ["g", "#4285F4"],
        ["l", "#34A853"],
        ["e", "#EA4335"],
      ];
      const letterWidths = googleLetters.map(([letter]) =>
        context.measureText(letter).width
      );
      const totalGoogleWidth = letterWidths.reduce((sum, width) => sum + width, 0);
      let letterX = centerX - totalGoogleWidth / 2;
      googleLetters.forEach(([letter, color], index) => {
        context.fillStyle = color;
        context.fillText(letter, letterX, h * 0.145);
        letterX += letterWidths[index];
      });
      context.restore();

      // Place the business name below the QR frame, matching each template.
      context.save();
      context.textAlign = "center";
      context.textBaseline = "middle";

      const businessName = String(createdBusiness.name || "Business");
      const maxNameWidth = w * 0.88;
      let nameFontSize = Math.round(w * 0.026);
      context.font = `800 ${nameFontSize}px Arial, sans-serif`;

      while (
        context.measureText(businessName).width > maxNameWidth &&
        nameFontSize > 12
      ) {
        nameFontSize -= 1;
        context.font = `800 ${nameFontSize}px Arial, sans-serif`;
      }

      const businessNameY = isWaveTemplate
        ? h * 0.765
        : isBlackTemplate
          ? h * 0.755
          : h * 0.755;

          context.fillStyle =
          selectedQrTemplate === "color" || selectedQrTemplate === "wave"
            ? "#202a3a"
            : "#ffffff";
      context.shadowColor = selectedQrTemplate === "color"
        ? "transparent"
        : "rgba(0,0,0,0.55)";
      context.shadowBlur = w * 0.003;
      context.shadowOffsetY = 1;
      context.fillText(businessName, centerX, businessNameY, maxNameWidth);
      context.restore();

      // Match the responsive preview: QR width is 30% of the full image.
      // The Wave template's frame sits higher than the Color and Black frames.
      const qrBoxWidth = w * 0.55;
      const qrSize = qrBoxWidth * (230 / 238);
      const qrX = (w - qrSize) / 2;
      const qrCenterY = h * (isWaveTemplate ? 0.46 : 0.51);
      const qrY = qrCenterY - qrSize / 2;

      context.save();
      context.shadowColor = "transparent";
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;
      context.fillStyle = "#ffffff";
      const qrPadding = qrBoxWidth * 0.025;
      context.fillRect(
        qrX - qrPadding,
        qrY - qrPadding,
        qrSize + qrPadding * 2,
        qrSize + qrPadding * 2
      );
      context.restore();
      context.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

      // Keep the review prompt and five stars visible like the website preview.
      context.save();
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = isBlackTemplate || isWaveTemplate ? "#ffffff" : "#ffffff";
      context.shadowColor = "rgba(0,0,0,0.65)";
      context.shadowBlur = w * 0.004;
      context.shadowOffsetY = 1;
      context.font = `600 ${Math.round(w * 0.047)}px Arial, sans-serif`;
      context.fillText("Please take a moment to give", centerX, h * 0.835);
      context.fillText("us a Google Review!", centerX, h * 0.866);
      context.shadowBlur = 0;
      context.fillStyle = "#fbbc05";
      context.font = `700 ${Math.round(w * 0.057)}px Arial, sans-serif`;
      context.fillText("★★★★★", centerX, h * 0.902);
      context.restore();

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) throw new Error("Could not create the PNG download.");

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${createdBusiness.name || "business"}-review-qr.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      console.error("Unable to download designed QR card:", error);
      window.alert(
        "Could not download the QR card. Check that the three QR template PNG files are in frontend/public."
      );
    } finally {
      if (svgUrl) URL.revokeObjectURL(svgUrl);
    }
  };
  const resetForm = () => {
    setStep(1);
    setFormData({
      name: "",
      category: "",
      businessType: "",
      specialization: "",
      googleReviewUrl: "",
      selectedQuestions: [],
    });

    setCustomSpecialization("");
    setAiQuestions([]);
    setQuestionsGenerated(false);
    setCreatedBusiness(null);
    setQrGenerated(false);
    setErrors({});
  };

  if (isGeneratingQR) {
    return (
      <div className="create-business-page">
        <div className="qr-generation-screen">
          <div className="qr-animation-container">
            <div className="qr-animation-box">
              <div className="qr-scan-line" />
              <div className="fake-qr">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="qr-animation-ring ring-one" />
            <div className="qr-animation-ring ring-two" />
          </div>
          <h1>
            Generating Your QR Code
          </h1>
          <p>
            Creating a unique review
            experience for{" "}
            <strong>
              {formData.name}
            </strong>
          </p>
          <div className="qr-generation-progress">
            <span />
          </div>
          <div className="qr-generation-status">
            <span className="generation-dot" />
            Creating business QR
          </div>
        </div>
      </div>
    );
  }
  /* =======================================================
  QR SUCCESS SCREEN
  ======================================================= */
  if (
    qrGenerated &&
    createdBusiness
  ) {
    return (
      <div className="create-business-page">
        <section className="qr-success-page qr-premium-success">
          <div
            className="qr-premium-decoration"
            aria-hidden="true"
          >
            <span className="qr-decoration-orb qr-orb-one" />
            <span className="qr-decoration-orb qr-orb-two" />
            <span className="qr-decoration-orb qr-orb-three" />
            <div className="qr-decoration-mark">
              <Icon
                name="qr"
                size={48}
              />
            </div>
          </div>
          <header className="qr-success-header qr-premium-header">
            <div className="qr-success-copy">
              <span className="qr-success-eyebrow">
                <span className="qr-success-check">
                  <Icon
                    name="check"
                    size={16}
                  />
                </span>
                QR CODE GENERATED
              </span>
              <h1>
                Your Review QR is{" "}
                <span>
                  Ready!
                </span>
              </h1>
              <p>
                Customers can now scan
                this QR code to create
                their review for{" "}
                <strong>
                  {createdBusiness.name}
                </strong>
                .
              </p>
            </div>
          </header>
          <div className="qr-success-content qr-premium-content">
            <div className="qr-preview-column">
              <div className="qr-template-picker" aria-label="Choose your QR template">
                <strong>Choose your QR template</strong>
                <div className="qr-template-options">
                  {[
                    { id: "color", label: "Color", image: "/qr-template-color.png" },
                    { id: "black", label: "Black", image: "/qr-template-black.png" },
                    { id: "wave", label: "Wave", image: "/qr-template-wave.png" },
                  ].map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      className={`qr-template-option ${selectedQrTemplate === template.id ? "selected" : ""}`}
                      onClick={() => setSelectedQrTemplate(template.id)}
                      aria-pressed={selectedQrTemplate === template.id}
                    >
                      <img src={template.image} alt={`${template.label} QR template preview`} />
                      <span>{template.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className={`qr-preview-card qr-template-preview qr-template-${selectedQrTemplate}`}>
                <img
                  className="qr-template-background"
                  src={`/qr-template-${selectedQrTemplate === "color" ? "color" : selectedQrTemplate === "black" ? "black" : "wave"}.png`}
                  alt={`${selectedQrTemplate} QR template`}
                />
                <div className="qr-template-heading" aria-label="Review us on Google">
                  <span className="qr-template-title">REVIEW US ON</span>
                  <span className="qr-template-google" aria-label="Google">
                    <span>G</span><span>o</span><span>o</span><span>g</span><span>l</span><span>e</span>
                  </span>
                </div>
                <div className="qr-template-business-name">
                  {createdBusiness.name}
                </div>
                <div className="qr-template-code-overlay">
                  <QRCodeSVG
                    id="reviewqr-generated"
                    value={qrUrl}
                    size={230}
                    bgColor="#ffffff"
                    fgColor="#17233e"
                    level="H"
                    includeMargin
                  />
                </div>
                <div className="qr-template-footer">
                  <span>Please take a moment to give</span>
                  <span>us a Google Review!</span>
                  <span className="qr-template-stars" aria-label="Five stars">★★★★★</span>
                </div>
              </div>
            </div>
            <div className="qr-details-card qr-premium-details">
              <div className="qr-premium-detail-title">
                <div className="qr-premium-business-icon">
                  <Icon
                    name="building"
                    size={25}
                  />
                </div>
                <div className="qr-premium-business-copy">
                  <h2>
                    Business Details
                  </h2>
                  <p>
                    Here are the details
                    for your business
                    review setup.
                  </p>
                </div>
                <span className="qr-premium-status">
                  <i />
                  Active
                </span>
              </div>
              <div className="qr-premium-detail-row">
                <span className="qr-premium-row-icon">
                  <Icon
                    name="building"
                    size={17}
                  />
                </span>
                <span>
                  Business
                </span>
                <strong>
                  {createdBusiness.name}
                </strong>
              </div>
              <div className="qr-premium-detail-row">
                <span className="qr-premium-row-icon">
                  <Icon
                    name="hash"
                    size={17}
                  />
                </span>
                <span>
                  Business ID
                </span>
                <strong>
                  {createdBusiness.id}
                </strong>
              </div>
              <div className="qr-premium-detail-row">
                <span className="qr-premium-row-icon">
                  <Icon
                    name="tag"
                    size={17}
                  />
                </span>
                <span>
                  Category
                </span>
                <strong>
                  {createdBusiness.category}
                </strong>
              </div>
              <div className="qr-premium-detail-row">
                <span className="qr-premium-row-icon">
                  <Icon
                    name="questions"
                    size={17}
                  />
                </span>
                <span>
                  Questions
                </span>
                <strong>
                  {selectedQuestionObjects.length} generated
                </strong>
              </div>
              <div className="qr-premium-url">
                <div className="qr-premium-url-label">
                  <span className="qr-premium-row-icon">
                    <Icon
                      name="link"
                      size={17}
                    />
                  </span>
                  <span>
                    Review URL
                  </span>
                </div>
                <div className="qr-premium-url-controls">
                  <input
                    type="text"
                    value={qrUrl}
                    readOnly
                    aria-label="Review URL"
                  />
                  <button
                    type="button"
                    onClick={copyQrUrl}
                  >
                    <Icon
                      name={
                        isQrUrlCopied
                          ? "check"
                          : "copy"
                      }
                      size={15}
                    />
                    {
                      isQrUrlCopied
                        ? "Copied"
                        : "Copy"
                    }
                  </button>
                </div>
              </div>
              <div className="qr-success-actions qr-premium-actions">
                <button
                  type="button"
                  className="qr-download-button"
                  onClick={downloadQR}
                >
                  <Icon
                    name="download"
                    size={17}
                  />
                  Download QR
                </button>
                <button
                  type="button"
                  className="qr-business-button"
                  onClick={() =>
                    onNavigate(
                      "businesses"
                    )
                  }
                >
                  View Business
                  <Icon
                    name="arrow"
                    size={17}
                  />
                </button>
              </div>
            </div>
          </div>
          <aside className="qr-success-note qr-premium-note">
            <div className="qr-note-icon">
              <Icon
                name="lightbulb"
                size={23}
              />
            </div>
            <div>
              <strong>
                What's Next?
              </strong>
              <span>
                Share this QR code at
                your store, on your
                bills, or on social
                media. Customers will
                be redirected to your
                Google review page
                after completing the
                questions.
              </span>
            </div>
          </aside>
        </section>
      </div>
    );
  }
  return (
    <div className="create-business-page">
      <div className="create-business-header">
        <div>
          <button
            type="button"
            className="create-back-button"
            onClick={handleBack}
          >
            <Icon
              name="arrow"
              size={16}
            />
            Back
          </button>
          <h1>
            Create New Business
          </h1>
          <p>
            Configure a business and
            create its review QR
            experience.
          </p>
        </div>
      </div>
      <div className="create-stepper">
        <div
          className={`create-step ${step >= 1 ? "active" : ""} ${step > 1 ? "completed" : ""}`}
        >
          <div className="create-step-number">
            {step > 1 ? "✓" : "1"}
          </div>
          <div>
            <strong>Business Details</strong>
            <span>Basic information</span>
          </div>
        </div>
        <div className="create-step-line" />
        <div
          className={`create-step ${step >= 3 ? "active" : ""}`}
        >
          <div className="create-step-number">2</div>
          <div>
            <strong>Review & Generate</strong>
            <span>Confirm and generate QR</span>
          </div>
        </div>
      </div>
      {step === 1 && (
        <section className="create-business-card">
          <div className="create-card-heading">
            <div className="create-heading-icon">
              <Icon
                name="building"
                size={22}
              />
            </div>
            <div>
              <h2>
                Business Details
              </h2>
              <p>
                Enter the basic details of the business.
              </p>
            </div>
          </div>
          <div className="create-form-grid">
            <div className="create-field">
              <label>
                Business Name
                <span>*</span>
              </label>
              <input
                type="text"
                name="name"
                value={
                  formData.name
                }
                onChange={
                  handleChange
                }
                placeholder="Enter business name"
              />
              {errors.name && (
                <small>
                  {errors.name}
                </small>
              )}
            </div>
            <div className="create-field">
              <label>
                Business Category
                <span>*</span>
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  style={{ flex: 1 }}
                >
                  <option value="">Select category</option>
                  {Object.keys(allCategoryConfig).map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={openCategoryManager}
                  title="Add new category"
                  aria-label="Add new category"
                  style={{ width: "42px", minWidth: "42px", height: "42px", border: "1px solid #dbe3f0", borderRadius: "10px", background: "#f7f9ff", color: "#2864e8", fontSize: "24px", fontWeight: 700, lineHeight: 1, cursor: "pointer" }}
                >
                  +
                </button>
              </div>
              {errors.category && (
                <small>{errors.category}</small>
              )}
            </div>
            {formData.category && (
              <div className="create-field">
                <label>
                  Business Type
                  <span>*</span>
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <select
                    name="businessType"
                    value={formData.businessType}
                    onChange={handleChange}
                    style={{ flex: 1 }}
                  >
                    <option value="">Select business type</option>
                    {categoryConfig.types.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.businessType && (
                  <small>{errors.businessType}</small>
                )}
              </div>
            )}
            {formData.businessType && (
              <div className="create-field">
                <label>
                  Specialization
                  <span style={{ fontWeight: 400 }}> (optional)</span>
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <select
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    style={{ flex: 1 }}
                  >
                    <option value="">Select specialization</option>
                    {availableSpecializations.map((specialization) => (
                      <option key={specialization} value={specialization}>
                        {specialization}
                      </option>
                    ))}
                  </select>
                </div>
                {formData.specialization === "Other" && (
                  <input
                    type="text"
                    value={customSpecialization}
                    onChange={(event) => setCustomSpecialization(event.target.value)}
                    placeholder="Enter your specialization"
                    style={{ marginTop: "10px" }}
                  />
                )}
              </div>
            )}
            <div className="create-field create-field-full">
              <label>
                Google Review URL
                <span>*</span>
              </label>
              <input
                type="text"
                name="googleReviewUrl"
                value={
                  formData.googleReviewUrl
                }
                onChange={
                  handleChange
                }
                placeholder="https://g.page/r/..."
              />
              {errors.googleReviewUrl && (
                <small>
                  {errors.googleReviewUrl}
                </small>
              )}
              <p>
                Customers will be redirected to this Google review page after generating their review.
              </p>
            </div>
          </div>
          {errors.questions && (
            <div className="create-question-error">
              {errors.questions}
            </div>
          )}
          <div className="create-card-footer">
            <button
              type="button"
              className="create-cancel-button"
              onClick={handleBack}
            >
              Cancel
            </button>
            <button
              type="button"
              className="generate-questions-button"
              onClick={handleContinue}
              disabled={isGeneratingQuestions}
            >
              {isGeneratingQuestions ? (
                "Generating..."
              ) : (
                "Generate Questions"
              )}
              <Icon
                name="arrow"
                size={15}
              />
            </button>
          </div>
        </section>
      )}
      {step === 3 && (
        <section
          className="create-business-card"
          style={{
            padding: "24px",
          }}
        >
          <div className="create-card-heading">
            <div className="create-heading-icon">
              <Icon
                name="review"
                size={22}
              />
            </div>

            <div>
              <h2>
                Review & Generate QR
              </h2>

              <p>
                Confirm the details before creating the review QR experience.
              </p>
            </div>
          </div>

          {/* BUSINESS INFORMATION */}

          <div
            className="review-summary"
            style={{
              marginTop: "18px",
              padding: "18px",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <h3
              style={{
                margin: "0 0 14px 0",
                padding: 0,
                fontSize: "15px",
                fontWeight: 800,
                color: "#1d2e4d",
              }}
            >
              Business Information
            </h3>

            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns:
                  "repeat(2, minmax(0, 1fr))",
                gap: "12px",
                boxSizing: "border-box",
              }}
            >

              {/* BUSINESS NAME */}

              <div
                style={{
                  minWidth: 0,
                  padding: "13px 15px",
                  border: "1px solid #e3eaf4",
                  borderRadius: "10px",
                  background: "#ffffff",
                  boxSizing: "border-box",
                }}
              >
                <span
                  style={{
                    display: "block",
                    margin: 0,
                    fontSize: "10px",
                    lineHeight: "1.4",
                    color: "#8998b0",
                    fontWeight: 600,
                  }}
                >
                  Business Name
                </span>

                <strong
                  style={{
                    display: "block",
                    marginTop: "5px",
                    fontSize: "12px",
                    lineHeight: "1.4",
                    color: "#34445f",
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formData.name}
                </strong>
              </div>

              {/* CATEGORY */}

              <div
                style={{
                  minWidth: 0,
                  padding: "13px 15px",
                  border: "1px solid #e3eaf4",
                  borderRadius: "10px",
                  background: "#ffffff",
                  boxSizing: "border-box",
                }}
              >
                <span
                  style={{
                    display: "block",
                    margin: 0,
                    fontSize: "10px",
                    lineHeight: "1.4",
                    color: "#8998b0",
                    fontWeight: 600,
                  }}
                >
                  Category
                </span>

                <strong
                  style={{
                    display: "block",
                    marginTop: "5px",
                    fontSize: "12px",
                    lineHeight: "1.4",
                    color: "#34445f",
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formData.category}
                </strong>
              </div>

              {/* BUSINESS TYPE */}

              <div
                style={{
                  minWidth: 0,
                  padding: "13px 15px",
                  border: "1px solid #e3eaf4",
                  borderRadius: "10px",
                  background: "#ffffff",
                  boxSizing: "border-box",
                }}
              >
                <span
                  style={{
                    display: "block",
                    margin: 0,
                    fontSize: "10px",
                    lineHeight: "1.4",
                    color: "#8998b0",
                    fontWeight: 600,
                  }}
                >
                  Business Type
                </span>

                <strong
                  style={{
                    display: "block",
                    marginTop: "5px",
                    fontSize: "12px",
                    lineHeight: "1.4",
                    color: "#34445f",
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formData.businessType}
                </strong>
              </div>

              {/* SPECIALIZATION */}

              <div
                style={{
                  minWidth: 0,
                  padding: "13px 15px",
                  border: "1px solid #e3eaf4",
                  borderRadius: "10px",
                  background: "#ffffff",
                  boxSizing: "border-box",
                }}
              >
                <span
                  style={{
                    display: "block",
                    margin: 0,
                    fontSize: "10px",
                    lineHeight: "1.4",
                    color: "#8998b0",
                    fontWeight: 600,
                  }}
                >
                  Specialization
                </span>

                <strong
                  style={{
                    display: "block",
                    marginTop: "5px",
                    fontSize: "12px",
                    lineHeight: "1.4",
                    color: "#34445f",
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {selectedSpecialization}
                </strong>
              </div>

              {/* GOOGLE REVIEW URL */}

              <div
                style={{
                  gridColumn: "1 / -1",
                  minWidth: 0,
                  padding: "13px 15px",
                  border: "1px solid #e3eaf4",
                  borderRadius: "10px",
                  background: "#ffffff",
                  boxSizing: "border-box",
                }}
              >
                <span
                  style={{
                    display: "block",
                    margin: 0,
                    fontSize: "10px",
                    lineHeight: "1.4",
                    color: "#8998b0",
                    fontWeight: 600,
                  }}
                >
                  Google Review URL
                </span>

                <strong
                  style={{
                    display: "block",
                    marginTop: "5px",
                    fontSize: "12px",
                    lineHeight: "1.4",
                    color: "#34445f",
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formData.googleReviewUrl}
                </strong>
              </div>

            </div>
          </div>

          {/* SELECTED QUESTIONS */}

          <div
            className="review-selected-questions"
            style={{
              marginTop: "18px",
            }}
          >
            <div className="review-selected-header">
              <div>
                <h3>
                  All 30 AI Questions
                </h3>

                <p>
                  All {selectedQuestionObjects.length} generated questions will be stored with this business. Three questions will be automatically selected for each customer QR scan.
                </p>
              </div>

              <span>
                {selectedQuestionObjects.length} selected
              </span>
            </div>

            <div className="review-question-grid">
              {selectedQuestionObjects.map(
                (question, index) => (
                  <div
                    className="review-question"
                    key={question.id}
                  >
                    <span>
                      {String(index + 1).padStart(
                        2,
                        "0"
                      )}
                    </span>

                    <p>
                      {question.question}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          {errors.submit && (
            <div className="create-question-error">
              {errors.submit}
            </div>
          )}

          <div className="create-card-footer">
            <button
              type="button"
              className="create-cancel-button"
              onClick={handleBack}
            >
              Back
            </button>

            <button
              type="button"
              className="generate-qr-button"
              onClick={handleGenerateQR}
              disabled={isGeneratingQR}
            >
              <Icon
                name="qr"
                size={17}
                strokeWidth={2}
              />

              Generate QR

              <Icon
                name="arrow"
                size={15}
              />
            </button>
          </div>
        </section>
      )}
      {categoryManager.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manage categories"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCategoryManager();
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(15, 23, 42, 0.48)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div style={{
            width: "100%",
            maxWidth: "900px",
            maxHeight: "90vh",
            overflowY: "auto",
            background: "#fff",
            borderRadius: "18px",
            boxShadow: "0 24px 70px rgba(15, 23, 42, 0.22)",
            padding: "26px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", marginBottom: "18px" }}>
              <div>
                <h2 style={{ margin: 0, color: "#15264a", fontSize: "23px" }}>
                  {managerTab === "options" ? (editingCategory ? `Edit Category – ${editingCategory}` : "Add New Category") : "Manage Categories"}
                </h2>
                <p style={{ margin: "7px 0 0", color: "#71809d", fontSize: "14px", lineHeight: 1.5 }}>
                  Create categories, or manage the business types and specializations inside each category.
                </p>
              </div>
              <button type="button" onClick={closeCategoryManager} aria-label="Close"
                style={{ border: 0, background: "transparent", color: "#7a879f", fontSize: "27px", cursor: "pointer" }}>×</button>
            </div>

            <div style={{ display: "flex", gap: "10px", borderBottom: "1px solid #e8edf4", marginBottom: "18px" }}>
              <button type="button" onClick={() => { setManagerTab("categories"); setEditingCategory(""); setCategoryManagerError(""); }}
                style={{ border: 0, borderBottom: managerTab === "categories" ? "3px solid #2878ee" : "3px solid transparent", background: "transparent", padding: "11px 15px", color: managerTab === "categories" ? "#2878ee" : "#53627b", fontWeight: 700, cursor: "pointer" }}>
                Categories
              </button>
             
              {managerTab === "categories" && (
                <button type="button" onClick={() => {
                  setEditingCategory("");
                  setNewCategoryName("");
                  setCategoryDraft({ types: [], specializations: [], includeOther: false });
                  setManagerTab("options");
                  setCategoryManagerError("");
                }}
                  style={{ marginLeft: "auto", alignSelf: "center", border: 0, borderRadius: "9px", background: "linear-gradient(135deg, #2878ee, #7252e9)", color: "#fff", padding: "10px 15px", fontWeight: 700, cursor: "pointer" }}>
                  + Add Category
                </button>
              )}
            </div>

            {managerTab === "categories" ? (
              <div style={{ display: "grid", gap: "10px" }}>
                {Object.entries(allCategoryConfig).map(([category, config]) => (
                  <div key={category} style={{ display: "flex", alignItems: "center", gap: "12px", border: "1px solid #e5e9ef", borderRadius: "12px", padding: "13px 15px" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: "block", color: "#172744" }}>{category}</strong>
                      <span style={{ color: "#64748b", fontSize: "13px" }}>
                        {config.types.filter((value) => value !== "Other").length} business types · {config.specializations.filter((value) => value !== "Other").length} specializations
                        {config.includeOther ? " · Other enabled" : ""}
                      </span>
                    </div>
                    <button type="button" onClick={() => beginEditCategory(category)}
                      style={{ border: "1px solid #dce3ec", borderRadius: "9px", background: "#fff", color: "#263750", padding: "9px 13px", fontWeight: 600, cursor: "pointer" }}>
                      ✎ Edit
                    </button>
                    <button type="button" onClick={() => deleteCategory(category)} aria-label={`Delete ${category}`}
                      style={{ border: "0", borderRadius: "9px", background: "#fff0f2", color: "#9f1239", padding: "9px 12px", fontWeight: 700, cursor: "pointer" }}>
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                {!editingCategory && (
                  <div className="create-field" style={{ marginBottom: "17px" }}>
                    <label>Category Name <span>*</span></label>
                    <input value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} placeholder="e.g. Pet Care" autoFocus />
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "18px" }}>
                  <div>
                    <label style={{ display: "block", color: "#172744", fontWeight: 700, marginBottom: "8px" }}>Business Types ({categoryDraft.types.length})</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input value={newBusinessType} onChange={(event) => setNewBusinessType(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addDraftValue("types"); } }} placeholder="Add business type" style={{ minWidth: 0, flex: 1 }} />
                      <button type="button" onClick={() => addDraftValue("types")} style={{ border: 0, borderRadius: "9px", background: "linear-gradient(135deg, #2878ee, #7252e9)", color: "#fff", padding: "0 14px", fontWeight: 700 }}>+ Add</button>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
                      {categoryDraft.types.map((value) => (
                        <span key={value} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#f1f3f8", borderRadius: "9px", padding: "8px 10px", color: "#172744", fontSize: "13px" }}>
                          {value}
                          <button type="button" onClick={() => removeDraftValue("types", value)} aria-label={`Remove ${value}`} style={{ border: 0, background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "17px" }}>×</button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", color: "#172744", fontWeight: 700, marginBottom: "8px" }}>Specializations ({categoryDraft.specializations.length})</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input value={newSpecialization} onChange={(event) => setNewSpecialization(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addDraftValue("specializations"); } }} placeholder="Add specialization" style={{ minWidth: 0, flex: 1 }} />
                      <button type="button" onClick={() => addDraftValue("specializations")} style={{ border: 0, borderRadius: "9px", background: "linear-gradient(135deg, #2878ee, #7252e9)", color: "#fff", padding: "0 14px", fontWeight: 700 }}>+ Add</button>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
                      {categoryDraft.specializations.map((value) => (
                        <span key={value} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#f1f3f8", borderRadius: "9px", padding: "8px 10px", color: "#172744", fontSize: "13px" }}>
                          {value}
                          <button type="button" onClick={() => removeDraftValue("specializations", value)} aria-label={`Remove ${value}`} style={{ border: 0, background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "17px" }}>×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: "11px", marginTop: "24px", padding: "14px", borderRadius: "10px", background: "#f3f6ff", color: "#172744", cursor: "pointer" }}>
                  <input type="checkbox" checked={categoryDraft.includeOther} onChange={(event) => setCategoryDraft((current) => ({ ...current, includeOther: event.target.checked }))} />
                  <span>
                    <strong style={{ display: "block" }}>Include “Other” option</strong>
                    <small style={{ color: "#64748b" }}>Adds “Other” at the end of both Business Type and Specialization lists.</small>
                  </span>
                </label>
              </div>
            )}

            {categoryManagerError && (
              <div style={{ color: "#b4233f", background: "#fff3f3", border: "1px solid #ffd5d5", borderRadius: "10px", padding: "10px 12px", fontSize: "13px", marginTop: "16px" }}>
                {categoryManagerError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "22px" }}>
              <button type="button" onClick={() => {
                if (managerTab === "options") {
                  setManagerTab("categories");
                  setEditingCategory("");
                  setCategoryManagerError("");
                } else closeCategoryManager();
              }}
                style={{ height: "44px", padding: "0 18px", borderRadius: "10px", border: "1px solid #dce4f0", background: "#fff", color: "#596780", fontWeight: 600, cursor: "pointer" }}>
                {managerTab === "options" ? "Back" : "Cancel"}
              </button>
              {managerTab === "options" && (
                <button type="button" onClick={saveCategoryDraft}
                  style={{ height: "44px", padding: "0 20px", borderRadius: "10px", border: 0, background: "linear-gradient(135deg, #2878ee, #7252e9)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              )}
              {managerTab === "categories" && (
                <button type="button" onClick={closeCategoryManager}
                  style={{ height: "44px", padding: "0 20px", borderRadius: "10px", border: 0, background: "linear-gradient(135deg, #2878ee, #7252e9)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default CreateBusiness;