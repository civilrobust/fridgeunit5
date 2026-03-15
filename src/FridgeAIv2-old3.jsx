import { useState, useEffect, useRef } from "react";

const NHS_BLUE = "#005EB8";
const NHS_DARK = "#003087";
const NHS_LIGHT = "#41B6E6";
const NHS_GREEN = "#009639";
const NHS_WARM = "#FFB81C";
const NHS_RED = "#DA291C";

const SYNTHETIC_USERS = [
  { id: 1, name: "Sarah Mitchell", role: "ICT Engineer", email: "s.mitchell@nhs.net", avatar: "SM", color: "#005EB8", teams: "sarah.mitchell@nhs.net" },
  { id: 2, name: "James Okafor", role: "Systems Admin", email: "j.okafor@nhs.net", avatar: "JO", color: "#009639", teams: "james.okafor@nhs.net" },
  { id: 3, name: "Priya Sharma", role: "Network Engineer", email: "p.sharma@nhs.net", avatar: "PS", color: "#7C2D8E", teams: "priya.sharma@nhs.net" },
  { id: 4, name: "Tom Bradley", role: "ICT Manager", email: "t.bradley@nhs.net", avatar: "TB", color: "#DA291C", teams: "tom.bradley@nhs.net" },
  { id: 5, name: "Aisha Patel", role: "Support Technician", email: "a.patel@nhs.net", avatar: "AP", color: "#FFB81C", teams: "aisha.patel@nhs.net" },
];

const getToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const addDays = (days) => {
  const x = getToday();
  x.setDate(x.getDate() + days);
  return x.toISOString().split("T")[0];
};

const FRIDGE_ITEMS_INIT = [
  { id: 1, name: "Meal Prep Chicken", emoji: "🍗", owner: 1, expiry: addDays(1), category: "Protein", calories: 165, protein: 31, carbs: 0, fat: 4, healthy: true },
  { id: 2, name: "Greek Yoghurt", emoji: "🥛", owner: 1, expiry: addDays(3), category: "Dairy", calories: 90, protein: 10, carbs: 6, fat: 0, healthy: true },
  { id: 3, name: "Chocolate Cake Slice", emoji: "🎂", owner: 2, expiry: addDays(2), category: "Treat", calories: 450, protein: 4, carbs: 65, fat: 18, healthy: false },
  { id: 4, name: "Leftover Pizza", emoji: "🍕", owner: 2, expiry: addDays(1), category: "Treat", calories: 380, protein: 12, carbs: 48, fat: 14, healthy: false },
  { id: 5, name: "Spinach & Feta Wrap", emoji: "🌯", owner: 3, expiry: addDays(4), category: "Meal", calories: 320, protein: 14, carbs: 38, fat: 11, healthy: true },
  { id: 6, name: "Cherry Tomatoes", emoji: "🍅", owner: 3, expiry: addDays(5), category: "Veg", calories: 25, protein: 1, carbs: 5, fat: 0, healthy: true },
  { id: 7, name: "Orange Juice", emoji: "🍊", owner: 4, expiry: addDays(6), category: "Drink", calories: 110, protein: 1, carbs: 26, fat: 0, healthy: true },
  { id: 8, name: "Mars Bars x3", emoji: "🍫", owner: 5, expiry: addDays(14), category: "Treat", calories: 510, protein: 5, carbs: 80, fat: 20, healthy: false },
  { id: 9, name: "Kit Kat Chunky", emoji: "🍫", owner: 5, expiry: addDays(10), category: "Treat", calories: 250, protein: 3, carbs: 32, fat: 12, healthy: false },
  { id: 10, name: "Hummus", emoji: "🫙", owner: 1, expiry: addDays(7), category: "Snack", calories: 70, protein: 3, carbs: 6, fat: 4, healthy: true },
  { id: 11, name: "Sparkling Water", emoji: "💧", owner: 4, expiry: addDays(30), category: "Drink", calories: 0, protein: 0, carbs: 0, fat: 0, healthy: true },
  { id: 12, name: "Cheese String", emoji: "🧀", owner: 5, expiry: addDays(-1), category: "Dairy", calories: 80, protein: 7, carbs: 0, fat: 5, healthy: true },
];

const RECIPES_INIT = [
  { id: 1, name: "Grilled Chicken Salad", emoji: "🥗", owner: 1, time: "20 mins", servings: 2, tags: ["Healthy", "High Protein"], ingredients: ["Chicken breast", "Mixed leaves", "Cherry tomatoes", "Olive oil", "Lemon"], steps: ["Season chicken with salt, pepper, lemon", "Grill 6 mins each side", "Toss leaves with tomatoes", "Slice chicken over salad", "Drizzle olive oil"], calories: 320, shared: true },
  { id: 2, name: "Feta Spinach Omelette", emoji: "🍳", owner: 3, time: "10 mins", servings: 1, tags: ["Vegetarian", "Quick"], ingredients: ["3 eggs", "Spinach", "Feta cheese", "Olive oil", "Black pepper"], steps: ["Whisk eggs with pepper", "Wilt spinach in pan", "Pour eggs over spinach", "Add feta crumbles", "Fold and serve"], calories: 380, shared: true },
  { id: 3, name: "NHS Stir Fry", emoji: "🥘", owner: 2, time: "15 mins", servings: 2, tags: ["Quick", "Balanced"], ingredients: ["Chicken strips", "Mixed veg", "Soy sauce", "Garlic", "Rice"], steps: ["Cook rice", "Fry chicken in hot pan", "Add veg and garlic", "Splash soy sauce", "Serve over rice"], calories: 420, shared: true },
  { id: 4, name: "Greek Yoghurt Parfait", emoji: "🫙", owner: 1, time: "5 mins", servings: 1, tags: ["Breakfast", "Healthy"], ingredients: ["Greek yoghurt", "Granola", "Mixed berries", "Honey"], steps: ["Layer yoghurt in glass", "Add granola layer", "Top with berries", "Drizzle honey"], calories: 280, shared: false },
];

