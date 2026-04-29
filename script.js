document.addEventListener("DOMContentLoaded", function () {
  let deferredPrompt = null;

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js")
      .catch(() => {});
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    const installBtn = document.getElementById("installBtn");
    if (installBtn) installBtn.style.display = "block";
  });

  window.installApp = function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.finally(() => {
      deferredPrompt = null;
    });
  };

  function setOfflineNotice(isOffline) {
    let notice = document.getElementById("offlineNotice");
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "offlineNotice";
      notice.style.cssText = "display:none;position:sticky;top:0;z-index:9999;background:#f97316;color:white;text-align:center;padding:8px 12px;font-size:13px;font-weight:600;";
      notice.innerText = "Offline mode: emergency numbers and SOS are available; database sync will resume online.";
      document.body.prepend(notice);
    }
    if (notice) notice.style.display = isOffline ? "block" : "none";
  }

  window.addEventListener("online", () => setOfflineNotice(false));
  window.addEventListener("offline", () => setOfflineNotice(true));
  setOfflineNotice(!navigator.onLine);

  // Date/time
  const dateEl = document.getElementById("date-time");
  if (dateEl) {
    const updateTime = () => {
      dateEl.innerText = new Date().toLocaleString("en-BD", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    };
    updateTime();
    setInterval(updateTime, 60000);
  }

  // Auth-aware navigation
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const role = localStorage.getItem("role") || "user";
  const loginLink = document.getElementById("login-link");
  const registerLink = document.getElementById("register-link");
  const logoutBtn = document.getElementById("logout-btn");
  const profileLink = document.getElementById("profile");
  const adminBtn = document.getElementById("admin-btn");

  if (isLoggedIn) {
    loginLink?.classList.add("hidden");
    registerLink?.classList.add("hidden");
    logoutBtn?.classList.remove("hidden");
    profileLink?.classList.remove("hidden");
    if (adminBtn) adminBtn.classList.toggle("hidden", role !== "admin");
  } else {
    loginLink?.classList.remove("hidden");
    registerLink?.classList.remove("hidden");
    logoutBtn?.classList.add("hidden");
    profileLink?.classList.add("hidden");
    adminBtn?.classList.add("hidden");
  }

  // Dark mode
  const toggle = document.getElementById("darkToggle");
  const savedMode = localStorage.getItem("theme");
  if (savedMode === "dark") {
    document.documentElement.classList.add("dark");
    if (toggle) toggle.checked = true;
  }
  toggle?.addEventListener("change", function () {
    document.documentElement.classList.toggle("dark", this.checked);
    localStorage.setItem("theme", this.checked ? "dark" : "light");
  });

  // Language
  const translations = {
    en: {
      title: "Emergency Service Directory",
      subtitle: "Government Emergency Services at Your Fingertip",
      copy: "Copy",
      call: "Call",
      clear: "Clear",
      logout: "Logout",
      callHistory: "Call History",
      nationalTitle: "National Emergency Number",
      nationalSubtitle: "National Emergency",
      nationalCategory: "All",
      consumerTitle: "Consumer Rights Office",
      consumerSubtitle: "Consumer Rights Helpline",
      consumerCategory: "Govt.",
      policeTitle: "Police Helpline Number",
      policeSubtitle: "Police",
      policeCategory: "Police",
      fireTitle: "Fire Service Number",
      fireSubtitle: "Fire Service",
      fireCategory: "Fire",
      ambulanceTitle: "Ambulance Service",
      ambulance: "Ambulance",
      health: "Health",
      womenTitle: "Women & Child Helpline",
      women: "Women & Child Helpline",
      help: "Help",
      antiTitle: "Anti-Corruption Helpline",
      anti: "Anti-Corruption",
      govt: "Govt.",
      electricTitle: "Electricity Emergency (DESCO)",
      electric: "DESCO electricity emergency support",
      electricity: "Electricity",
      bracTitle: "BRAC Helpline",
      brac: "BRAC",
      ngo: "NGO",
      railTitle: "Bangladesh Railway Helpline",
      rail: "Bangladesh Railway",
      travel: "Travel",
      categoriesTitle: "Categories",
      allServices: "All Services",
      catLawSecurity: "Law & Security",
      catHealthMedical: "Health & Medical",
      catFire: "Fire",
      catUtility: "Utility",
      catWomenChild: "Women & Child",
      catTransportTravel: "Transport & Travel",
      catDigitalGovt: "Digital & Government",
      catNgo: "NGO",
      subPolice: "Police",
      subHighwayPolice: "Highway Police",
      subRab: "RAB",
      subAntiCorruption: "Anti-Corruption",
      subLegalAid: "Legal Aid",
      subCyberSecurity: "Cyber Security",
      subDmp: "DMP",
      subNationalAmbulance: "National Ambulance Service",
      subGovtHealthCallCenter: "Govt Health Call Center",
      subIedcr: "IEDCR (Disease Control)",
      subCovidHotline: "Covid/Infectious Disease Hotline",
      subMentalHealth: "Mental Health Support",
      subFireService: "Fire Service",
      subDesco: "Electricity Emergency (DESCO)",
      subDpdc: "Electricity Emergency (DPDC)",
      subReb: "Rural Electricity Board (REB)",
      subTitas: "Gas Emergency (Titas)",
      subWasa: "Water Supply (WASA)",
      subElectricityComplaint: "Electricity Complaint",
      subWomenChild: "Women & Child Helpline",
      subChildHelpline: "Child Helpline",
      subHumanTrafficking: "Human Trafficking Helpline",
      subProbashbondhu: "Probashbondhu Call Center",
      subRailwayEnquiry: "Railway Enquiry",
      subLaunchTerminal: "Launch Terminal Info",
      subBrta: "BRTA Helpline",
      subRoadAccident: "Road Accident Helpline",
      subNationalInfo: "National Info Service",
      subA2i: "Access to Information (a2i)",
      subPassport: "Passport Helpline",
      subElectionCommission: "Election Commission Helpline",
      subLandService: "Land Service Helpline",
      subUnionParishad: "Union Parishad Helpline",
      subEmployeeWelfare: "Employee Welfare Board",
      subBrac: "BRAC Helpline",
      cardGovtHealthTitle: "Govt Health Call Center",
      cardGovtHealthSubtitle: "Government health advice and support",
      cardIedcrTitle: "IEDCR Disease Control",
      cardIedcrSubtitle: "Disease control and outbreak information",
      cardCovidTitle: "Covid/Infectious Disease Hotline",
      cardCovidSubtitle: "Covid and infectious disease support",
      cardMentalHealthTitle: "Mental Health Support",
      cardMentalHealthSubtitle: "Mental health counselling and support",
      cardChildTitle: "Child Helpline",
      cardChildSubtitle: "Emergency child protection support",
      cardTraffickingTitle: "Human Trafficking Helpline",
      cardTraffickingSubtitle: "Human trafficking rescue and reporting",
      cardProbashTitle: "Probashbondhu Call Center",
      cardProbashSubtitle: "Support for migrant workers and families",
      cardDpdcTitle: "Electricity Emergency (DPDC)",
      cardDpdcSubtitle: "DPDC electricity emergency support",
      cardRebTitle: "Rural Electricity Board (REB)",
      cardRebSubtitle: "Rural electricity support",
      cardTitasTitle: "Gas Emergency (Titas)",
      cardTitasSubtitle: "Titas gas leakage and emergency support",
      cardWasaTitle: "Water Supply (WASA)",
      cardWasaSubtitle: "Water supply support and complaints",
      cardLaunchTitle: "Launch Terminal Info",
      cardLaunchSubtitle: "Launch terminal and river transport information",
      cardBrtaTitle: "BRTA Helpline",
      cardBrtaSubtitle: "Road transport authority support",
      cardRoadAccidentTitle: "Road Accident Helpline",
      cardRoadAccidentSubtitle: "Road accident emergency support",
      cardNationalInfoTitle: "National Info Service",
      cardNationalInfoSubtitle: "Government information and citizen service",
      cardA2iTitle: "Access to Information (a2i)",
      cardA2iSubtitle: "Digital government service support",
      cardPassportTitle: "Passport Helpline",
      cardPassportSubtitle: "Passport application and service support",
      cardElectionTitle: "Election Commission Helpline",
      cardElectionSubtitle: "Voter and election service support",
      cardLandTitle: "Land Service Helpline",
      cardLandSubtitle: "Land service and records support",
      cardUnionTitle: "Union Parishad Helpline",
      cardUnionSubtitle: "Local government service support",
      cardEmployeeWelfareTitle: "Employee Welfare Board",
      cardEmployeeWelfareSubtitle: "Government employee welfare support"
    },
    bn: {
      title: "জরুরি সেবা তালিকা",
      subtitle: "সরকারি জরুরি সেবাগুলি আপনার আঙুলের নাগালে",
      copy: "কপি",
      call: "কল",
      clear: "মুছুন",
      logout: "লগআউট",
      callHistory: "কল ইতিহাস",
      nationalTitle: "জাতীয় জরুরি নম্বর",
      nationalSubtitle: "জাতীয় জরুরি",
      nationalCategory: "সব",
      consumerTitle: "ভোক্তা অধিকার অফিস",
      consumerSubtitle: "ভোক্তা অধিকার হেল্পলাইন",
      consumerCategory: "সরকারি",
      policeTitle: "পুলিশ হেল্পলাইন নম্বর",
      policeSubtitle: "পুলিশ",
      policeCategory: "পুলিশ",
      fireTitle: "ফায়ার সার্ভিস নম্বর",
      fireSubtitle: "ফায়ার সার্ভিস",
      fireCategory: "আগুন",
      ambulanceTitle: "অ্যাম্বুলেন্স সেবা",
      ambulance: "অ্যাম্বুলেন্স",
      health: "স্বাস্থ্য",
      womenTitle: "মহিলা ও শিশু হেল্পলাইন",
      women: "মহিলা ও শিশু হেল্পলাইন",
      help: "সহায়তা",
      antiTitle: "দুর্নীতি প্রতিরোধ হেল্পলাইন",
      anti: "দুর্নীতি প্রতিরোধ",
      govt: "সরকারি",
      electricTitle: "বিদ্যুৎ জরুরি (ডেসকো)",
      electric: "ডেসকো বিদ্যুৎ জরুরি সহায়তা",
      electricity: "বিদ্যুৎ",
      bracTitle: "ব্র্যাক হেল্পলাইন",
      brac: "ব্র্যাক",
      ngo: "এনজিও",
      railTitle: "বাংলাদেশ রেলওয়ে হেল্পলাইন",
      rail: "বাংলাদেশ রেলওয়ে",
      travel: "ভ্রমণ",
      categoriesTitle: "ক্যাটাগরি",
      allServices: "সব সার্ভিস",
      catLawSecurity: "আইন ও নিরাপত্তা",
      catHealthMedical: "স্বাস্থ্য ও চিকিৎসা",
      catFire: "ফায়ার",
      catUtility: "ইউটিলিটি",
      catWomenChild: "নারী ও শিশু",
      catTransportTravel: "পরিবহন ও ভ্রমণ",
      catDigitalGovt: "ডিজিটাল ও সরকারি",
      catNgo: "এনজিও",
      subPolice: "পুলিশ",
      subHighwayPolice: "হাইওয়ে পুলিশ",
      subRab: "র‍্যাব",
      subAntiCorruption: "দুর্নীতি দমন",
      subLegalAid: "আইনি সহায়তা",
      subCyberSecurity: "সাইবার নিরাপত্তা",
      subDmp: "ডিএমপি",
      subNationalAmbulance: "জাতীয় অ্যাম্বুলেন্স সার্ভিস",
      subGovtHealthCallCenter: "সরকারি স্বাস্থ্য কল সেন্টার",
      subIedcr: "আইইডিসিআর (রোগ নিয়ন্ত্রণ)",
      subCovidHotline: "কোভিড/সংক্রামক রোগ হটলাইন",
      subMentalHealth: "মানসিক স্বাস্থ্য সহায়তা",
      subFireService: "ফায়ার সার্ভিস",
      subDesco: "বিদ্যুৎ জরুরি (ডেসকো)",
      subDpdc: "বিদ্যুৎ জরুরি (ডিপিডিসি)",
      subReb: "পল্লী বিদ্যুৎ বোর্ড (আরইবি)",
      subTitas: "গ্যাস জরুরি (তিতাস)",
      subWasa: "পানি সরবরাহ (ওয়াসা)",
      subElectricityComplaint: "বিদ্যুৎ অভিযোগ",
      subWomenChild: "নারী ও শিশু হেল্পলাইন",
      subChildHelpline: "শিশু হেল্পলাইন",
      subHumanTrafficking: "মানব পাচার হেল্পলাইন",
      subProbashbondhu: "প্রবাসবন্ধু কল সেন্টার",
      subRailwayEnquiry: "রেলওয়ে অনুসন্ধান",
      subLaunchTerminal: "লঞ্চ টার্মিনাল তথ্য",
      subBrta: "বিআরটিএ হেল্পলাইন",
      subRoadAccident: "সড়ক দুর্ঘটনা হেল্পলাইন",
      subNationalInfo: "জাতীয় তথ্য সেবা",
      subA2i: "অ্যাকসেস টু ইনফরমেশন (a2i)",
      subPassport: "পাসপোর্ট হেল্পলাইন",
      subElectionCommission: "নির্বাচন কমিশন হেল্পলাইন",
      subLandService: "ভূমি সেবা হেল্পলাইন",
      subUnionParishad: "ইউনিয়ন পরিষদ হেল্পলাইন",
      subEmployeeWelfare: "কর্মচারী কল্যাণ বোর্ড",
      subBrac: "ব্র্যাক হেল্পলাইন",
      cardGovtHealthTitle: "সরকারি স্বাস্থ্য কল সেন্টার",
      cardGovtHealthSubtitle: "সরকারি স্বাস্থ্য পরামর্শ ও সহায়তা",
      cardIedcrTitle: "আইইডিসিআর রোগ নিয়ন্ত্রণ",
      cardIedcrSubtitle: "রোগ নিয়ন্ত্রণ ও প্রাদুর্ভাব তথ্য",
      cardCovidTitle: "কোভিড/সংক্রামক রোগ হটলাইন",
      cardCovidSubtitle: "কোভিড ও সংক্রামক রোগ সহায়তা",
      cardMentalHealthTitle: "মানসিক স্বাস্থ্য সহায়তা",
      cardMentalHealthSubtitle: "মানসিক স্বাস্থ্য কাউন্সেলিং ও সহায়তা",
      cardChildTitle: "শিশু হেল্পলাইন",
      cardChildSubtitle: "জরুরি শিশু সুরক্ষা সহায়তা",
      cardTraffickingTitle: "মানব পাচার হেল্পলাইন",
      cardTraffickingSubtitle: "মানব পাচার উদ্ধার ও রিপোর্ট সহায়তা",
      cardProbashTitle: "প্রবাসবন্ধু কল সেন্টার",
      cardProbashSubtitle: "প্রবাসী কর্মী ও পরিবারের সহায়তা",
      cardDpdcTitle: "বিদ্যুৎ জরুরি (ডিপিডিসি)",
      cardDpdcSubtitle: "ডিপিডিসি বিদ্যুৎ জরুরি সহায়তা",
      cardRebTitle: "পল্লী বিদ্যুৎ বোর্ড (আরইবি)",
      cardRebSubtitle: "পল্লী বিদ্যুৎ সহায়তা",
      cardTitasTitle: "গ্যাস জরুরি (তিতাস)",
      cardTitasSubtitle: "তিতাস গ্যাস লিকেজ ও জরুরি সহায়তা",
      cardWasaTitle: "পানি সরবরাহ (ওয়াসা)",
      cardWasaSubtitle: "পানি সরবরাহ সহায়তা ও অভিযোগ",
      cardLaunchTitle: "লঞ্চ টার্মিনাল তথ্য",
      cardLaunchSubtitle: "লঞ্চ টার্মিনাল ও নৌপথ তথ্য",
      cardBrtaTitle: "বিআরটিএ হেল্পলাইন",
      cardBrtaSubtitle: "সড়ক পরিবহন কর্তৃপক্ষ সহায়তা",
      cardRoadAccidentTitle: "সড়ক দুর্ঘটনা হেল্পলাইন",
      cardRoadAccidentSubtitle: "সড়ক দুর্ঘটনার জরুরি সহায়তা",
      cardNationalInfoTitle: "জাতীয় তথ্য সেবা",
      cardNationalInfoSubtitle: "সরকারি তথ্য ও নাগরিক সেবা",
      cardA2iTitle: "অ্যাকসেস টু ইনফরমেশন (a2i)",
      cardA2iSubtitle: "ডিজিটাল সরকারি সেবা সহায়তা",
      cardPassportTitle: "পাসপোর্ট হেল্পলাইন",
      cardPassportSubtitle: "পাসপোর্ট আবেদন ও সেবা সহায়তা",
      cardElectionTitle: "নির্বাচন কমিশন হেল্পলাইন",
      cardElectionSubtitle: "ভোটার ও নির্বাচন সেবা সহায়তা",
      cardLandTitle: "ভূমি সেবা হেল্পলাইন",
      cardLandSubtitle: "ভূমি সেবা ও রেকর্ড সহায়তা",
      cardUnionTitle: "ইউনিয়ন পরিষদ হেল্পলাইন",
      cardUnionSubtitle: "স্থানীয় সরকার সেবা সহায়তা",
      cardEmployeeWelfareTitle: "কর্মচারী কল্যাণ বোর্ড",
      cardEmployeeWelfareSubtitle: "সরকারি কর্মচারী কল্যাণ সহায়তা"
    }
  };

  const langSelect = document.getElementById("langToggle");
  function applyLanguage(lang) {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (translations[lang]?.[key]) el.innerText = translations[lang][key];
    });
    localStorage.setItem("lang", lang);
  }

  function renderAdditionalServiceCards() {
    const grid = document.getElementById("services-grid");
    if (!grid || grid.dataset.additionalCardsRendered === "true") return;

    const services = [
      {
        category: "Health,Govt Health Call Center",
        titleKey: "cardGovtHealthTitle",
        subtitleKey: "cardGovtHealthSubtitle",
        number: "16263",
        icon: "fas fa-headset text-green-600",
        tagClass: "bg-green-100 text-green-800",
        detailKey: "govt-health"
      },
      {
        category: "Health,IEDCR",
        titleKey: "cardIedcrTitle",
        subtitleKey: "cardIedcrSubtitle",
        number: "10655",
        icon: "fas fa-virus text-lime-700",
        tagClass: "bg-lime-100 text-lime-800",
        detailKey: "iedcr"
      },
      {
        category: "Health,Covid Hotline",
        titleKey: "cardCovidTitle",
        subtitleKey: "cardCovidSubtitle",
        number: "333",
        icon: "fas fa-lungs-virus text-teal-700",
        tagClass: "bg-teal-100 text-teal-800",
        detailKey: "covid-hotline"
      },
      {
        category: "Health,Mental Health",
        titleKey: "cardMentalHealthTitle",
        subtitleKey: "cardMentalHealthSubtitle",
        number: "09611677777",
        icon: "fas fa-brain text-fuchsia-600",
        tagClass: "bg-fuchsia-100 text-fuchsia-800",
        detailKey: "mental-health"
      },
      {
        category: "Help,Child Helpline",
        titleKey: "cardChildTitle",
        subtitleKey: "cardChildSubtitle",
        number: "1098",
        icon: "fas fa-hands-helping text-pink-600",
        tagClass: "bg-pink-100 text-pink-800",
        detailKey: "child-helpline"
      },
      {
        category: "Help,Human Trafficking",
        titleKey: "cardTraffickingTitle",
        subtitleKey: "cardTraffickingSubtitle",
        number: "109",
        icon: "fas fa-user-shield text-rose-700",
        tagClass: "bg-rose-100 text-rose-800",
        detailKey: "human-trafficking"
      },
      {
        category: "Help,Probashbondhu",
        titleKey: "cardProbashTitle",
        subtitleKey: "cardProbashSubtitle",
        number: "16135",
        icon: "fas fa-globe-asia text-sky-700",
        tagClass: "bg-sky-100 text-sky-800",
        detailKey: "probashbondhu"
      },
      {
        category: "Electricity,DPDC",
        titleKey: "cardDpdcTitle",
        subtitleKey: "cardDpdcSubtitle",
        number: "16116",
        icon: "fas fa-bolt text-yellow-600",
        tagClass: "bg-yellow-100 text-yellow-800",
        detailKey: "dpdc"
      },
      {
        category: "Electricity,REB",
        titleKey: "cardRebTitle",
        subtitleKey: "cardRebSubtitle",
        number: "16899",
        icon: "fas fa-plug text-amber-700",
        tagClass: "bg-amber-100 text-amber-800",
        detailKey: "reb"
      },
      {
        category: "Electricity,Titas Gas",
        titleKey: "cardTitasTitle",
        subtitleKey: "cardTitasSubtitle",
        number: "16496",
        icon: "fas fa-fire-flame-simple text-orange-700",
        tagClass: "bg-orange-100 text-orange-800",
        detailKey: "titas-gas"
      },
      {
        category: "Electricity,WASA",
        titleKey: "cardWasaTitle",
        subtitleKey: "cardWasaSubtitle",
        number: "16162",
        icon: "fas fa-faucet text-blue-700",
        tagClass: "bg-blue-100 text-blue-800",
        detailKey: "wasa"
      },
      {
        category: "Travel,Launch Terminal",
        titleKey: "cardLaunchTitle",
        subtitleKey: "cardLaunchSubtitle",
        number: "16113",
        icon: "fas fa-ship text-cyan-700",
        tagClass: "bg-cyan-100 text-cyan-800",
        detailKey: "launch-terminal"
      },
      {
        category: "Travel,BRTA",
        titleKey: "cardBrtaTitle",
        subtitleKey: "cardBrtaSubtitle",
        number: "16107",
        icon: "fas fa-bus text-emerald-700",
        tagClass: "bg-emerald-100 text-emerald-800",
        detailKey: "brta"
      },
      {
        category: "Travel,Road Accident",
        titleKey: "cardRoadAccidentTitle",
        subtitleKey: "cardRoadAccidentSubtitle",
        number: "999",
        icon: "fas fa-car-crash text-red-700",
        tagClass: "bg-red-100 text-red-800",
        detailKey: "road-accident"
      },
      {
        category: "Govt,National Info Service",
        titleKey: "cardNationalInfoTitle",
        subtitleKey: "cardNationalInfoSubtitle",
        number: "333",
        icon: "fas fa-info-circle text-blue-700",
        tagClass: "bg-blue-100 text-blue-800",
        detailKey: "national-info"
      },
      {
        category: "Govt,a2i",
        titleKey: "cardA2iTitle",
        subtitleKey: "cardA2iSubtitle",
        number: "333",
        icon: "fas fa-laptop-code text-indigo-700",
        tagClass: "bg-indigo-100 text-indigo-800",
        detailKey: "a2i"
      },
      {
        category: "Govt,Passport",
        titleKey: "cardPassportTitle",
        subtitleKey: "cardPassportSubtitle",
        number: "16445",
        icon: "fas fa-passport text-violet-700",
        tagClass: "bg-violet-100 text-violet-800",
        detailKey: "passport"
      },
      {
        category: "Govt,Election Commission",
        titleKey: "cardElectionTitle",
        subtitleKey: "cardElectionSubtitle",
        number: "105",
        icon: "fas fa-vote-yea text-slate-700",
        tagClass: "bg-slate-100 text-slate-800",
        detailKey: "election-commission"
      },
      {
        category: "Govt,Land Service",
        titleKey: "cardLandTitle",
        subtitleKey: "cardLandSubtitle",
        number: "16122",
        icon: "fas fa-map-marked-alt text-green-700",
        tagClass: "bg-green-100 text-green-800",
        detailKey: "land-service"
      },
      {
        category: "Govt,Union Parishad",
        titleKey: "cardUnionTitle",
        subtitleKey: "cardUnionSubtitle",
        number: "333",
        icon: "fas fa-landmark text-stone-700",
        tagClass: "bg-stone-100 text-stone-800",
        detailKey: "union-parishad"
      },
      {
        category: "Govt,Employee Welfare",
        titleKey: "cardEmployeeWelfareTitle",
        subtitleKey: "cardEmployeeWelfareSubtitle",
        number: "16130",
        icon: "fas fa-briefcase-medical text-purple-700",
        tagClass: "bg-purple-100 text-purple-800",
        detailKey: "employee-welfare"
      }
    ];

    services.forEach(service => {
      const card = document.createElement("div");
      card.className = "bg-white dark:bg-gray-800 text-black dark:text-white rounded-lg shadow-md p-4 relative service-card fade-up cursor-pointer";
      card.dataset.category = service.category;
      card.dataset.serviceKey = service.detailKey;
      card.innerHTML = `
        <i class="${service.icon} text-3xl mb-2"></i>
        <h3 onclick="openDetails('${service.detailKey}')" class="font-bold cursor-pointer hover:text-green-600 transition" data-i18n="${service.titleKey}">${escapeHtml(translations.en[service.titleKey])}</h3>
        <p class="text-sm text-gray-500" data-i18n="${service.subtitleKey}">${escapeHtml(translations.en[service.subtitleKey])}</p>
        <p class="text-lg font-semibold mt-2" data-number="${escapeHtml(service.number)}">${escapeHtml(service.number)}</p>
        <span class="${service.tagClass} px-2 py-1 rounded text-sm" data-i18n="${service.titleKey}">${escapeHtml(translations.en[service.titleKey])}</span>
        <button onclick="toggleFavorite(event, this)" class="absolute top-2 right-2 text-2xl">♡</button>
        <div class="mt-4 flex space-x-2">
          <button data-i18n="copy" class="bg-gray-200 text-gray-700 px-4 py-2 rounded flex-1 flex items-center justify-center"
            onclick="copyNumber(event,'${escapeHtml(service.number)}', this)">
            <i class="fas fa-copy mr-1"></i> Copy
          </button>
          <button data-i18n="call" class="bg-green-500 text-white px-4 py-2 rounded flex-1 flex items-center justify-center"
            onclick="makeCall(event,'${escapeHtml(translations.en[service.titleKey])}', '${escapeHtml(service.number)}','${service.detailKey}')">
            <i class="fas fa-phone mr-1"></i> Call
          </button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.dataset.additionalCardsRendered = "true";
  }

  const savedLang = localStorage.getItem("lang") || "en";
  renderAdditionalServiceCards();
  if (langSelect) {
    langSelect.value = savedLang;
    applyLanguage(savedLang);
    langSelect.addEventListener("change", function () {
      applyLanguage(this.value);
    });
  }

  // Counters
  let heartCount = Number.parseInt(localStorage.getItem("heart") || "0", 10);
  let coinCount = Number.parseInt(localStorage.getItem("coin") || "100", 10);
  let copyCount = Number.parseInt(localStorage.getItem("copy") || "0", 10);
  const favoriteKeys = new Set();

  const heartEl = document.getElementById("heart-count");
  const coinEl = document.getElementById("coin-count");
  const copyEl = document.getElementById("copy-count");

  function updateCounts() {
    localStorage.setItem("heart", String(heartCount));
    localStorage.setItem("coin", String(coinCount));
    localStorage.setItem("copy", String(copyCount));
    if (heartEl) heartEl.innerText = heartCount;
    if (coinEl) coinEl.innerText = coinCount;
    if (copyEl) copyEl.innerText = copyCount;
  }

  function postForm(url, data) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString()
    }).then(res => res.json());
  }

  function serviceKeyFromCard(card) {
    if (!card) return "general";
    if (card.dataset.serviceKey) return card.dataset.serviceKey;

    const detailsEl = card.querySelector("[onclick*='openDetails']");
    const detailsMatch = detailsEl?.getAttribute("onclick")?.match(/openDetails\('([^']+)'\)/);
    if (detailsMatch) {
      card.dataset.serviceKey = detailsMatch[1];
      return detailsMatch[1];
    }

    const i18nKey = card.querySelector("[data-i18n]")?.getAttribute("data-i18n");
    const knownKeys = {
      nationalTitle: "national-emergency",
      policeTitle: "police",
      fireTitle: "fire",
      ambulanceTitle: "ambulance",
      consumerTitle: "consumer",
      womenTitle: "women",
      antiTitle: "anti",
      electricTitle: "electric",
      bracTitle: "brac",
      railTitle: "rail"
    };
    if (knownKeys[i18nKey]) {
      card.dataset.serviceKey = knownKeys[i18nKey];
      return knownKeys[i18nKey];
    }

    const name = card.querySelector("h3")?.innerText || "custom";
    const number = card.querySelector("[data-number], .text-lg")?.innerText || "";
    const key = (name + "-" + number).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    card.dataset.serviceKey = key || "general";
    return card.dataset.serviceKey;
  }

  function serviceDataFromButton(btn) {
    const card = btn.closest(".service-card");
    const numberEl = card?.querySelector("[data-number]");
    return {
      service_key: serviceKeyFromCard(card),
      service_name: card?.querySelector("h3")?.innerText?.trim() || "Emergency Service",
      service_phone: numberEl?.getAttribute("data-number") ||
        numberEl?.innerText?.trim() ||
        card?.querySelector(".text-lg")?.innerText?.trim() ||
        "",
      service_category: card?.dataset.category || "General"
    };
  }

  function applyFavoriteStates() {
    document.querySelectorAll(".service-card").forEach(card => {
      const key = serviceKeyFromCard(card);
      const btn = card.querySelector("button[onclick*='toggleFavorite']");
      if (!btn) return;
      const active = favoriteKeys.has(key);
      btn.classList.toggle("text-red-500", active);
      btn.innerText = active ? "♥" : "♡";
    });
  }

  function syncProfileData() {
    if (!isLoggedIn) return;
    fetch("profile-data.php")
      .then(res => res.ok ? res.json() : Promise.reject(new Error("Not logged in")))
      .then(data => {
        if (data.status !== "success") return;

        heartCount = data.stats?.heart ?? 0;
        coinCount = data.stats?.coin ?? 100;
        copyCount = data.stats?.copy ?? 0;
        favoriteKeys.clear();
        (data.favorites || []).forEach(item => favoriteKeys.add(item.service_key));
        saveHistory(data.history || []);
        updateCounts();
        renderHistory();
        applyFavoriteStates();
      })
      .catch(() => {});
  }

  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem("callHistory")) || [];
    } catch {
      return [];
    }
  }

  function saveHistory(history) {
    localStorage.setItem("callHistory", JSON.stringify(history));
  }

  function addCallHistory(name, number, serviceKey = "general") {
    const history = getHistory();
    const now = new Date();
    history.push({
      id: Date.now(),
      service: serviceKey,
      name,
      number,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString()
    });
    saveHistory(history);

    if (isLoggedIn) {
      postForm("log-call.php", {
        service_name: name,
        service_phone: number,
        status: serviceKey
      })
        .then(data => {
          if (data.status === "success" && typeof data.coin === "number") {
            coinCount = data.coin;
            updateCounts();
          }
        })
        .catch(() => {});
    }
  }

  function renderHistory() {
    const historyList = document.getElementById("history-list");
    if (!historyList) return;
    const history = getHistory();
    if (history.length === 0) {
      historyList.innerHTML = '<li class="text-gray-400 text-center py-4">No calls yet</li>';
      return;
    }

    historyList.innerHTML = "";
    history.slice().reverse().forEach(item => {
      const li = document.createElement("li");
      li.className = "flex justify-between items-center bg-gray-50 dark:bg-gray-700 p-2 rounded mb-2";
      li.innerHTML = `
        <div>
          <p class="font-semibold text-sm">${escapeHtml(item.name)} - ${escapeHtml(item.number)}</p>
          <p class="text-xs text-gray-400">${escapeHtml(item.date)} | ${escapeHtml(item.time)}</p>
        </div>
        <button onclick="deleteHistory(${Number(item.id)})"
          class="bg-red-500 text-white px-2 py-1 rounded text-xs ml-2">x</button>
      `;
      historyList.appendChild(li);
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  window.deleteHistory = function (id) {
    saveHistory(getHistory().filter(item => item.id !== id));
    renderHistory();
    if (isLoggedIn) {
      postForm("call-history-action.php", { action: "delete", id }).catch(() => {});
    }
  };

  window.clearHistory = function () {
    localStorage.removeItem("callHistory");
    renderHistory();
    if (isLoggedIn) {
      postForm("call-history-action.php", { action: "clear" }).catch(() => {});
    }
  };

  window.toggleFavorite = function (event, btn) {
    if (event) event.stopPropagation();
    const service = serviceDataFromButton(btn);
    const isActive = favoriteKeys.has(service.service_key);

    if (isActive) favoriteKeys.delete(service.service_key);
    else favoriteKeys.add(service.service_key);

    btn.classList.toggle("text-red-500", !isActive);
    btn.innerText = isActive ? "♡" : "♥";
    heartCount = favoriteKeys.size;
    updateCounts();

    if (isLoggedIn) {
      postForm("add-fav.php", service)
        .then(data => {
          if (data.status === "success") {
            heartCount = data.heart;
            updateCounts();
          }
        })
        .catch(() => showToast("Favorite saved locally. Database is unavailable.", "error"));
    }
  };

  window.copyNumber = function (event, number) {
    if (event) event.stopPropagation();
    const onSuccess = () => {
      copyCount++;
      updateCounts();
      if (isLoggedIn) {
        postForm("update-stat.php", { action: "copy" })
          .then(data => {
            if (data.status === "success") {
              copyCount = data.stats.copy;
              updateCounts();
            }
          })
          .catch(() => {});
      }
      showToast("Copied: " + number, "success");
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(number).then(onSuccess).catch(() => fallbackCopy(number, onSuccess));
    } else {
      fallbackCopy(number, onSuccess);
    }
  };

  function fallbackCopy(text, onSuccess) {
    const input = document.createElement("input");
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    input.remove();
    onSuccess();
  }

  window.makeCall = function (event, name, number, serviceKey = "general") {
    if (event) event.stopPropagation();
    if (coinCount < 20) {
      showToast("Not enough coins! You need 20 coins to call.", "error");
      return;
    }
    coinCount -= 20;
    updateCounts();
    addCallHistory(name, number, serviceKey);
    renderHistory();
    showToast("Calling " + name + ": " + number, "success");
    setTimeout(() => {
      window.location.href = "tel:" + number;
    }, 700);
  };

  window.showToast = function (message, type = "success") {
    let toastBox = document.getElementById("toastBox");
    if (!toastBox) {
      toastBox = document.createElement("div");
      toastBox.id = "toastBox";
      toastBox.style.cssText = "position:fixed;top:20px;right:20px;z-index:9999;";
      document.body.appendChild(toastBox);
    }

    const toast = document.createElement("div");
    const bg = type === "success" ? "#16a34a" : "#dc2626";
    toast.style.cssText = `background:${bg};color:white;padding:12px 18px;border-radius:10px;
      margin-bottom:8px;box-shadow:0 4px 15px rgba(0,0,0,0.2);
      animation:slideIn 0.3s ease;font-size:14px;font-weight:500;max-width:280px;`;
    toast.innerText = message;
    toastBox.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  window.submitFeedback = function (formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    const message = form.querySelector("[name='message']")?.value.trim() || "";
    if (!message) {
      showToast("Please write your feedback first.", "error");
      return;
    }

    const data = new FormData(form);
    fetch("feedback-action.php", {
      method: "POST",
      body: new URLSearchParams(data).toString(),
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    })
      .then(res => res.json())
      .then(result => {
        if (result.status !== "success") throw new Error(result.message || "Feedback could not be saved.");
        form.reset();
        showToast("Thanks! Your feedback was saved.", "success");
      })
      .catch(err => showToast(err.message || "Feedback could not be saved.", "error"));
  };

  let sosAudioContext = null;
  let sosOscillator = null;
  let sosTimer = null;
  let sosLocation = null;
  let sosContacts = [];

  function renderSosWidget() {
    if (document.getElementById("sosButton")) return;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <button id="sosButton" class="sos-button" onclick="openSosModal()">SOS</button>
      <div id="sosModal" class="sos-modal hidden">
        <div class="sos-panel">
          <div class="sos-head">
            <div>
              <h2>Emergency Family Alert</h2>
              <p>Alarm, location, and ready-to-send family message.</p>
            </div>
            <button type="button" onclick="closeSosModal()" class="sos-close">x</button>
          </div>
          <div id="sosCountdown" class="sos-countdown">10</div>
          <p id="sosLocationText" class="sos-note">Location permission will be requested.</p>
          <label class="sos-label">Emergency contact</label>
          <select id="sosContactSelect" class="sos-input"></select>
          <input id="sosGuestPhone" class="sos-input hidden" type="tel" placeholder="Family phone / WhatsApp number">
          <textarea id="sosMessage" class="sos-input" rows="4"></textarea>
          <div class="sos-actions">
            <a id="sosWhatsapp" class="sos-action sos-whatsapp" target="_blank" rel="noopener">WhatsApp</a>
            <a id="sosSms" class="sos-action sos-sms">SMS</a>
            <button type="button" onclick="confirmSosAlert()" class="sos-action sos-confirm">Log Alert</button>
          </div>
          <button type="button" onclick="closeSosModal()" class="sos-cancel">Cancel Alarm</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    const style = document.createElement("style");
    style.innerText = `
      .sos-button{position:fixed;right:18px;bottom:18px;z-index:9998;width:68px;height:68px;border-radius:50%;border:0;background:#dc2626;color:#fff;font-weight:800;font-size:18px;box-shadow:0 12px 28px rgba(220,38,38,.35);cursor:pointer}
      .sos-modal{position:fixed;inset:0;background:rgba(15,23,42,.72);z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px}
      .sos-modal.hidden{display:none}
      .sos-panel{width:min(460px,100%);background:#fff;color:#111827;border-radius:14px;padding:18px;box-shadow:0 24px 70px rgba(0,0,0,.35)}
      .sos-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}
      .sos-head h2{font-size:20px;margin:0;color:#991b1b}
      .sos-head p,.sos-note{font-size:13px;color:#6b7280;margin:4px 0 0}
      .sos-close{border:0;background:#f3f4f6;border-radius:8px;padding:6px 10px;cursor:pointer}
      .sos-countdown{margin:14px auto;width:84px;height:84px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#fee2e2;color:#b91c1c;font-size:36px;font-weight:800}
      .sos-label{font-size:13px;font-weight:700;color:#374151;display:block;margin-top:10px}
      .sos-input{width:100%;border:1px solid #e5e7eb;border-radius:9px;padding:10px;margin-top:8px;font-size:14px}
      .sos-actions{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px}
      .sos-action{text-align:center;border:0;border-radius:9px;padding:10px;text-decoration:none;color:#fff;font-weight:700;font-size:13px;cursor:pointer}
      .sos-whatsapp{background:#16a34a}.sos-sms{background:#2563eb}.sos-confirm{background:#dc2626}
      .sos-cancel{width:100%;margin-top:10px;border:0;border-radius:9px;padding:10px;background:#f3f4f6;color:#374151;font-weight:700;cursor:pointer}
      @media(max-width:520px){.sos-actions{grid-template-columns:1fr}.sos-button{right:14px;bottom:14px}}
    `;
    document.head.appendChild(style);
  }

  window.openSosModal = function () {
    document.getElementById("sosModal")?.classList.remove("hidden");
    sosLocation = null;
    populateSosContacts();
    updateSosMessage();
    startSosAlarm();
    startSosCountdown();
    requestSosLocation();
  };

  window.closeSosModal = function () {
    document.getElementById("sosModal")?.classList.add("hidden");
    stopSosAlarm();
    if (sosTimer) clearInterval(sosTimer);
  };

  function populateSosContacts() {
    const select = document.getElementById("sosContactSelect");
    const guestInput = document.getElementById("sosGuestPhone");
    if (!select || !guestInput) return;

    select.innerHTML = '<option value="">Loading contacts...</option>';
    guestInput.classList.add("hidden");

    fetch("contact-action.php")
      .then(res => res.ok ? res.json() : Promise.reject(new Error("guest")))
      .then(data => {
        sosContacts = data.contacts || [];
        if (sosContacts.length === 0) throw new Error("no_contacts");
        select.innerHTML = sosContacts.map(contact =>
          `<option value="${Number(contact.id)}" data-phone="${escapeHtml(contact.phone)}">${escapeHtml(contact.contact_name)} - ${escapeHtml(contact.phone)}</option>`
        ).join("");
        select.onchange = updateSosLinks;
        updateSosLinks();
      })
      .catch(() => {
        sosContacts = [];
        select.innerHTML = '<option value="">Guest / temporary contact</option>';
        guestInput.classList.remove("hidden");
        guestInput.value = localStorage.getItem("guestEmergencyPhone") || "";
        guestInput.oninput = () => {
          localStorage.setItem("guestEmergencyPhone", guestInput.value.trim());
          updateSosLinks();
        };
        updateSosLinks();
      });
  }

  function requestSosLocation() {
    const locationText = document.getElementById("sosLocationText");
    if (!navigator.geolocation) {
      if (locationText) locationText.innerText = "Location is not supported on this browser.";
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        sosLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        if (locationText) locationText.innerText = "Location added to alert message.";
        updateSosMessage();
      },
      () => {
        if (locationText) locationText.innerText = "Location permission denied. Alert can still be sent.";
        updateSosMessage();
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function startSosCountdown() {
    let count = 10;
    const box = document.getElementById("sosCountdown");
    if (box) box.innerText = String(count);
    if (sosTimer) clearInterval(sosTimer);
    sosTimer = setInterval(() => {
      count -= 1;
      if (box) box.innerText = String(Math.max(count, 0));
      if (count <= 0) {
        clearInterval(sosTimer);
        confirmSosAlert();
      }
    }, 1000);
  }

  function startSosAlarm() {
    try {
      sosAudioContext = sosAudioContext || new (window.AudioContext || window.webkitAudioContext)();
      sosOscillator = sosAudioContext.createOscillator();
      const gain = sosAudioContext.createGain();
      sosOscillator.type = "square";
      sosOscillator.frequency.value = 880;
      gain.gain.value = 0.04;
      sosOscillator.connect(gain);
      gain.connect(sosAudioContext.destination);
      sosOscillator.start();
      if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
    } catch {}
  }

  function stopSosAlarm() {
    try {
      if (sosOscillator) sosOscillator.stop();
      sosOscillator = null;
      if (navigator.vibrate) navigator.vibrate(0);
    } catch {}
  }

  function selectedSosPhone() {
    const select = document.getElementById("sosContactSelect");
    const selected = select?.options[select.selectedIndex];
    return selected?.dataset.phone || document.getElementById("sosGuestPhone")?.value.trim() || "";
  }

  function updateSosMessage() {
    const userName = localStorage.getItem("userName") || "Someone";
    const locationUrl = sosLocation
      ? `https://maps.google.com/?q=${sosLocation.latitude},${sosLocation.longitude}`
      : "Location not available";
    const message = `Emergency Alert: ${userName} may need help. Last known location: ${locationUrl}. Please contact immediately.`;
    const field = document.getElementById("sosMessage");
    if (field) field.value = message;
    updateSosLinks();
  }

  function normalizePhoneForWhatsapp(phone) {
    const digits = phone.replace(/\D/g, "");
    if (digits.startsWith("01")) return "88" + digits;
    return digits;
  }

  function updateSosLinks() {
    const phone = selectedSosPhone();
    const message = document.getElementById("sosMessage")?.value || "";
    const whatsapp = document.getElementById("sosWhatsapp");
    const sms = document.getElementById("sosSms");
    if (whatsapp) whatsapp.href = phone ? `https://wa.me/${normalizePhoneForWhatsapp(phone)}?text=${encodeURIComponent(message)}` : "#";
    if (sms) sms.href = phone ? `sms:${phone}?body=${encodeURIComponent(message)}` : "#";
  }

  window.confirmSosAlert = function () {
    stopSosAlarm();
    if (sosTimer) clearInterval(sosTimer);
    const phone = selectedSosPhone();
    const message = document.getElementById("sosMessage")?.value || "";
    const contactId = document.getElementById("sosContactSelect")?.value || "";

    updateSosLinks();
    fetch("sos-action.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        contact_id: contactId,
        contact_phone: phone,
        latitude: sosLocation?.latitude ?? "",
        longitude: sosLocation?.longitude ?? "",
        message
      }).toString()
    })
      .then(res => res.json())
      .then(data => {
        if (data.status !== "success") throw new Error(data.message || "SOS alert could not be logged.");
        showToast("SOS alert logged. Use WhatsApp or SMS to send it now.", "success");
      })
      .catch(err => showToast(err.message || "SOS alert could not be logged.", "error"));
  };

  const searchInput = document.getElementById("searchInput");
  searchInput?.addEventListener("input", function () {
    const value = this.value.toLowerCase();
    document.querySelectorAll(".service-card").forEach(card => {
      card.style.display = card.innerText.toLowerCase().includes(value) ? "block" : "none";
    });
  });

  function hideSubcategoryLists() {
    document.querySelectorAll(".subcategory-list").forEach(list => {
      list.classList.add("hidden");
    });
  }

  window.filterCategory = function (category) {
    if (category === "all") hideSubcategoryLists();

    const selected = category === "all" ? [] : category.split(",").map(item => item.trim());
    document.querySelectorAll(".service-card").forEach(card => {
      const cardCategories = (card.getAttribute("data-category") || "")
        .split(",")
        .map(item => item.trim());
      const shouldShow = category === "all" || selected.some(item => cardCategories.includes(item));
      card.style.display = shouldShow ? "block" : "none";
    });
  };

  window.toggleCategoryGroup = function (category, button) {
    const currentList = button?.nextElementSibling;
    const shouldOpen = currentList?.classList.contains("hidden");

    hideSubcategoryLists();
    if (shouldOpen) {
      currentList.classList.remove("hidden");
      window.filterCategory(category);
    } else {
      window.filterCategory("all");
    }
  };

  window.toggleMenu = function () {
    document.getElementById("mobileMenu")?.classList.toggle("hidden");
  };

  window.openDetails = function (service) {
    window.location.href = "details.html?service=" + encodeURIComponent(service);
  };

  window.logout = function () {
    if (confirm("Do you want to logout?")) {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("role");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userName");
      window.location.href = "logout.php";
    }
  };

  const fadeEls = document.querySelectorAll(".fade-up");
  function checkFade() {
    fadeEls.forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight - 50) {
        el.classList.add("show");
      }
    });
  }
  window.addEventListener("scroll", checkFade);
  checkFade();

  function renderUserServices() {
    const container = document.getElementById("custom-services");
    if (!container) return;
    container.innerHTML = "";

    let services = [];
    try {
      services = JSON.parse(localStorage.getItem("services")) || [];
    } catch {
      services = [];
    }
    if (services.length === 0) return;

    const heading = document.createElement("h3");
    heading.className = "col-span-full text-lg font-bold mb-2 px-2";
    heading.innerText = "Admin Added Services";
    container.appendChild(heading);

    services.forEach(service => {
      const div = document.createElement("div");
      div.className = "bg-white dark:bg-gray-800 text-black dark:text-white rounded-lg shadow-md p-4 service-card fade-up";
      div.dataset.category = service.category || "Custom";
      div.innerHTML = `
        <h3 class="font-bold">${escapeHtml(service.name)}</h3>
        <p class="text-lg font-semibold mt-2">${escapeHtml(service.number)}</p>
        <span class="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm">${escapeHtml(service.category || "Custom")}</span>
        <div class="mt-4 flex gap-2">
          <button class="bg-gray-200 px-4 py-2 rounded flex-1 text-sm"
            onclick="copyNumber(event,'${escapeHtml(service.number)}')">Copy</button>
          <button class="bg-green-500 text-white px-4 py-2 rounded flex-1 text-sm"
            onclick="makeCall(event,'${escapeHtml(service.name)}','${escapeHtml(service.number)}','custom')">Call</button>
        </div>
      `;
      container.appendChild(div);
    });
  }

  updateCounts();
  renderHistory();
  renderUserServices();
  renderSosWidget();
  syncProfileData();
});

const style = document.createElement("style");
style.innerText = "@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}";
document.head.appendChild(style);
