// =====================================
// OpenAI MAIN JAVASCRIPT
// =====================================

// 🎯 بيانات الدخول
const LOGIN_EMAIL = "ggggddsd@gmail.com";
const LOGIN_PASSWORD = "12345678";

// 🎯 بيانات المستخدم
const USER_DATA = {
    fullName: "جعفر حسن عبدالله الحماده",
    email: "ggggddsd@gmail.com",
    phone: "+966505853025",
    country: "Saudi Arabia"
};

// 🎯 بيانات المحفظة (تبدأ من 0)
const WALLET_TOKEN_AMOUNT = 0;
const WALLET_BUY_PRICE = 1.00;

const WALLET_PRICE_PATTERN = [
    +0.01, +0.02, +0.06,
    -0.02, -0.01, -0.04,
    +0.02, +0.07, +0.06,
    -0.09, -0.02, -0.04,
    -0.50, -0.21, +0.15,
    -0.54, +0.65, +0.74,
    -0.20, +0.22, +0.66,
    +0.52, -0.25, +0.52
];

const STEP_SECONDS = 3;
const PATTERN_LENGTH = WALLET_PRICE_PATTERN.length;

// =====================================
// GET ELEMENTS
// =====================================

const getElement = (id) => document.getElementById(id);

const menuToggle = getElement("menuToggle");
const navLinks = document.querySelector(".nav-links");
const loginBtn = getElement("loginBtn");
const logoutBtn = getElement("logoutBtn");
const dashboardLogoutBtn = getElement("dashboardLogoutBtn");
const loginOverlay = getElement("loginOverlay");
const closeLogin = getElement("closeLogin");
const loginForm = getElement("loginForm");
const tradingDashboard = getElement("tradingDashboard");

// =====================================
// MOBILE MENU
// =====================================

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("active");
    });
}

// =====================================
// HIDE DASHBOARD ON START
// =====================================

if (tradingDashboard) {
    tradingDashboard.classList.add("hidden");
}

// =====================================
// LOGIN MODAL
// =====================================

if (loginBtn && loginOverlay) {
    loginBtn.addEventListener("click", function () {
        loginOverlay.classList.add("active");
    });
}

if (closeLogin && loginOverlay) {
    closeLogin.addEventListener("click", function () {
        loginOverlay.classList.remove("active");
    });
}

if (loginOverlay) {
    loginOverlay.addEventListener("click", function (e) {
        if (e.target === loginOverlay) {
            loginOverlay.classList.remove("active");
        }
    });
}

// =====================================
// OPEN DASHBOARD
// =====================================

function openDashboard() {
    if (!tradingDashboard) return;

    document.body.classList.add("dashboard-mode");
    tradingDashboard.classList.remove("hidden");

    if (loginOverlay) loginOverlay.classList.remove("active");
    if (loginBtn) loginBtn.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "inline-block";

    const sidebarUserName = document.getElementById("sidebarUserName");
    if (sidebarUserName) sidebarUserName.textContent = USER_DATA.fullName;

    const profileName = getElement("profileName");
    if (profileName) profileName.value = USER_DATA.fullName;

    const profileEmail = getElement("profileEmail");
    if (profileEmail) profileEmail.value = USER_DATA.email;

    const profilePhone = getElement("profilePhone");
    if (profilePhone) profilePhone.value = USER_DATA.phone;

    const avatar = USER_DATA.fullName.charAt(0);
    const userAvatar = getElement("userAvatar");
    const sidebarAvatar = getElement("sidebarAvatar");
    if (userAvatar) userAvatar.textContent = avatar;
    if (sidebarAvatar) sidebarAvatar.textContent = avatar;

    showPage("overview");
    startWalletPriceUpdater();
}

// =====================================
// LOGIN FORM SUBMIT
// =====================================

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = getElement("loginEmail").value.trim().toLowerCase();
        const password = getElement("loginPassword").value;

        if (email !== LOGIN_EMAIL.toLowerCase() || password !== LOGIN_PASSWORD) {
            alert("بيانات الدخول غير صحيحة");
            return;
        }

        localStorage.setItem("openaiLoggedIn", "true");
        loginForm.reset();
        openDashboard();
    });
}