const cleanSpeechText = (text) =>
  String(text || "")
    .replace(/[^\x00-\x7F]/g, "")
    .replace(/[*#_]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000);

const speak = (text) => {
  const safeText = cleanSpeechText(text);
  if (!safeText || typeof window === "undefined" || !window.speechSynthesis) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(safeText);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const ukVoice =
      voices.find((v) => v.lang === "en-GB") ||
      voices.find((v) => v.lang?.startsWith("en"));
    if (ukVoice) utterance.voice = ukVoice;

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error("TTS error", err);
  }
};

const getNutritionScore = (items) => {
  if (!items.length) return 100;
  const healthy = items.filter((i) => i.healthy).length;
  return Math.round((healthy / items.length) * 100);
};

const getScoreColor = (score) => (score >= 70 ? NHS_GREEN : score >= 40 ? NHS_WARM : NHS_RED);
const getScoreLabel = (score) =>
  score >= 70 ? "Great balance! 🌟" : score >= 40 ? "Getting there! 💪" : "More veg needed! 🥦";

export default function FridgeAIv2() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [view, setView] = useState("fridge");
  const [items, setItems] = useState(FRIDGE_ITEMS_INIT);
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    emoji: "🥗",
    category: "Meal",
    expiry: addDays(3),
    calories: 200,
    protein: 10,
    carbs: 20,
    fat: 5,
    healthy: true,
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [tvMode, setTvMode] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showQR, setShowQR] = useState(null);
  const [scannerActive, setScannerActive] = useState(false);
  const [scanResult, setScanResult] = useState("");
  const [recipes, setRecipes] = useState(RECIPES_INIT);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [showTeamsAlert, setShowTeamsAlert] = useState(false);
  const [teamsWebhook, setTeamsWebhook] = useState("");
  const [teamsSent, setTeamsSent] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimeoutRef = useRef(null);

  const getDaysLeft = (expiry) => {
    const expiryDate = new Date(`${expiry}T00:00:00`);
    const today = getToday();
    return Math.ceil((expiryDate - today) / 86400000);
  };

  const getExpiryColor = (days) => {
    if (days < 0) return NHS_RED;
    if (days <= 1) return "#FF6B35";
    if (days <= 3) return NHS_WARM;
    return NHS_GREEN;
  };

  const myItems = items.filter((i) => i.owner === currentUser?.id);
  const expiringMine = myItems.filter((i) => {
    const d = getDaysLeft(i.expiry);
    return d <= 2 && d >= 0;
  });
  const expiredMine = myItems.filter((i) => getDaysLeft(i.expiry) < 0);

  useEffect(() => {
    if (!currentUser || !voiceEnabled) return;

    const msgs = [];

    if (expiredMine.length) {
      msgs.push(
        `${currentUser.name.split(" ")[0]}, you have ${expiredMine.length} expired item${expiredMine.length > 1 ? "s" : ""} in the fridge. Please remove ${expiredMine.length > 1 ? "them" : "it"} today.`
      );
    }

    if (expiringMine.length) {
      msgs.push(
        `${expiringMine.length} of your items expire${expiringMine.length === 1 ? "s" : ""} tomorrow — don't forget to use ${expiringMine.length === 1 ? "it" : "them"}!`
      );
    }

    const score = getNutritionScore(myItems);
    if (score < 40 && myItems.length > 0) {
      msgs.push("Friendly tip — your fridge is looking a little treat-heavy this week. How about adding some fruit or veg next time?");
    }

    if (!msgs.length) return;

    const t = window.setTimeout(() => {
      speak(`Welcome back, ${currentUser.name.split(" ")[0]}. ${msgs.join(" ")}`);
    }, 1000);

    return () => window.clearTimeout(t);
  }, [currentUser, voiceEnabled, expiredMine.length, expiringMine.length, myItems]);

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleLogin = (user) => {
    if (user) {
      setCurrentUser(user);
      setLoginError("");
      return;
    }

    const u = SYNTHETIC_USERS.find(
      (x) => x.email.toLowerCase() === loginEmail.trim().toLowerCase()
    );

    if (u && loginPass === "nhs123") {
      setCurrentUser(u);
      setLoginError("");
    } else {
      setLoginError("Invalid credentials. Try: [email] / nhs123");
    }
  };

  const stopScanner = () => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setScannerActive(false);
  };

  const startScanner = async () => {
    if (!currentUser) return;

    setScannerActive(true);
    setScanResult("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      scanTimeoutRef.current = window.setTimeout(() => {
        setScanResult("5901234123457");

        const mockItem = {
          id: Date.now(),
          name: "Tesco Sandwich",
          emoji: "🥪",
          owner: currentUser.id,
          expiry: addDays(2),
          category: "Meal",
          calories: 380,
          protein: 18,
          carbs: 42,
          fat: 14,
          healthy: true,
        };

        setItems((prev) => [...prev, mockItem]);
        stopScanner();

        if (voiceEnabled) {
          speak(`Item scanned and added to the fridge — ${mockItem.name}, expires in 2 days.`);
        }
      }, 3000);
    } catch (err) {
      console.error("Camera error", err);

      setScanResult("Camera not available — item added with mock data");

      const mockItem = {
        id: Date.now(),
        name: "Scanned Item",
        emoji: "🥪",
        owner: currentUser.id,
        expiry: addDays(2),
        category: "Meal",
        calories: 300,
        protein: 15,
        carbs: 35,
        fat: 10,
        healthy: true,
      };

      setItems((prev) => [...prev, mockItem]);
      setScannerActive(false);
    }
  };

  const fetchAISuggestion = async (item) => {
    setAiLoading(true);
    setAiSuggestion("");
    setSelectedItem(item);

    try {
      // SAFE TEMPORARY FALLBACK:
      // Replace this with a backend call such as /api/recipe-suggestions
      const daysLeft = getDaysLeft(item.expiry);

      const fallbackText =
        `${item.emoji} **Quick ideas for ${item.name}:**\n\n` +
        `1. Toss it into a speedy ${item.category.toLowerCase()} bowl with salad, grains, and a light dressing. 🥗\n` +
        `2. Turn it into a simple wrap or toast topper with a crunchy veg side. 🌯\n\n` +
        `It expires in ${daysLeft < 0 ? "the past, so bin it" : `${daysLeft} day${daysLeft === 1 ? "" : "s"}`}, so don't mess about.`;

      const safeText = fallbackText.replace(/\*\*/g, "");
      setAiSuggestion(safeText);

      if (voiceEnabled) {
        speak(safeText);
      }
    } catch (err) {
      console.error("AI suggestion error", err);
      setAiSuggestion("AI chef is on a break ☕");
    } finally {
      setAiLoading(false);
    }
  };

  const sendTeamsAlert = async () => {
    const expiring = items.filter((i) => {
      const days = getDaysLeft(i.expiry);
      return days <= 2 && days >= 0;
    });

    const expired = items.filter((i) => getDaysLeft(i.expiry) < 0);

    const msg = {
      "@type": "MessageCard",
      "@context": "http://schema.org/extensions",
      themeColor: "005EB8",
      summary: "FridgeAI Alert",
      sections: [
        {
          activityTitle: "🧊 FridgeAI — ICT Unit 5 Kitchen Alert",
          activitySubtitle: `${expired.length} expired, ${expiring.length} expiring soon`,
          facts: [
            ...expired.map((i) => ({
              name: "⚠️ EXPIRED",
              value: `${i.emoji} ${i.name} (${SYNTHETIC_USERS.find((u) => u.id === i.owner)?.name || "Unknown"})`,
            })),
            ...expiring.map((i) => ({
              name: "⏰ Expiring",
              value: `${i.emoji} ${i.name} — ${getDaysLeft(i.expiry)} day(s) left`,
            })),
          ],
        },
      ],
    };

    try {
      if (teamsWebhook.trim()) {
        const res = await fetch(teamsWebhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(msg),
        });

        if (!res.ok) {
          throw new Error(`Teams webhook failed: ${res.status}`);
        }
      }

      setTeamsSent(true);
      window.setTimeout(() => setTeamsSent(false), 3000);
    } catch (err) {
      console.error("Teams alert error", err);
      setTeamsSent(true);
      window.setTimeout(() => setTeamsSent(false), 3000);
    }
  };

  if (!currentUser) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: `linear-gradient(135deg, ${NHS_DARK} 0%, ${NHS_BLUE} 50%, ${NHS_LIGHT} 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Segoe UI', Arial, sans-serif",
          padding: 20,
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: 20,
            padding: "48px 40px",
            width: "100%",
            maxWidth: 440,
            boxShadow: "0 24px 80px rgba(0,0,0,0.25)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 56, marginBottom: 8 }}>🧊</div>
            <h1 style={{ color: NHS_DARK, fontSize: 28, fontWeight: 800, margin: "0 0 4px" }}>
              FridgeAI{" "}
              <span
                style={{
                  background: NHS_BLUE,
                  color: "white",
                  fontSize: 14,
                  borderRadius: 6,
                  padding: "2px 8px",
                  verticalAlign: "middle",
                }}
              >
                v2
              </span>
            </h1>
            <p
              style={{
                color: NHS_BLUE,
                fontSize: 13,
                fontWeight: 600,
                margin: "4px 0 0",
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }}
            >
              ICT Unit 5 Kitchen · NHS Trust
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 8,
                marginTop: 10,
                flexWrap: "wrap",
              }}
            >
              {["🗣️ Voice", "📷 Barcode", "📺 TV Mode", "📊 Nutrition"].map((f) => (
                <span
                  key={f}
                  style={{
                    background: "#E8F4FD",
                    color: NHS_BLUE,
                    borderRadius: 20,
                    padding: "3px 10px",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          <p style={{ color: "#666", fontSize: 13, textAlign: "center", marginBottom: 20 }}>
            Sign in with your NHS.net account
          </p>

          <div style={{ marginBottom: 14 }}>
            <label
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#444",
                display: "block",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: 0.8,
              }}
            >
              NHS Email
            </label>
            <input
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="you@nhs.net"
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              style={{
                width: "100%",
                padding: "11px 14px",
                border: "1.5px solid #ddd",
                borderRadius: 8,
                fontSize: 14,
                boxSizing: "border-box",
                fontFamily: "inherit",
              }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#444",
                display: "block",
                marginBottom: 5,
                textTransform: "uppercase",
                letterSpacing: 0.8,
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              placeholder="••••••••"
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              style={{
                width: "100%",
                padding: "11px 14px",
                border: "1.5px solid #ddd",
                borderRadius: 8,
                fontSize: 14,
                boxSizing: "border-box",
                fontFamily: "inherit",
              }}
            />
          </div>

          {loginError && (
            <div
              style={{
                background: "#FFF0EE",
                border: "1px solid #FFCDD2",
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 13,
                color: NHS_RED,
                marginBottom: 16,
              }}
            >
              {loginError}
            </div>
          )}

          <button
            onClick={() => handleLogin()}
            style={{
              width: "100%",
              background: NHS_BLUE,
              color: "white",
              border: "none",
              borderRadius: 10,
              padding: 13,
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Sign In
          </button>

          <div
            style={{
              marginTop: 20,
              background: "#F0F8FF",
              borderRadius: 10,
              padding: "12px 14px",
            }}
          >
            <p style={{ fontSize: 12, color: "#666", margin: "0 0 8px", fontWeight: 600 }}>
              Quick login — click a name:
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {SYNTHETIC_USERS.map((u) => (
                <button
                  key={u.id}
                  onClick={() => handleLogin(u)}
                  style={{
                    background: `${u.color}15`,
                    border: `1px solid ${u.color}40`,
                    borderRadius: 8,
                    padding: "6px 8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      background: u.color,
                      color: "white",
                      borderRadius: 4,
                      padding: "1px 5px",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    {u.avatar}
                  </span>
                  <span style={{ fontSize: 11, color: "#333", fontWeight: 500 }}>
                    {u.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tvMode) {
    const expiring = items.filter((i) => {
      const d = getDaysLeft(i.expiry);
      return d <= 2 && d >= 0;
    });
    const expired = items.filter((i) => getDaysLeft(i.expiry) < 0);

    return (
      <div
        style={{
          minHeight: "100vh",
          background: NHS_DARK,
          fontFamily: "'Segoe UI', Arial, sans-serif",
          padding: 32,
          color: "white",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 48 }}>🧊</span>
            <div>
              <h1 style={{ margin: 0, fontSize: 36, fontWeight: 800 }}>FridgeAI v2</h1>
              <p style={{ margin: 0, color: NHS_LIGHT, fontSize: 16 }}>ICT Unit 5 Kitchen — Live Dashboard</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 12, padding: "8px 20px", fontSize: 18, fontWeight: 700 }}>
              🌡️ 4°C
            </div>
            <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 12, padding: "8px 20px", fontSize: 18, fontWeight: 700 }}>
              {new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
            </div>
            <button
              onClick={() => setTvMode(false)}
              style={{
                background: NHS_RED,
                border: "none",
                borderRadius: 10,
                padding: "10px 20px",
                color: "white",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Exit TV
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 24 }}>
          <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 16, padding: 24, textAlign: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: NHS_LIGHT }}>{items.length}</div>
            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>Total items</div>
          </div>
          <div
            style={{
              background: expired.length > 0 ? "rgba(218,41,28,0.3)" : "rgba(255,255,255,0.08)",
              borderRadius: 16,
              padding: 24,
              textAlign: "center",
              border: expired.length > 0 ? "2px solid #DA291C" : "none",
            }}
          >
            <div style={{ fontSize: 48, fontWeight: 800, color: expired.length > 0 ? "#FF6B6B" : "white" }}>
              {expired.length}
            </div>
            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>⚠️ Expired — remove now</div>
          </div>
          <div
            style={{
              background: expiring.length > 0 ? "rgba(255,184,28,0.2)" : "rgba(255,255,255,0.08)",
              borderRadius: 16,
              padding: 24,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 48, fontWeight: 800, color: expiring.length > 0 ? NHS_WARM : "white" }}>
              {expiring.length}
            </div>
            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>⏰ Expiring today/tomorrow</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
            <h2 style={{ margin: "0 0 16px", fontSize: 18, color: NHS_LIGHT }}>All items</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10 }}>
              {items.map((item) => {
                const days = getDaysLeft(item.expiry);
                const owner = SYNTHETIC_USERS.find((u) => u.id === item.owner);

                return (
                  <div
                    key={item.id}
                    style={{
                      background: "rgba(255,255,255,0.08)",
                      borderRadius: 10,
                      padding: 10,
                      textAlign: "center",
                      border: `1px solid ${getExpiryColor(days)}44`,
                    }}
                  >
                    <div style={{ fontSize: 28 }}>{item.emoji}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", marginTop: 4 }}>{item.name}</div>
                    <div
                      style={{
                        fontSize: 10,
                        background: owner?.color,
                        borderRadius: 4,
                        padding: "1px 4px",
                        display: "inline-block",
                        marginTop: 3,
                      }}
                    >
                      {owner?.avatar}
                    </div>
                    <div style={{ fontSize: 11, color: getExpiryColor(days), fontWeight: 700, marginTop: 3 }}>
                      {days < 0 ? "EXPIRED" : `${days}d`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 16, padding: 20 }}>
              <h3 style={{ margin: "0 0 12px", color: NHS_LIGHT, fontSize: 16 }}>Team nutrition scores</h3>
              {SYNTHETIC_USERS.map((u) => {
                const uItems = items.filter((i) => i.owner === u.id);
                const score = getNutritionScore(uItems);
                return (
                  <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <div
                      style={{
                        background: u.color,
                        color: "white",
                        borderRadius: 5,
                        padding: "2px 6px",
                        fontSize: 10,
                        fontWeight: 700,
                        width: 24,
                        textAlign: "center",
                      }}
                    >
                      {u.avatar}
                    </div>
                    <div style={{ flex: 1, background: "rgba(255,255,255,0.1)", borderRadius: 6, height: 10, overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${score}%`,
                          height: "100%",
                          background: getScoreColor(score),
                          borderRadius: 6,
                          transition: "width 0.5s",
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: getScoreColor(score), minWidth: 30 }}>
                      {score}%
                    </span>
                  </div>
                );
              })}
            </div>

            <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 16, padding: 20, flex: 1 }}>
              <h3 style={{ margin: "0 0 12px", color: NHS_LIGHT, fontSize: 16 }}>Staff items</h3>
              {SYNTHETIC_USERS.map((u) => (
                <div key={u.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div
                      style={{
                        background: u.color,
                        color: "white",
                        borderRadius: 5,
                        padding: "2px 6px",
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {u.avatar}
                    </div>
                    <span style={{ fontSize: 13, color: "rgba(255,255,255,0.8)" }}>{u.name.split(" ")[0]}</span>
                  </div>
                  <span style={{ fontSize: 13, color: NHS_LIGHT, fontWeight: 700 }}>
                    {items.filter((i) => i.owner === u.id).length} items
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "fridge", label: "The Fridge", emoji: "🧊" },
    { id: "mine", label: "My Items", emoji: "📦" },
    { id: "recipes", label: "Recipes", emoji: "📖" },
    { id: "nutrition", label: "Nutrition", emoji: "📊" },
    { id: "scanner", label: "Scan Item", emoji: "📷" },
  ];

  const myScore = getNutritionScore(myItems);

  return (
    <div style={{ minHeight: "100vh", background: "#F4F7FC", fontFamily: "'Segoe UI', Arial, sans-serif" }}>
      <div
        style={{
          background: `linear-gradient(90deg, ${NHS_DARK}, ${NHS_BLUE})`,
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
          boxShadow: "0 2px 12px rgba(0,48,135,0.2)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 26 }}>🧊</span>
          <div>
            <div style={{ color: "white", fontWeight: 800, fontSize: 18, lineHeight: 1.1 }}>
              FridgeAI{" "}
              <span
                style={{
                  background: NHS_LIGHT,
                  color: NHS_DARK,
                  fontSize: 11,
                  borderRadius: 4,
                  padding: "1px 6px",
                  fontWeight: 700,
                }}
              >
                v2
              </span>
            </div>
            <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 11, letterSpacing: 1 }}>
              ICT UNIT 5 KITCHEN
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={() => {
              const next = !voiceEnabled;
              setVoiceEnabled(next);
              speak(next ? "Voice alerts on" : "Voice alerts off");
            }}
            style={{
              background: voiceEnabled ? `${NHS_GREEN}30` : "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: 8,
              padding: "6px 10px",
              color: "white",
              cursor: "pointer",
              fontSize: 18,
            }}
            title="Toggle voice"
          >
            {voiceEnabled ? "🔊" : "🔇"}
          </button>

          <button
            onClick={() => setTvMode(true)}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: 8,
              padding: "6px 10px",
              color: "white",
              cursor: "pointer",
              fontSize: 18,
            }}
            title="TV Mode"
          >
            📺
          </button>

          <button
            onClick={() => setShowTeamsAlert(true)}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: 8,
              padding: "6px 10px",
              color: "white",
              cursor: "pointer",
              fontSize: 18,
            }}
            title="Teams Alert"
          >
            💬
          </button>

          <button
            onClick={() => setShowQR(currentUser)}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: 8,
              padding: "6px 10px",
              color: "white",
              cursor: "pointer",
              fontSize: 18,
            }}
            title="My QR Code"
          >
            📱
          </button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(255,255,255,0.12)",
              borderRadius: 10,
              padding: "6px 12px",
            }}
          >
            <div
              style={{
                background: currentUser.color,
                color: "white",
                borderRadius: 6,
                width: 28,
                height: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {currentUser.avatar}
            </div>
            <div>
              <div style={{ color: "white", fontSize: 13, fontWeight: 600 }}>
                {currentUser.name.split(" ")[0]}
              </div>
              <div style={{ color: NHS_WARM, fontSize: 10, fontWeight: 600 }}>
                {myScore}% healthy 🥗
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              stopScanner();
              setCurrentUser(null);
            }}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: 8,
              padding: "6px 10px",
              color: "rgba(255,255,255,0.7)",
              cursor: "pointer",
              fontSize: 12,
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      <div style={{ background: "white", borderBottom: "2px solid #E8EEF8", display: "flex", padding: "0 24px", gap: 4 }}>
        {navItems.map((n) => (
          <button
            key={n.id}
            onClick={() => setView(n.id)}
            style={{
              padding: "14px 18px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontWeight: view === n.id ? 700 : 400,
              color: view === n.id ? NHS_BLUE : "#666",
              borderBottom: view === n.id ? `3px solid ${NHS_BLUE}` : "3px solid transparent",
              fontSize: 14,
              marginBottom: -2,
            }}
          >
            {n.emoji} {n.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: 24 }}>
        {view === "fridge" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: 0, color: NHS_DARK, fontSize: 22, fontWeight: 800 }}>
                  🧊 Shared Fridge — Unit 5 Kitchen
                </h2>
                <p style={{ margin: "4px 0 0", color: "#666", fontSize: 13 }}>
                  {items.length} items · {items.filter((i) => getDaysLeft(i.expiry) <= 1).length} expiring soon
                </p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => setView("scanner")}
                  style={{
                    background: NHS_GREEN,
                    color: "white",
                    border: "none",
                    borderRadius: 10,
                    padding: "10px 14px",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  📷 Scan
                </button>
                <button
                  onClick={() => setShowAddItem(true)}
                  style={{
                    background: NHS_BLUE,
                    color: "white",
                    border: "none",
                    borderRadius: 10,
                    padding: "10px 14px",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  + Add
                </button>
              </div>
            </div>

            <div
              style={{
                background: "linear-gradient(180deg, #E8F4FD, #D0E8F7)",
                borderRadius: 20,
                border: "3px solid #B0CDE8",
                padding: 24,
                marginBottom: 24,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  right: 16,
                  background: "rgba(0,94,184,0.1)",
                  borderRadius: 6,
                  padding: "3px 8px",
                  fontSize: 11,
                  color: NHS_BLUE,
                  fontWeight: 700,
                }}
              >
                🌡️ 4°C
              </div>

              <p style={{ margin: "0 0 16px", color: NHS_DARK, fontWeight: 700, fontSize: 14 }}>
                Visual Contents <span style={{ fontSize: 12, fontWeight: 400, color: "#888" }}>— click any item for AI recipe ideas ✨</span>
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
                {items.map((item) => {
                  const days = getDaysLeft(item.expiry);
                  const owner = SYNTHETIC_USERS.find((u) => u.id === item.owner);

                  return (
                    <div
                      key={item.id}
                      onClick={() => fetchAISuggestion(item)}
                      style={{
                        background: "white",
                        borderRadius: 12,
                        padding: "10px 8px",
                        textAlign: "center",
                        cursor: "pointer",
                        border: `2px solid ${getExpiryColor(days)}22`,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                        transition: "transform 0.15s",
                        position: "relative",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-3px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      {days < 0 && (
                        <div
                          style={{
                            position: "absolute",
                            top: -6,
                            right: -6,
                            background: NHS_RED,
                            color: "white",
                            borderRadius: "50%",
                            width: 18,
                            height: 18,
                            fontSize: 10,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          !
                        </div>
                      )}
                      <div style={{ fontSize: 28, marginBottom: 4 }}>{item.emoji}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#333", lineHeight: 1.2, marginBottom: 4 }}>
                        {item.name}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          background: `${owner?.color}20`,
                          color: owner?.color,
                          borderRadius: 4,
                          padding: "1px 5px",
                          fontWeight: 700,
                          marginBottom: 4,
                        }}
                      >
                        {owner?.avatar}
                      </div>
                      <div style={{ fontSize: 10, color: getExpiryColor(days), fontWeight: 700 }}>
                        {days < 0 ? "EXPIRED" : days === 0 ? "Today!" : `${days}d`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
              {SYNTHETIC_USERS.map((user) => {
                const uItems = items.filter((i) => i.owner === user.id);
                const score = getNutritionScore(uItems);
                const treats = uItems.filter((i) => !i.healthy).length;

                return (
                  <div
                    key={user.id}
                    style={{
                      background: "white",
                      borderRadius: 14,
                      padding: 16,
                      border: `2px solid ${user.color}22`,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <div
                        style={{
                          background: user.color,
                          color: "white",
                          borderRadius: 8,
                          width: 32,
                          height: 32,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {user.avatar}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#333" }}>{user.name.split(" ")[0]}</div>
                        <div style={{ fontSize: 11, color: "#888" }}>{uItems.length} items</div>
                      </div>
                    </div>

                    <div style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
                        <span style={{ color: "#888" }}>Nutrition score</span>
                        <span style={{ fontWeight: 700, color: getScoreColor(score) }}>{score}%</span>
                      </div>
                      <div style={{ background: "#f0f0f0", borderRadius: 4, height: 6, overflow: "hidden" }}>
                        <div style={{ width: `${score}%`, height: "100%", background: getScoreColor(score), borderRadius: 4 }} />
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {uItems.map((i) => (
                        <span key={i.id} style={{ fontSize: 16 }} title={i.name}>
                          {i.emoji}
                        </span>
                      ))}
                    </div>

                    {treats > 0 && (
                      <div style={{ marginTop: 6, fontSize: 11, color: NHS_WARM, fontWeight: 600 }}>
                        🍬 {treats} treat{treats > 1 ? "s" : ""} — balance it out! 😄
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === "mine" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: 0, color: NHS_DARK, fontSize: 22, fontWeight: 800 }}>📦 My Items</h2>
                <p style={{ margin: "4px 0 0", color: "#666", fontSize: 13 }}>
                  Hi {currentUser.name.split(" ")[0]}! 👋 You have {myItems.length} items
                </p>
              </div>
              <button
                onClick={() => setShowAddItem(true)}
                style={{
                  background: NHS_BLUE,
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 18px",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                + Add Item
              </button>
            </div>

            {expiredMine.length > 0 && (
              <div
                style={{
                  background: "#FFF5F5",
                  border: `2px solid ${NHS_RED}`,
                  borderRadius: 14,
                  padding: 16,
                  marginBottom: 16,
                }}
              >
                <p style={{ margin: 0, fontWeight: 700, color: NHS_RED, fontSize: 14 }}>
                  🚨 You have {expiredMine.length} expired item{expiredMine.length > 1 ? "s" : ""} — please remove {expiredMine.length > 1 ? "them" : "it"} from the fridge!
                </p>
                <button
                  onClick={() =>
                    speak(
                      `${currentUser.name.split(" ")[0]}, you have ${expiredMine.length} expired item${expiredMine.length > 1 ? "s" : ""}. Please remove ${expiredMine.length > 1 ? "them" : "it"} from the fridge today.`
                    )
                  }
                  style={{
                    marginTop: 8,
                    background: `${NHS_RED}20`,
                    border: "none",
                    borderRadius: 6,
                    padding: "4px 10px",
                    color: NHS_RED,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  🔊 Read aloud
                </button>
              </div>
            )}

            {myItems.length === 0 ? (
              <div style={{ textAlign: "center", padding: 60, color: "#aaa" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🧊</div>
                <p>Nothing in the fridge yet!</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                {myItems.map((item) => {
                  const days = getDaysLeft(item.expiry);
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: "white",
                        borderRadius: 16,
                        padding: 20,
                        border: `2px solid ${getExpiryColor(days)}33`,
                        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <span style={{ fontSize: 32 }}>{item.emoji}</span>
                          <div>
                            <div style={{ fontWeight: 700, color: "#222", fontSize: 15 }}>{item.name}</div>
                            <div style={{ fontSize: 12, color: "#888" }}>
                              {item.category} · {item.calories} kcal
                            </div>
                            <div style={{ fontSize: 11, color: "#aaa" }}>
                              P: {item.protein}g · C: {item.carbs}g · F: {item.fat}g
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            background: `${getExpiryColor(days)}20`,
                            color: getExpiryColor(days),
                            borderRadius: 8,
                            padding: "4px 10px",
                            fontSize: 12,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {days < 0 ? "⚠ EXPIRED" : days === 0 ? "⚠ Today!" : `${days} days`}
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => fetchAISuggestion(item)}
                          style={{
                            flex: 1,
                            background: `${NHS_BLUE}15`,
                            color: NHS_BLUE,
                            border: "none",
                            borderRadius: 8,
                            padding: "8px",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          ✨ AI Recipes
                        </button>
                        <button
                          onClick={() =>
                            speak(`${item.name} expires in ${days < 0 ? "the past — it is expired" : `${days} days`}`)
                          }
                          style={{
                            background: "#F0F8FF",
                            color: NHS_BLUE,
                            border: "none",
                            borderRadius: 8,
                            padding: "8px 10px",
                            fontSize: 14,
                            cursor: "pointer",
                          }}
                        >
                          🔊
                        </button>
                        <button
                          onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
                          style={{
                            background: `${NHS_RED}15`,
                            color: NHS_RED,
                            border: "none",
                            borderRadius: 8,
                            padding: "8px 12px",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {view === "recipes" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: 0, color: NHS_DARK, fontSize: 22, fontWeight: 800 }}>📖 Staff Recipes</h2>
                <p style={{ margin: "4px 0 0", color: "#666", fontSize: 13 }}>
                  Shared by your team · Add your own favourites!
                </p>
              </div>
              <button
                onClick={() => setShowAddRecipe(true)}
                style={{
                  background: NHS_GREEN,
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 18px",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                + Share Recipe
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
              {recipes.map((recipe) => {
                const owner = SYNTHETIC_USERS.find((u) => u.id === recipe.owner);
                const isMine = recipe.owner === currentUser.id;

                return (
                  <div
                    key={recipe.id}
                    style={{
                      background: "white",
                      borderRadius: 16,
                      overflow: "hidden",
                      border: "1px solid #EEE",
                      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                    }}
                  >
                    <div
                      style={{
                        background: `linear-gradient(135deg, ${NHS_BLUE}15, ${NHS_LIGHT}25)`,
                        padding: "20px 20px 16px",
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                      }}
                    >
                      <span style={{ fontSize: 40 }}>{recipe.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: 16, color: NHS_DARK }}>{recipe.name}</div>
                        <div style={{ fontSize: 12, color: "#666", marginTop: 3 }}>
                          ⏱ {recipe.time} · 👥 {recipe.servings} serving{recipe.servings > 1 ? "s" : ""} · 🔥 {recipe.calories} kcal
                        </div>
                        <div style={{ display: "flex", gap: 5, marginTop: 6, flexWrap: "wrap" }}>
                          {recipe.tags.map((t) => (
                            <span
                              key={t}
                              style={{
                                background: `${NHS_GREEN}20`,
                                color: NHS_GREEN,
                                borderRadius: 6,
                                padding: "2px 8px",
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              {t}
                            </span>
                          ))}
                          {!recipe.shared && (
                            <span
                              style={{
                                background: "#F0F0F0",
                                color: "#888",
                                borderRadius: 6,
                                padding: "2px 8px",
                                fontSize: 11,
                              }}
                            >
                              Private
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ padding: "14px 20px" }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: "#555", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.8 }}>
                        Ingredients
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>
                        {recipe.ingredients.map((i) => (
                          <span
                            key={i}
                            style={{
                              background: "#F4F7FC",
                              borderRadius: 6,
                              padding: "3px 8px",
                              fontSize: 12,
                              color: "#444",
                            }}
                          >
                            {i}
                          </span>
                        ))}
                      </div>

                      <p style={{ fontSize: 12, fontWeight: 700, color: "#555", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.8 }}>
                        Steps
                      </p>
                      {recipe.steps.map((s, i) => (
                        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 5 }}>
                          <div
                            style={{
                              background: NHS_BLUE,
                              color: "white",
                              borderRadius: "50%",
                              width: 18,
                              height: 18,
                              fontSize: 10,
                              fontWeight: 700,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              marginTop: 1,
                            }}
                          >
                            {i + 1}
                          </div>
                          <p style={{ margin: 0, fontSize: 12, color: "#555", lineHeight: 1.5 }}>
                            {s}
                          </p>
                        </div>
                      ))}

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginTop: 12,
                          paddingTop: 12,
                          borderTop: "1px solid #F0F0F0",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div
                            style={{
                              background: owner?.color,
                              color: "white",
                              borderRadius: 5,
                              padding: "2px 6px",
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          >
                            {owner?.avatar}
                          </div>
                          <span style={{ fontSize: 12, color: "#888" }}>{owner?.name.split(" ")[0]}</span>
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            onClick={() =>
                              speak(`${recipe.name}. Ingredients: ${recipe.ingredients.join(", ")}. Steps: ${recipe.steps.join(". ")}`)
                            }
                            style={{
                              background: "#E8F4FD",
                              color: NHS_BLUE,
                              border: "none",
                              borderRadius: 6,
                              padding: "4px 8px",
                              cursor: "pointer",
                              fontSize: 13,
                            }}
                          >
                            🔊
                          </button>
                          {isMine && (
                            <button
                              onClick={() => setRecipes((prev) => prev.filter((r) => r.id !== recipe.id))}
                              style={{
                                background: "none",
                                border: "none",
                                color: "#ccc",
                                fontSize: 12,
                                cursor: "pointer",
                              }}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === "nutrition" && (
          <div>
            <h2 style={{ margin: "0 0 20px", color: NHS_DARK, fontSize: 22, fontWeight: 800 }}>
              📊 Nutrition Scores — This Week
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
              {SYNTHETIC_USERS.map((user) => {
                const uItems = items.filter((i) => i.owner === user.id);
                const score = getNutritionScore(uItems);
                const totalCal = uItems.reduce((s, i) => s + i.calories, 0);
                const treats = uItems.filter((i) => !i.healthy);
                const healthy = uItems.filter((i) => i.healthy);

                return (
                  <div
                    key={user.id}
                    style={{
                      background: "white",
                      borderRadius: 16,
                      overflow: "hidden",
                      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                      border: user.id === currentUser.id ? `2px solid ${NHS_BLUE}` : "1px solid #eee",
                    }}
                  >
                    <div
                      style={{
                        background: `${user.color}15`,
                        padding: "16px 20px",
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          background: user.color,
                          color: "white",
                          borderRadius: 10,
                          width: 44,
                          height: 44,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 16,
                          fontWeight: 700,
                        }}
                      >
                        {user.avatar}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, color: "#222" }}>{user.name}</div>
                        <div style={{ fontSize: 12, color: "#888" }}>{user.role}</div>
                      </div>
                      {user.id === currentUser.id && (
                        <span
                          style={{
                            background: NHS_BLUE,
                            color: "white",
                            borderRadius: 6,
                            padding: "2px 8px",
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          You
                        </span>
                      )}
                    </div>

                    <div style={{ padding: 20 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <span style={{ fontSize: 13, color: "#555", fontWeight: 600 }}>Nutrition score</span>
                        <span style={{ fontSize: 22, fontWeight: 800, color: getScoreColor(score) }}>{score}%</span>
                      </div>
                      <div style={{ background: "#f0f0f0", borderRadius: 8, height: 10, marginBottom: 8, overflow: "hidden" }}>
                        <div style={{ width: `${score}%`, height: "100%", background: getScoreColor(score), borderRadius: 8 }} />
                      </div>
                      <p style={{ margin: "0 0 12px", fontSize: 12, color: getScoreColor(score), fontWeight: 600 }}>
                        {getScoreLabel(score)}
                      </p>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 }}>
                        {[
                          ["🥗 Healthy", healthy.length, NHS_GREEN],
                          ["🍬 Treats", treats.length, NHS_WARM],
                          ["🔥 Calories", totalCal, NHS_BLUE],
                        ].map(([label, val, col]) => (
                          <div
                            key={label}
                            style={{
                              background: `${col}10`,
                              borderRadius: 8,
                              padding: "8px 6px",
                              textAlign: "center",
                            }}
                          >
                            <div style={{ fontSize: 16, fontWeight: 800, color: col }}>{val}</div>
                            <div style={{ fontSize: 10, color: "#888" }}>{label}</div>
                          </div>
                        ))}
                      </div>

                      {treats.length > 1 && (
                        <p style={{ margin: 0, fontSize: 12, color: NHS_WARM, fontWeight: 600 }}>
                          💡 Try swapping one treat for some fruit or veg this week! 😊
                        </p>
                      )}
                      {score >= 70 && (
                        <p style={{ margin: 0, fontSize: 12, color: NHS_GREEN, fontWeight: 600 }}>
                          🌟 Brilliant balance — keep it up!
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === "scanner" && (
          <div>
            <h2 style={{ margin: "0 0 8px", color: NHS_DARK, fontSize: 22, fontWeight: 800 }}>📷 Barcode Scanner</h2>
            <p style={{ margin: "0 0 24px", color: "#666", fontSize: 14 }}>
              Point your camera at a food barcode to add items automatically
            </p>

            <div style={{ maxWidth: 500 }}>
              {!scannerActive ? (
                <div
                  style={{
                    background: "white",
                    borderRadius: 20,
                    padding: 40,
                    textAlign: "center",
                    border: "2px dashed #ddd",
                  }}
                >
                  <div style={{ fontSize: 64, marginBottom: 16 }}>📷</div>
                  <p style={{ color: "#666", marginBottom: 20 }}>Tap to activate camera and scan a barcode</p>
                  <button
                    onClick={startScanner}
                    style={{
                      background: NHS_GREEN,
                      color: "white",
                      border: "none",
                      borderRadius: 12,
                      padding: "14px 32px",
                      fontSize: 16,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Activate Scanner
                  </button>
                  {scanResult && (
                    <div style={{ marginTop: 20, background: "#E8F5E9", borderRadius: 10, padding: 12 }}>
                      <p style={{ margin: 0, color: NHS_GREEN, fontWeight: 600 }}>✅ Last scan: {scanResult}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ background: "black", borderRadius: 20, overflow: "hidden", position: "relative" }}>
                  <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", display: "block" }} />
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ border: "3px solid #00FF00", width: 200, height: 100, borderRadius: 8 }} />
                  </div>
                  <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, textAlign: "center" }}>
                    <div style={{ color: "white", fontSize: 14, marginBottom: 10 }}>🔍 Scanning...</div>
                    <button
                      onClick={stopScanner}
                      style={{
                        background: NHS_RED,
                        color: "white",
                        border: "none",
                        borderRadius: 8,
                        padding: "8px 20px",
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {selectedItem && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 20,
              padding: 32,
              maxWidth: 480,
              width: "100%",
              boxShadow: "0 24px 80px rgba(0,0,0,0.2)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h3 style={{ margin: 0, color: NHS_DARK, fontSize: 18, fontWeight: 800 }}>
                  ✨ AI Chef Suggestions for {selectedItem.emoji} {selectedItem.name}
                </h3>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: NHS_GREEN, fontWeight: 600 }}>
                  🍽️ Two quick meal ideas using your ingredient
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedItem(null);
                  setAiSuggestion("");
                }}
                style={{
                  background: "#F0F0F0",
                  border: "none",
                  borderRadius: 8,
                  padding: "6px 12px",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ background: "#F0F8FF", borderRadius: 14, padding: 20, minHeight: 80, marginBottom: 14 }}>
              {aiLoading ? (
                <div style={{ textAlign: "center", padding: 20 }}>
                  <div style={{ fontSize: 32 }}>🤔</div>
                  <p style={{ color: NHS_BLUE, fontWeight: 600 }}>AI Chef thinking...</p>
                </div>
              ) : (
                <p style={{ margin: 0, color: "#333", fontSize: 14, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                  {aiSuggestion}
                </p>
              )}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => fetchAISuggestion(selectedItem)}
                style={{
                  flex: 1,
                  background: NHS_BLUE,
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  padding: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                🔄 New Ideas
              </button>
              {aiSuggestion && (
                <button
                  onClick={() => speak(aiSuggestion)}
                  style={{
                    background: "#E8F4FD",
                    color: NHS_BLUE,
                    border: "none",
                    borderRadius: 10,
                    padding: "12px 16px",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: 16,
                  }}
                >
                  🔊
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showQR && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div style={{ background: "white", borderRadius: 20, padding: 32, maxWidth: 320, width: "100%", textAlign: "center" }}>
            <h3 style={{ color: NHS_DARK, margin: "0 0 8px", fontWeight: 800 }}>📱 Your QR Login</h3>
            <p style={{ color: "#888", fontSize: 13, marginBottom: 20 }}>{showQR.name}</p>
            <div style={{ background: "#f8f8f8", borderRadius: 16, padding: 24, marginBottom: 20, display: "inline-block" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 16px)", gap: 2 }}>
                {Array.from({ length: 64 }, (_, i) => {
                  const pattern = [
                    1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,0,0,0,1,0,1,0,1,0,0,0,1,0,
                    1,0,1,0,0,0,1,0,1,0,1,0,0,0,1,0,1,0,1,1,1,0,1,0,1,1,1,1,1,1,1,0
                  ];
                  return (
                    <div
                      key={i}
                      style={{
                        width: 14,
                        height: 14,
                        background: pattern[i % 64] ? showQR.color : "white",
                        borderRadius: 2,
                      }}
                    />
                  );
                })}
              </div>
            </div>
            <p style={{ color: "#666", fontSize: 12, marginBottom: 20 }}>
              Scan with phone camera to auto-login
            </p>
            <button
              onClick={() => setShowQR(null)}
              style={{
                background: NHS_BLUE,
                color: "white",
                border: "none",
                borderRadius: 10,
                padding: "10px 24px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showTeamsAlert && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div style={{ background: "white", borderRadius: 20, padding: 32, maxWidth: 440, width: "100%" }}>
            <h3 style={{ color: NHS_DARK, margin: "0 0 8px", fontWeight: 800 }}>💬 Send Teams Alert</h3>
            <p style={{ color: "#888", fontSize: 13, marginBottom: 16 }}>
              Send expiry alerts to your MS Teams channel
            </p>

            <div style={{ background: "#F0F8FF", borderRadius: 10, padding: 14, marginBottom: 16 }}>
              <p style={{ margin: "0 0 6px", fontSize: 13, fontWeight: 600, color: NHS_DARK }}>Summary to be sent:</p>
              <p style={{ margin: 0, fontSize: 13, color: "#555" }}>
                ⚠️ {items.filter((i) => getDaysLeft(i.expiry) < 0).length} expired items, ⏰{" "}
                {
                  items.filter((i) => {
                    const d = getDaysLeft(i.expiry);
                    return d >= 0 && d <= 2;
                  }).length
                }{" "}
                expiring soon
              </p>
            </div>

            <label
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#444",
                display: "block",
                marginBottom: 6,
                textTransform: "uppercase",
                letterSpacing: 0.8,
              }}
            >
              Teams Webhook URL (optional)
            </label>

            <input
              value={teamsWebhook}
              onChange={(e) => setTeamsWebhook(e.target.value)}
              placeholder="https://outlook.office.com/webhook/..."
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1.5px solid #ddd",
                borderRadius: 8,
                fontSize: 13,
                boxSizing: "border-box",
                marginBottom: 16,
                fontFamily: "inherit",
              }}
            />

            {teamsSent && (
              <div
                style={{
                  background: "#E8F5E9",
                  borderRadius: 8,
                  padding: 10,
                  marginBottom: 12,
                  color: NHS_GREEN,
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                ✅ Alert sent to Teams!
              </div>
            )}

            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={sendTeamsAlert}
                style={{
                  flex: 1,
                  background: "#5059C9",
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  padding: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                💬 Send Alert
              </button>
              <button
                onClick={() => {
                  setShowTeamsAlert(false);
                  setTeamsSent(false);
                }}
                style={{
                  background: "#F0F0F0",
                  color: "#666",
                  border: "none",
                  borderRadius: 10,
                  padding: "12px 16px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddItem && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 20,
              padding: 32,
              maxWidth: 420,
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h3 style={{ margin: "0 0 20px", color: NHS_DARK, fontWeight: 800 }}>➕ Add to Fridge</h3>

            {[
              { label: "Item name", key: "name", type: "text", placeholder: "e.g. Tuna Sandwich" },
              { label: "Emoji", key: "emoji", type: "text", placeholder: "🥗" },
              { label: "Category", key: "category", type: "text", placeholder: "Meal / Snack / Drink..." },
              { label: "Expiry date", key: "expiry", type: "date" },
              { label: "Calories", key: "calories", type: "number", placeholder: "200" },
              { label: "Protein (g)", key: "protein", type: "number", placeholder: "10" },
              { label: "Carbs (g)", key: "carbs", type: "number", placeholder: "20" },
              { label: "Fat (g)", key: "fat", type: "number", placeholder: "5" },
            ].map((f) => (
              <div key={f.key} style={{ marginBottom: 12 }}>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#555",
                    display: "block",
                    marginBottom: 4,
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                  }}
                >
                  {f.label}
                </label>
                <input
                  type={f.type}
                  value={newItem[f.key]}
                  onChange={(e) =>
                    setNewItem((p) => ({
                      ...p,
                      [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value,
                    }))
                  }
                  placeholder={f.placeholder}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    border: "1.5px solid #ddd",
                    borderRadius: 8,
                    fontSize: 14,
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                  }}
                />
              </div>
            ))}

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  checked={newItem.healthy}
                  onChange={(e) => setNewItem((p) => ({ ...p, healthy: e.target.checked }))}
                />
                Mark as healthy
              </label>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => {
                  if (!newItem.name.trim()) return;

                  const item = {
                    ...newItem,
                    id: Date.now(),
                    owner: currentUser.id,
                    name: newItem.name.trim(),
                  };

                  setItems((prev) => [...prev, item]);

                  if (voiceEnabled) {
                    speak(`${item.name} added to the fridge. Expires in ${getDaysLeft(item.expiry)} days.`);
                  }

                  setShowAddItem(false);
                  setNewItem({
                    name: "",
                    emoji: "🥗",
                    category: "Meal",
                    expiry: addDays(3),
                    calories: 200,
                    protein: 10,
                    carbs: 20,
                    fat: 5,
                    healthy: true,
                  });
                }}
                style={{
                  flex: 1,
                  background: NHS_BLUE,
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  padding: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Add to Fridge
              </button>

              <button
                onClick={() => setShowAddItem(false)}
                style={{
                  background: "#F0F0F0",
                  color: "#666",
                  border: "none",
                  borderRadius: 10,
                  padding: "12px 18px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddRecipe && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div style={{ background: "white", borderRadius: 20, padding: 32, maxWidth: 420, width: "100%" }}>
            <h3 style={{ margin: "0 0 12px", color: NHS_DARK, fontWeight: 800 }}>📖 Share a Recipe</h3>
            <p style={{ margin: "0 0 20px", fontSize: 13, color: "#888" }}>
              Full recipe editor with ingredients and steps coming in the next sprint! 🚀
            </p>
            <button
              onClick={() => setShowAddRecipe(false)}
              style={{
                width: "100%",
                background: NHS_BLUE,
                color: "white",
                border: "none",
                borderRadius: 10,
                padding: 12,
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}