// =====================================
// LOGOUT
// =====================================

function logoutUser() {
    localStorage.removeItem("openaiLoggedIn");

    if (tradingDashboard) tradingDashboard.classList.add("hidden");
    document.body.classList.remove("dashboard-mode");

    if (loginBtn) loginBtn.style.display = "inline-block";
    if (logoutBtn) logoutBtn.style.display = "none";

    if (loginOverlay) loginOverlay.classList.remove("active");
}

if (logoutBtn) logoutBtn.addEventListener("click", logoutUser);
if (dashboardLogoutBtn) dashboardLogoutBtn.addEventListener("click", logoutUser);

// =====================================
// SIDEBAR TOGGLE
// =====================================

const toggleSidebarBtn = getElement("toggleSidebarBtn");
const closeSidebarBtn = getElement("closeSidebarBtn");
const dashboardSidebar = getElement("dashboardSidebar");

if (toggleSidebarBtn && dashboardSidebar) {
    toggleSidebarBtn.addEventListener("click", function () {
        dashboardSidebar.classList.toggle("active");
    });
}

if (closeSidebarBtn && dashboardSidebar) {
    closeSidebarBtn.addEventListener("click", function () {
        dashboardSidebar.classList.remove("active");
    });
}

document.querySelectorAll(".sidebar-link").forEach(function (link) {
    link.addEventListener("click", function () {
        if (dashboardSidebar) dashboardSidebar.classList.remove("active");
    });
});

// =====================================
// DASHBOARD NAVIGATION
// =====================================

const sidebarItems = document.querySelectorAll(".sidebar-link");

function showPage(pageName) {
    const pages = document.querySelectorAll(".dashboard-page");

    pages.forEach(function (page) {
        page.classList.remove("active");
        page.classList.add("hidden");
    });

    const selectedPage = document.getElementById(pageName);

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
        selectedPage.classList.add("active");
    } else {
        console.error("Page Not Found:", pageName);
        return;
    }

    localStorage.setItem("openaiCurrentPage", pageName);

    document.querySelectorAll(".sidebar-link").forEach(function (item) {
        item.classList.remove("active");
        if (item.dataset.page === pageName) item.classList.add("active");
    });

    if (pageName === "trading") {
        setTimeout(function () {
            loadGoldChart();
        }, 100);
    }
}

sidebarItems.forEach(function (item) {
    item.addEventListener("click", function (e) {
        e.preventDefault();
        const pageName = this.dataset.page;
        if (pageName) showPage(pageName);
    });
});

document.querySelectorAll(".dashboard-actions button[data-page]").forEach(function (button) {
    button.addEventListener("click", function () {
        const pageName = this.dataset.page;
        if (pageName) showPage(pageName);
    });
});

const topbarDepositBtn = document.querySelector(".deposit-btn[data-page]");
if (topbarDepositBtn) {
    topbarDepositBtn.addEventListener("click", function () {
        const pageName = this.dataset.page;
        if (pageName) showPage(pageName);
    });
}

// =====================================
// GOLD CHART
// =====================================

let goldChartLoaded = false;

function loadGoldChart() {
    const chartElement = getElement("tradingview_gold");
    if (!chartElement) return;
    if (typeof TradingView === "undefined") return;
    if (goldChartLoaded) return;

    goldChartLoaded = true;

    new TradingView.widget({
        autosize: true,
        symbol: "OANDA:XAUUSD",
        interval: "60",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "ar",
        toolbar_bg: "#111d2d",
        enable_publishing: false,
        allow_symbol_change: true,
        container_id: "tradingview_gold"
    });
}

// =====================================
// PRESALE DETAILS (33 عملة)
// =====================================

const presaleTokens = {
    openai: {
        name: "OpenAI Token",
        symbol: "OPENAI",
        price: 0.025,
        target: 500000,
        raised: 325000,
        description: "OpenAI Token هي عملة رقمية مبتكرة تستفيد من تقنيات الذكاء الاصطناعي المتقدمة. تهدف إلى تسهيل المعاملات الرقمية وتوفير حلول ذكية للتمويل اللامركزي. تم تطويرها بواسطة فريق من خبراء الذكاء الاصطناعي والبلوكتشين.",
        features: [
            "مدعومة بتقنيات الذكاء الاصطناعي المتقدمة",
            "معاملات فورية بدون رسوم",
            "شبكة بلوكتشين عالية السرعة",
            "برنامج مكافآت للمستثمرين الأوائل",
            "تكامل مع المحافظ الرقمية الشهيرة",
            "حوكمة لامركزية للمستخدمين",
            "عقود ذكية قابلة للتخصيص",
            "أمان عالي مع تدقيق مستقل"
        ],
        history: [
            { date: "2026-01-01", price: 0.005 },
            { date: "2026-02-01", price: 0.009 },
            { date: "2026-03-01", price: 0.014 },
            { date: "2026-04-01", price: 0.018 },
            { date: "2026-05-01", price: 0.022 },
            { date: "2026-06-01", price: 0.025 }
        ]
    },
    bitcoin: {
        name: "Bitcoin",
        symbol: "BTC",
        price: 67420,
        target: 1000000,
        raised: 950000,
        description: "أول عملة رقمية في العالم، تم إطلاقها في 2009. تعتبر Bitcoin العملة الرقمية الأكثر شهرة وقيمة في السوق.",
        features: ["أول عملة رقمية", "مخزون محدود 21 مليون", "أمان عالي", "اعتماد عالمي واسع"],
        history: [
            { date: "2026-01-01", price: 50000 },
            { date: "2026-03-01", price: 58000 },
            { date: "2026-06-01", price: 67420 }
        ]
    },
    ethereum: {
        name: "Ethereum",
        symbol: "ETH",
        price: 3520,
        target: 500000,
        raised: 480000,
        description: "منصة العقود الذكية الرائدة، تتيح بناء تطبيقات لامركزية على بلوكتشينها.",
        features: ["عقود ذكية", "تطبيقات لامركزية", "شبكة قوية", "دعم واسع"],
        history: [
            { date: "2026-01-01", price: 2500 },
            { date: "2026-03-01", price: 3100 },
            { date: "2026-06-01", price: 3520 }
        ]
    },
    solana: {
        name: "Solana",
        symbol: "SOL",
        price: 182.40,
        target: 400000,
        raised: 350000,
        description: "بلوكتشين عالي السرعة مع رسوم منخفضة، منافس قوي للإيثيريوم.",
        features: ["سرعة عالية", "رسوم منخفضة", "نظام بيئي قوي", "دعم NFT"],
        history: [
            { date: "2026-01-01", price: 120 },
            { date: "2026-03-01", price: 160 },
            { date: "2026-06-01", price: 182.40 }
        ]
    },
    cardano: {
        name: "Cardano",
        symbol: "ADA",
        price: 0.58,
        target: 300000,
        raised: 250000,
        description: "بلوكتشين أكاديمي مدقق، يركز على الأمان والاستدامة.",
        features: ["بلوكتشين مدقق", "تطوير أكاديمي", "أمان عالي", "نظام حوكمة"],
        history: [
            { date: "2026-01-01", price: 0.35 },
            { date: "2026-03-01", price: 0.48 },
            { date: "2026-06-01", price: 0.58 }
        ]
    },
    xrp: {
        name: "XRP",
        symbol: "XRP",
        price: 0.62,
        target: 300000,
        raised: 280000,
        description: "عملة المدفوعات السريعة، تستخدم في المدفوعات الدولية.",
        features: ["سرعة المعاملات", "رسوم منخفضة", "مدفوعات دولية", "شراكات بنكية"],
        history: [
            { date: "2026-01-01", price: 0.45 },
            { date: "2026-03-01", price: 0.55 },
            { date: "2026-06-01", price: 0.62 }
        ]
    },
    polkadot: {
        name: "Polkadot",
        symbol: "DOT",
        price: 7.82,
        target: 200000,
        raised: 180000,
        description: "ربط البلوكشين ببعضها، يتيح التواصل بين الشبكات المختلفة.",
        features: ["ربط البلوكشين", "أمان مشترك", "توافق", "تطوير قوي"],
        history: [
            { date: "2026-01-01", price: 5.20 },
            { date: "2026-03-01", price: 6.50 },
            { date: "2026-06-01", price: 7.82 }
        ]
    },
    chainlink: {
        name: "Chainlink",
        symbol: "LINK",
        price: 18.45,
        target: 200000,
        raised: 180000,
        description: "أوراكل البيانات الرائد، يربط العقود الذكية ببيانات العالم الحقيقي.",
        features: ["أوراكل البيانات", "تكامل واسع", "أمان عالي", "بيانات موثوقة"],
        history: [
            { date: "2026-01-01", price: 12.50 },
            { date: "2026-03-01", price: 15.80 },
            { date: "2026-06-01", price: 18.45 }
        ]
    },
    polygon: {
        name: "Polygon",
        symbol: "MATIC",
        price: 0.82,
        target: 250000,
        raised: 200000,
        description: "حلول التوسع للإيثيريوم، يجعل المعاملات أسرع وأرخص.",
        features: ["توسع الإيثيريوم", "رسوم منخفضة", "سرعة عالية", "تكامل قوي"],
        history: [
            { date: "2026-01-01", price: 0.55 },
            { date: "2026-03-01", price: 0.70 },
            { date: "2026-06-01", price: 0.82 }
        ]
    },
    avalanche: {
        name: "Avalanche",
        symbol: "AVAX",
        price: 36.80,
        target: 300000,
        raised: 250000,
        description: "بلوكتشين سريع ومرن، يدعم تطبيقات لامركزية متنوعة.",
        features: ["سرعة عالية", "مرونة", "دعم DeFi", "تطوير قوي"],
        history: [
            { date: "2026-01-01", price: 25 },
            { date: "2026-03-01", price: 31 },
            { date: "2026-06-01", price: 36.80 }
        ]
    },
    dogecoin: {
        name: "Dogecoin",
        symbol: "DOGE",
        price: 0.14,
        target: 200000,
        raised: 180000,
        description: "عملة الميم الشهيرة، بدأت كمزحة وأصبحت من أشهر العملات.",
        features: ["شعبية كبيرة", "مجتمع قوي", "مدفوعات سريعة", "اعتماد تجاري"],
        history: [
            { date: "2026-01-01", price: 0.08 },
            { date: "2026-03-01", price: 0.11 },
            { date: "2026-06-01", price: 0.14 }
        ]
    },
    shiba: {
        name: "Shiba Inu",
        symbol: "SHIB",
        price: 0.000025,
        target: 150000,
        raised: 130000,
        description: "عملة الميم الثانية، منافسة Dogecoin.",
        features: ["مجتمع قوي", "نظام بيئي", "اعتماد تجاري", "تطوير مستمر"],
        history: [
            { date: "2026-01-01", price: 0.000010 },
            { date: "2026-03-01", price: 0.000018 },
            { date: "2026-06-01", price: 0.000025 }
        ]
    },
    litecoin: {
        name: "Litecoin",
        symbol: "LTC",
        price: 84.20,
        target: 250000,
        raised: 220000,
        description: "فضة العملات الرقمية، سريعة وموثوقة للمدفوعات.",
        features: ["سرعته", "موثوقية", "مدفوعات", "اعتماد واسع"],
        history: [
            { date: "2026-01-01", price: 60 },
            { date: "2026-03-01", price: 72 },
            { date: "2026-06-01", price: 84.20 }
        ]
    },
    uniswap: {
        name: "Uniswap",
        symbol: "UNI",
        price: 11.40,
        target: 200000,
        raised: 180000,
        description: "منصة التبادل اللامركزي الرائدة، تتيح تبادل العملات بدون وسيط.",
        features: ["تبادل لامركزي", "سيولة عالية", "حوكمة", "رسوم منخفضة"],
        history: [
            { date: "2026-01-01", price: 7 },
            { date: "2026-03-01", price: 9 },
            { date: "2026-06-01", price: 11.40 }
        ]
    },
    aave: {
        name: "Aave",
        symbol: "AAVE",
        price: 98.50,
        target: 200000,
        raised: 180000,
        description: "منصة الإقراض اللامركزي، تتيح إقراض واستعارة الأصول الرقمية.",
        features: ["إقراض لامركزي", "ضمانات", "أسواق متنوعة", "حوكمة"],
        history: [
            { date: "2026-01-01", price: 65 },
            { date: "2026-03-01", price: 82 },
            { date: "2026-06-01", price: 98.50 }
        ]
    },
    compound: {
        name: "Compound",
        symbol: "COMP",
        price: 52.30,
        target: 150000,
        raised: 130000,
        description: "بروتوكول الإقراض اللامركزي، يتيح إقراض واستعارة الأصول.",
        features: ["إقراض", "استعارة", "حوكمة", "أسواق"],
        history: [
            { date: "2026-01-01", price: 35 },
            { date: "2026-03-01", price: 45 },
            { date: "2026-06-01", price: 52.30 }
        ]
    },
    maker: {
        name: "Maker",
        symbol: "MKR",
        price: 1850,
        target: 250000,
        raised: 220000,
        description: "عملة مستقرة لامركزية، تدعم DAI.",
        features: ["عملة مستقرة", "حوكمة", "ضمانات", "استقرار"],
        history: [
            { date: "2026-01-01", price: 1400 },
            { date: "2026-03-01", price: 1650 },
            { date: "2026-06-01", price: 1850 }
        ]
    },
    filecoin: {
        name: "Filecoin",
        symbol: "FIL",
        price: 5.80,
        target: 150000,
        raised: 130000,
        description: "تخزين لامركزي، يتيح تخزين البيانات بطريقة آمنة.",
        features: ["تخزين لامركزي", "أمان", "سرعة", "تطبيقات"],
        history: [
            { date: "2026-01-01", price: 3.80 },
            { date: "2026-03-01", price: 4.80 },
            { date: "2026-06-01", price: 5.80 }
        ]
    },
    thegraph: {
        name: "The Graph",
        symbol: "GRT",
        price: 0.22,
        target: 150000,
        raised: 130000,
        description: "فهرسة البلوكشين، يتيح البحث في البيانات.",
        features: ["فهرسة", "بحث", "تطبيقات", "بيانات"],
        history: [
            { date: "2026-01-01", price: 0.15 },
            { date: "2026-03-01", price: 0.18 },
            { date: "2026-06-01", price: 0.22 }
        ]
    },
    decentraland: {
        name: "Decentraland",
        symbol: "MANA",
        price: 0.48,
        target: 150000,
        raised: 130000,
        description: "عالم افتراضي لامركزي، يتيح إنشاء وتجربة عوالم افتراضية.",
        features: ["عالم افتراضي", "لامركزي", "تطبيقات", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.32 },
            { date: "2026-03-01", price: 0.40 },
            { date: "2026-06-01", price: 0.48 }
        ]
    },
    sandbox: {
        name: "The Sandbox",
        symbol: "SAND",
        price: 0.42,
        target: 150000,
        raised: 130000,
        description: "عالم ألعاب افتراضي، يتيح إنشاء وتجربة ألعاب.",
        features: ["ألعاب افتراضية", "لامركزي", "تطبيقات", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.28 },
            { date: "2026-03-01", price: 0.35 },
            { date: "2026-06-01", price: 0.42 }
        ]
    },
    axie: {
        name: "Axie Infinity",
        symbol: "AXS",
        price: 7.20,
        target: 150000,
        raised: 130000,
        description: "ألعاب بلوكتشين، يتيح لعب وربح.",
        features: ["ألعاب", "ربح", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 5 },
            { date: "2026-03-01", price: 6 },
            { date: "2026-06-01", price: 7.20 }
        ]
    },
    enjin: {
        name: "Enjin Coin",
        symbol: "ENJ",
        price: 0.38,
        target: 150000,
        raised: 130000,
        description: "عملة الألعاب الرقمية، تدعم الأصول الافتراضية.",
        features: ["ألعاب", "أصول افتراضية", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.25 },
            { date: "2026-03-01", price: 0.32 },
            { date: "2026-06-01", price: 0.38 }
        ]
    },
    chiliz: {
        name: "Chiliz",
        symbol: "CHZ",
        price: 0.095,
        target: 150000,
        raised: 130000,
        description: "عملة الرياضة الرقمية، تدعم العملات الرياضية.",
        features: ["رياضة", "عملات رياضية", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.06 },
            { date: "2026-03-01", price: 0.08 },
            { date: "2026-06-01", price: 0.095 }
        ]
    },
    bat: {
        name: "Basic Attention",
        symbol: "BAT",
        price: 0.28,
        target: 150000,
        raised: 130000,
        description: "عملة الإعلانات الرقمية، تدعم متصفح Brave.",
        features: ["إعلانات", "متصفح Brave", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.18 },
            { date: "2026-03-01", price: 0.23 },
            { date: "2026-06-01", price: 0.28 }
        ]
    },
    zcash: {
        name: "Zcash",
        symbol: "ZEC",
        price: 28.60,
        target: 150000,
        raised: 130000,
        description: "عملة الخصوصية، تدعم المعاملات الخاصة.",
        features: ["خصوصية", "أمان", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 20 },
            { date: "2026-03-01", price: 24 },
            { date: "2026-06-01", price: 28.60 }
        ]
    },
    monero: {
        name: "Monero",
        symbol: "XMR",
        price: 168.40,
        target: 150000,
        raised: 130000,
        description: "عملة الخصوصية الأولى، تدعم المعاملات الخاصة.",
        features: ["خصوصية", "أمان", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 120 },
            { date: "2026-03-01", price: 145 },
            { date: "2026-06-01", price: 168.40 }
        ]
    },
    dash: {
        name: "Dash",
        symbol: "DASH",
        price: 28.20,
        target: 150000,
        raised: 130000,
        description: "عملة المدفوعات السريعة، تدعم المعاملات الفورية.",
        features: ["مدفوعات", "سرعة", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 20 },
            { date: "2026-03-01", price: 24 },
            { date: "2026-06-01", price: 28.20 }
        ]
    },
    neo: {
        name: "Neo",
        symbol: "NEO",
        price: 14.80,
        target: 150000,
        raised: 130000,
        description: "بلوكتشين ذكي، يدعم العقود الذكية.",
        features: ["عقود ذكية", "لامركزي", "تطبيقات", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 10 },
            { date: "2026-03-01", price: 12 },
            { date: "2026-06-01", price: 14.80 }
        ]
    },
    eos: {
        name: "EOS",
        symbol: "EOS",
        price: 0.82,
        target: 150000,
        raised: 130000,
        description: "بلوكتشين للمطورين، يدعم التطبيقات اللامركزية.",
        features: ["تطوير", "لامركزي", "تطبيقات", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.55 },
            { date: "2026-03-01", price: 0.70 },
            { date: "2026-06-01", price: 0.82 }
        ]
    },
    tezos: {
        name: "Tezos",
        symbol: "XTZ",
        price: 0.98,
        target: 150000,
        raised: 130000,
        description: "بلوكتشين ذاتي التعديل، يدعم التطوير المستمر.",
        features: ["تعديل ذاتي", "لامركزي", "تطبيقات", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.65 },
            { date: "2026-03-01", price: 0.82 },
            { date: "2026-06-01", price: 0.98 }
        ]
    },
    algorand: {
        name: "Algorand",
        symbol: "ALGO",
        price: 0.18,
        target: 150000,
        raised: 130000,
        description: "بلوكتشين فائق السرعة، يدعم التطبيقات اللامركزية.",
        features: ["سرعة", "لامركزي", "تطبيقات", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.12 },
            { date: "2026-03-01", price: 0.15 },
            { date: "2026-06-01", price: 0.18 }
        ]
    },
    vechain: {
        name: "VeChain",
        symbol: "VET",
        price: 0.035,
        target: 150000,
        raised: 130000,
        description: "بلوكتشين للسلاسل التوريدية، يدعم تتبع المنتجات.",
        features: ["سلاسل توريدية", "تتبع", "لامركزي", "مجتمع"],
        history: [
            { date: "2026-01-01", price: 0.022 },
            { date: "2026-03-01", price: 0.028 },
            { date: "2026-06-01", price: 0.035 }
        ]
    }
};

function showPresaleDetails(tokenKey) {
    const token = presaleTokens[tokenKey];
    if (!token) return;

    const content = getElement("presaleDetailsContent");
    if (!content) return;

    const progress = token.target > 0 ? Math.min(100, Math.round((token.raised / token.target) * 100)) : 0;

    content.innerHTML = `
        <div class="dashboard-heading">
            <div><h1>${token.name}</h1><p>${token.symbol}</p></div>
        </div>

        <div class="balance-grid">
            <div class="balance-card"><span>السعر الحالي</span><h2>$${token.price}</h2><p>لكل ${token.symbol}</p></div>
            <div class="balance-card"><span>الهدف</span><h2>$${token.target.toLocaleString()}</h2><p>إجمالي المطلوب</p></div>
            <div class="balance-card"><span>تم جمعه</span><h2 class="positive">$${token.raised.toLocaleString()}</h2><p>${progress}% من الهدف</p></div>
        </div>

        <div class="dashboard-box">
            <h2>عن العملة</h2>
            <p style="color: #d5dbe6; line-height: 1.9; font-size: 14px;">${token.description}</p>
        </div>

        <div class="dashboard-box">
            <h2>المميزات</h2>
            <ul style="color: #d5dbe6; line-height: 2; padding-right: 20px;">
                ${token.features.map(f => `<li>${f}</li>`).join("")}
            </ul>
        </div>

        <div class="dashboard-box">
            <h2>سجل الأسعار</h2>
            <table class="dashboard-table">
                <thead><tr><th>التاريخ</th><th>السعر</th><th>التغيير</th></tr></thead>
                <tbody>
                    ${token.history.map((item, i) => {
                        let change = "-";
                        let changeClass = "";
                        if (i > 0) {
                            const prev = token.history[i - 1].price;
                            const pct = ((item.price - prev) / prev * 100).toFixed(2);
                            change = (pct >= 0 ? "+" : "") + pct + "%";
                            changeClass = pct >= 0 ? "positive" : "negative";
                        }
                        return `<tr><td>${item.date}</td><td>$${item.price}</td><td class="${changeClass}">${change}</td></tr>`;
                    }).join("")}
                </tbody>
            </table>
        </div>
    `;

    showPage("presaleDetails");
}

document.querySelectorAll(".presale-btn[data-token]").forEach(function (button) {
    button.addEventListener("click", function () {
        const tokenKey = this.dataset.token;
        if (tokenKey) showPresaleDetails(tokenKey);
    });
});

const backToPresale = getElement("backToPresale");
if (backToPresale) {
    backToPresale.addEventListener("click", function () {
        showPage("dashboardPresale");
    });
}

// =====================================
// WALLET LIVE PRICE
// =====================================

let WALLET_START_TIME = Number(localStorage.getItem("openaiWalletStartTime"));
if (!WALLET_START_TIME) {
    WALLET_START_TIME = Date.now();
    localStorage.setItem("openaiWalletStartTime", WALLET_START_TIME);
}

let walletInterval = null;

function calculatePriceAtTime() {
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - WALLET_START_TIME) / 1000);
    const currentStep = Math.floor(elapsedSeconds / STEP_SECONDS);
    const patternIndex = currentStep % PATTERN_LENGTH;

    const cycleTotal = WALLET_PRICE_PATTERN.reduce((a, b) => a + b, 0);
    const completedCycles = Math.floor(currentStep / PATTERN_LENGTH);

    let price = WALLET_BUY_PRICE + (completedCycles * cycleTotal);

    for (let i = 0; i <= patternIndex; i++) {
        price += WALLET_PRICE_PATTERN[i];
    }

    return Math.min(5.00, Math.max(0.01, price));
}

function renderWalletPrice() {
    const walletCurrentPrice = calculatePriceAtTime();

    const totalValue = walletCurrentPrice * WALLET_TOKEN_AMOUNT;
    const profit = (walletCurrentPrice - WALLET_BUY_PRICE) * WALLET_TOKEN_AMOUNT;

    const priceFormatted = "$" + walletCurrentPrice.toFixed(2);
    const totalFormatted = "$0.00";
    const profitFormatted = "$0.00";
    const profitPercentFormatted = "+0.00%";

    const priceClass = walletCurrentPrice > WALLET_BUY_PRICE ? "wallet-price-up" : walletCurrentPrice < WALLET_BUY_PRICE ? "wallet-price-down" : "wallet-price-neutral";

    const elements = {
        currentPrice: getElement("walletCurrentPrice"),
        totalValue: getElement("walletTotalValue"),
        priceChange: getElement("walletPriceChange"),
        rowPrice: getElement("walletRowPrice"),
        rowValue: getElement("walletRowValue"),
        rowProfit: getElement("walletRowProfit"),
        topbar: getElement("topbarBalance"),
        overviewTotal: getElement("overviewTotal"),
        overviewAvailable: getElement("overviewAvailable"),
        overviewProfit: getElement("overviewProfit"),
        withdrawAvailable: getElement("withdrawAvailable")
    };

    if (elements.currentPrice) {
        elements.currentPrice.textContent = priceFormatted;
        elements.currentPrice.className = priceClass;
    }
    if (elements.totalValue) elements.totalValue.textContent = totalFormatted;
    if (elements.priceChange) {
        elements.priceChange.textContent = profitPercentFormatted;
        elements.priceChange.className = "wallet-price-neutral";
    }
    if (elements.rowPrice) {
        elements.rowPrice.textContent = priceFormatted;
        elements.rowPrice.className = priceClass;
    }
    if (elements.rowValue) elements.rowValue.textContent = totalFormatted;
    if (elements.rowProfit) {
        elements.rowProfit.textContent = profitFormatted + " (" + profitPercentFormatted + ")";
        elements.rowProfit.className = "wallet-profit-neutral";
    }
    if (elements.topbar) elements.topbar.textContent = totalFormatted;
    if (elements.overviewTotal) elements.overviewTotal.textContent = totalFormatted;
    if (elements.overviewAvailable) elements.overviewAvailable.textContent = totalFormatted;
    if (elements.overviewProfit) {
        elements.overviewProfit.textContent = profitFormatted;
        elements.overviewProfit.className = "wallet-profit-neutral";
    }
    if (elements.withdrawAvailable) elements.withdrawAvailable.textContent = totalFormatted;
}

function startWalletPriceUpdater() {
    if (walletInterval) return;
    renderWalletPrice();
    walletInterval = setInterval(renderWalletPrice, 1000);
}

// =====================================
// RESTORE SESSION
// =====================================

window.addEventListener("DOMContentLoaded", function () {
    const isLoggedIn = localStorage.getItem("openaiLoggedIn");

    if (isLoggedIn === "true") {
        openDashboard();
    }
});

// =====================================
// CONFIRM DEPOSIT
// =====================================

const confirmDepositBtn = getElement("confirmDepositBtn");

if (confirmDepositBtn) {
    confirmDepositBtn.addEventListener("click", function () {
        const amount = Number(getElement("depositAmount")?.value);
        const reference = getElement("depositReference")?.value.trim();

        if (!amount || amount <= 0) {
            alert("من فضلك أدخل مبلغ إيداع صحيح.");
            return;
        }

        if (!reference) {
            alert("من فضلك أدخل رقم العملية / المرجع.");
            return;
        }

        alert(`تم استلام طلب الإيداع بمبلغ $${amount}.\nرقم المرجع: ${reference}`);
        getElement("depositAmount").value = "";
        getElement("depositReference").value = "";
        getElement("depositNotes").value = "";
    });
}

console.log("OPENAI MAIN JS IS WORKING");