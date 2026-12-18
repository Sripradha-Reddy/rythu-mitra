
// =============================================
// RYTHU MITRA - COMPLETE JAVASCRIPT
// Telugu + English + Voice + Image Upload
// =============================================


// 1. LANGUAGE SWITCHING

const siteLanguage = document.getElementById("siteLanguage");

function updateLanguage(lang) {
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-te][data-en]").forEach(element => {
        element.textContent =
            lang === "te" ? element.dataset.te : element.dataset.en;
    });

    document.querySelectorAll("[data-te-placeholder]").forEach(element => {
        element.placeholder =
            lang === "te"
                ? element.dataset.tePlaceholder
                : element.dataset.enPlaceholder;
    });

    document.querySelectorAll("option[data-te][data-en]").forEach(option => {
        option.textContent =
            lang === "te" ? option.dataset.te : option.dataset.en;
    });

    document.getElementById("language").value =
        lang === "te" ? "te-IN" : "en-IN";

    if (!isListening) {
        voiceBtn.textContent =
            lang === "te" ? "🎤 మాట్లాడండి" : "🎤 Speak";
    }

    localStorage.setItem("rythuMitraLanguage", lang);
}

siteLanguage.addEventListener("change", function () {
    updateLanguage(this.value);
});

const savedLanguage =
    localStorage.getItem("rythuMitraLanguage") || "te";

siteLanguage.value = savedLanguage;


// 2. IMAGE UPLOAD AND PREVIEW

const cropImage = document.getElementById("cropImage");
const imagePreview = document.getElementById("imagePreview");

let selectedImageURL = null;

cropImage.addEventListener("change", function () {
    imagePreview.innerHTML = "";

    if (selectedImageURL) {
        URL.revokeObjectURL(selectedImageURL);
        selectedImageURL = null;
    }

    const file = this.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Please select a JPG, PNG or WEBP image.");
        this.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5 MB.");
        this.value = "";
        return;
    }

    selectedImageURL = URL.createObjectURL(file);

    const img = document.createElement("img");
    img.src = selectedImageURL;
    img.alt = "Crop preview";

    imagePreview.appendChild(img);
});


// 3. VOICE INPUT - DUPLICATE TEXT FIX

const voiceBtn = document.getElementById("voiceBtn");
const voiceStatus = document.getElementById("voiceStatus");
const problem = document.getElementById("problem");

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;
let finalTranscript = "";
let startingText = "";

function voiceMessage(telugu, english) {
    voiceStatus.textContent =
        siteLanguage.value === "te" ? telugu : english;
}

if (!SpeechRecognition) {

    voiceBtn.addEventListener("click", function () {
        voiceMessage(
            "మీ బ్రౌజర్‌లో వాయిస్ సదుపాయం లేదు. దయచేసి Google Chrome ఉపయోగించండి.",
            "Voice recognition is not supported. Please use Google Chrome."
        );
    });

} else {

    recognition = new SpeechRecognition();

    // One listening session at a time
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    voiceBtn.addEventListener("click", function () {

        if (isListening) {
            recognition.stop();
            return;
        }

        finalTranscript = "";
        startingText = problem.value.trim();

        recognition.lang =
            document.getElementById("language").value;

        voiceMessage(
            "🎤 వింటున్నాను... మీ పంట సమస్య గురించి మాట్లాడండి.",
            "🎤 Listening... Speak about your crop problem."
        );

        try {
            recognition.start();
        } catch (error) {
            voiceMessage(
                "మైక్రోఫోన్ ప్రారంభం కాలేదు. మళ్లీ ప్రయత్నించండి.",
                "Could not start microphone. Please try again."
            );
        }
    });

    recognition.onstart = function () {
        isListening = true;

        voiceBtn.textContent =
            siteLanguage.value === "te"
                ? "⏹️ ఆపండి"
                : "⏹️ Stop";
    };

    recognition.onresult = function (event) {

        let interimTranscript = "";

        // Process only newly returned results
        for (let i = event.resultIndex; i < event.results.length; i++) {

            const resultItem = event.results[i];
            const spokenText = resultItem[0].transcript;

            if (resultItem.isFinal) {
                finalTranscript += spokenText + " ";
            } else {
                interimTranscript += spokenText;
            }
        }

        // Preview speech without repeatedly adding it
        const finalText = finalTranscript.trim();

        problem.value =
            startingText +
            (startingText && finalText ? " " : "") +
            finalText +
            (interimTranscript ? " " + interimTranscript : "");

        voiceMessage(
            "🎤 మీ మాటలు నమోదు అవుతున్నాయి...",
            "🎤 Your speech is being recognized..."
        );
    };

    recognition.onerror = function (event) {

        if (event.error === "not-allowed") {
            voiceMessage(
                "మైక్రోఫోన్ అనుమతి ఇవ్వండి.",
                "Please allow microphone access."
            );
        } else if (event.error === "no-speech") {
            voiceMessage(
                "మీ మాటలు వినబడలేదు. మళ్లీ ప్రయత్నించండి.",
                "No speech detected. Please try again."
            );
        } else if (event.error === "network") {
            voiceMessage(
                "ఇంటర్నెట్ కనెక్షన్‌ను తనిఖీ చేయండి.",
                "Please check your internet connection."
            );
        } else {
            voiceMessage(
                "వాయిస్ గుర్తించడంలో సమస్య వచ్చింది.",
                "There was a voice recognition problem."
            );
        }
    };

    recognition.onend = function () {

        isListening = false;

        // Save only final speech, never interim speech
        problem.value =
            startingText +
            (startingText && finalTranscript.trim() ? " " : "") +
            finalTranscript.trim();

        voiceBtn.textContent =
            siteLanguage.value === "te"
                ? "🎤 మాట్లాడండి"
                : "🎤 Speak";

        voiceMessage(
            "✅ మీ వాయిస్ నమోదు పూర్తయింది.",
            "✅ Voice input completed."
        );
    };
}


// Apply saved language after all elements are ready
updateLanguage(savedLanguage);


// 4. FARMER FORM SUBMISSION


/* =========================================
   4. RYTHU MITRA - REAL GEMINI AI CONNECTION
========================================= */

const farmerForm = document.getElementById("farmerForm");
const result = document.getElementById("result");

farmerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const lang = siteLanguage.value;
    const crop = document.getElementById("crop").value;
    const district = document.getElementById("district").value;
    const stage = document.getElementById("stage").value;
    const question = problem.value.trim();
    const image = cropImage.files[0];

    // Validate details
    if (!crop || !district) {
        result.textContent = lang === "te"
            ? "దయచేసి పంట మరియు జిల్లాను ఎంచుకోండి."
            : "Please select your crop and district.";
        return;
    }

    if (!question && !image) {
        result.textContent = lang === "te"
            ? "దయచేసి మీ సమస్యను వివరించండి లేదా పంట ఫోటోను అప్‌లోడ్ చేయండి."
            : "Please describe your problem or upload a crop photo.";
        return;
    }

    // Prepare data for Gemini
    const formData = new FormData();

    formData.append("language", lang);
    formData.append("crop", crop);
    formData.append("district", district);
    formData.append("stage", stage);
    formData.append("question", question);

    if (image) {
        formData.append("image", image);
    }

    // Show loading message
    result.textContent = lang === "te"
        ? "🌱 రైతు మిత్ర AI మీ సమస్యను విశ్లేషిస్తోంది..."
        : "🌱 Rythu Mitra AI is analysing your farming problem...";

    try {

        const response = await fetch("/api/ask", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI request failed.");
        }

        if (!data.answer) {
            throw new Error("AI returned an empty response.");
        }

        // Display AI response
        result.textContent = data.answer;

    } catch (error) {

        console.error("Rythu Mitra AI Error:", error);

        result.textContent = lang === "te"
            ? "క్షమించండి! AI తో కనెక్ట్ అవ్వలేకపోయాము. సర్వర్ మరియు API కీని తనిఖీ చేయండి."
            : "Sorry! Could not connect to AI. Please check your server and API key.";
    }

});



// =============================================
// 5. WEATHER INFORMATION (Open-Meteo)
// =============================================

const weatherDistrict = document.getElementById("weatherDistrict");
const weatherBtn = document.getElementById("weatherBtn");
const weatherStatus = document.getElementById("weatherStatus");
const weatherResult = document.getElementById("weatherResult");

// Approximate district-centre coordinates. Forecasts represent the nearby grid area,
// not an exact farm or village measurement.
const districtCoordinates = {
    "Alluri Sitharama Raju": [17.69, 82.99],
    "Anakapalli": [17.69, 83.00],
    "Anantapur": [14.68, 77.60],
    "Annamayya": [14.06, 78.75],
    "Bapatla": [15.90, 80.47],
    "Chittoor": [13.22, 79.10],
    "Dr. B.R. Ambedkar Konaseema": [16.57, 82.01],
    "East Godavari": [17.00, 81.80],
    "Eluru": [16.71, 81.10],
    "Guntur": [16.30, 80.44],
    "Kakinada": [16.99, 82.25],
    "Krishna": [16.17, 81.13],
    "Kurnool": [15.83, 78.04],
    "Manyam": [18.77, 83.43],
    "Markapuram": [15.74, 79.27],
    "Nandyal": [15.48, 78.48],
    "NTR": [16.52, 80.63],
    "Palnadu": [16.23, 79.75],
    "Parvathipuram Manyam": [18.77, 83.43],
    "Polavaram": [17.25, 81.65],
    "Prakasam": [15.50, 80.05],
    "Sri Potti Sriramulu Nellore": [14.45, 79.99],
    "Sri Sathya Sai": [14.17, 77.81],
    "Srikakulam": [18.30, 83.90],
    "Tirupati": [13.63, 79.42],
    "Visakhapatnam": [17.69, 83.22],
    "Vizianagaram": [18.11, 83.40],
    "West Godavari": [16.71, 81.10],
    "YSR Kadapa": [14.47, 78.82]
};

// Reuse the district list already present in the farmer form.
const farmerDistrict = document.getElementById("district");
if (farmerDistrict && weatherDistrict) {
    Array.from(farmerDistrict.options).forEach(option => {
        if (!option.value && !option.textContent.trim()) return;
        if (!option.textContent.trim() || !option.value && option.textContent.includes("ఎంచుకోండి")) return;
        const copy = document.createElement("option");
        copy.value = option.value || option.textContent.trim();
        copy.textContent = option.textContent.trim();
        weatherDistrict.appendChild(copy);
    });
}

function weatherText(te, en) {
    return siteLanguage.value === "te" ? te : en;
}

function getWeatherDescription(code) {
    const descriptions = {
        0: ["స్పష్టమైన ఆకాశం", "Clear sky", "☀️"],
        1: ["కొంతవరకు స్పష్టం", "Mainly clear", "🌤️"],
        2: ["పాక్షికంగా మేఘావృతం", "Partly cloudy", "⛅"],
        3: ["మేఘావృతం", "Overcast", "☁️"],
        45: ["పొగమంచు", "Fog", "🌫️"],
        48: ["పొగమంచు", "Depositing rime fog", "🌫️"],
        51: ["తేలికపాటి జల్లులు", "Light drizzle", "🌦️"],
        53: ["జల్లులు", "Drizzle", "🌦️"],
        55: ["బలమైన జల్లులు", "Dense drizzle", "🌧️"],
        61: ["తేలికపాటి వర్షం", "Slight rain", "🌦️"],
        63: ["మోస్తరు వర్షం", "Moderate rain", "🌧️"],
        65: ["భారీ వర్షం", "Heavy rain", "🌧️"],
        71: ["తేలికపాటి మంచు", "Slight snow", "🌨️"],
        73: ["మంచు", "Moderate snow", "🌨️"],
        75: ["భారీ మంచు", "Heavy snow", "❄️"],
        80: ["వర్షపు జల్లులు", "Rain showers", "🌦️"],
        81: ["మోస్తరు వర్షపు జల్లులు", "Moderate rain showers", "🌧️"],
        82: ["తీవ్రమైన వర్షపు జల్లులు", "Violent rain showers", "⛈️"],
        95: ["ఉరుములతో కూడిన వర్షం", "Thunderstorm", "⛈️"],
        96: ["వడగళ్లతో ఉరుములు", "Thunderstorm with hail", "⛈️"],
        99: ["భారీ వడగళ్లతో ఉరుములు", "Thunderstorm with heavy hail", "⛈️"]
    };
    return descriptions[code] || ["వాతావరణ సమాచారం", "Weather conditions", "🌡️"];
}

function escapeWeatherHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function formatWeatherDate(dateString) {
    // Treat the API date as a calendar date to avoid timezone shifting.
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat(siteLanguage.value === "te" ? "te-IN" : "en-IN", {
        weekday: "short", day: "numeric", month: "short"
    }).format(date);
}

function makeWeatherAlerts(daily) {
    const alerts = [];

    const rainChanceValues = (daily.precipitation_probability_max || [])
        .map(Number).filter(Number.isFinite);
    const rainfallValues = (daily.precipitation_sum || [])
        .map(Number).filter(Number.isFinite);
    const temperatureValues = (daily.temperature_2m_max || [])
        .map(Number).filter(Number.isFinite);
    const windValues = (daily.wind_speed_10m_max || [])
        .map(Number).filter(Number.isFinite);

    const maxRainChance = rainChanceValues.length ? Math.max(...rainChanceValues) : 0;
    const maxRainfall = rainfallValues.length ? Math.max(...rainfallValues) : 0;
    const maxTemperature = temperatureValues.length ? Math.max(...temperatureValues) : null;
    const maxWind = windValues.length ? Math.max(...windValues) : null;

    if (maxRainChance >= 60 || maxRainfall >= 5) {
        alerts.push({
            icon: "🌧️",
            title: weatherText("వర్ష సూచన", "Rain reminder"),
            message: weatherText(
                `రాబోయే 5 రోజులలో వర్ష అవకాశం ${Math.round(maxRainChance)}% వరకు ఉంది (అంచనా వర్షపాతం ${maxRainfall.toFixed(1)} mm). పొలంలో నీరు నిల్వ కాకుండా పారుదల మార్గాలను పరిశీలించండి.`,
                `Rain is possible in the next 5 days (up to ${Math.round(maxRainChance)}% chance; forecast rainfall ${maxRainfall.toFixed(1)} mm). Check field drainage and follow local weather advisories.`
            )
        });
    }

    if (maxTemperature !== null && maxTemperature >= 35) {
        alerts.push({
            icon: "🌡️",
            title: weatherText("అధిక ఉష్ణోగ్రత సూచన", "Heat reminder"),
            message: weatherText(
                `రాబోయే 5 రోజులలో గరిష్ఠ ఉష్ణోగ్రత ${Math.round(maxTemperature)}°C వరకు ఉండవచ్చు. నేల తేమను, పంట పరిస్థితిని గమనించి స్థానిక వ్యవసాయ అధికారుల సూచనలు పాటించండి.`,
                `Maximum temperature may reach ${Math.round(maxTemperature)}°C in the next 5 days. Monitor soil moisture and crop condition, and follow local agricultural guidance.`
            )
        });
    }

    if (maxWind !== null && maxWind >= 30) {
        alerts.push({
            icon: "💨",
            title: weatherText("బలమైన గాలి సూచన", "Strong-wind reminder"),
            message: weatherText(
                `రాబోయే 5 రోజులలో గాలి వేగం ${Math.round(maxWind)} km/h వరకు ఉండవచ్చు. పొలంలో ఉన్న ఎత్తైన మొక్కలు లేదా తాత్కాలిక మద్దతులను గమనించండి; స్థానిక సూచనలు పాటించండి.`,
                `Wind speed may reach ${Math.round(maxWind)} km/h in the next 5 days. Monitor tall crops and temporary supports, and follow local advisories.`
            )
        });
    }

    const heading = weatherText("వాతావరణ ఆధారిత వ్యవసాయ సూచనలు", "Weather-based farming reminders");
    const note = weatherText(
        "ఇవి వాతావరణ అంచనాల ఆధారంగా ఇచ్చే సాధారణ సూచనలు మాత్రమే; అధికారిక హెచ్చరికలు కావు.",
        "These are general forecast-based reminders, not official warnings."
    );

    if (alerts.length === 0) {
        return `
            <section class="weather-alerts" style="margin:18px 0;padding:16px;border:1px solid #d7e8d5;border-radius:12px;background:#f4faf2;">
                <h3 style="margin:0 0 10px;">${heading}</h3>
                <p style="margin:0 0 8px;">✅ ${weatherText(
                    "ప్రస్తుతం ఈ 5 రోజుల అంచనాలో ప్రత్యేక వర్షం, వేడి లేదా బలమైన గాలి సూచన లేదు. రోజువారీ అంచనాను గమనించండి.",
                    "No specific rain, heat, or strong-wind reminder was triggered by this 5-day forecast. Keep checking the daily forecast."
                )}</p>
                <small>${note}</small>
            </section>`;
    }

    const cards = alerts.map(alert => `
        <article style="padding:14px;border:1px solid #e5d9b8;border-radius:10px;background:#fffaf0;margin:10px 0;">
            <strong>${alert.icon} ${alert.title}</strong>
            <p style="margin:8px 0 0;">${alert.message}</p>
        </article>`).join("");

    return `
        <section class="weather-alerts" style="margin:18px 0;padding:16px;border:1px solid #eadfbd;border-radius:12px;background:#fffdf7;">
            <h3 style="margin:0 0 10px;">${heading}</h3>
            ${cards}
            <small>${note}</small>
        </section>`;
}

function makeWeatherAdvice(current, daily) {
    const rainChance = Math.max(...daily.precipitation_probability_max.filter(Number.isFinite), 0);
    const maxTemp = Math.max(...daily.temperature_2m_max.filter(Number.isFinite));
    const hasRain = daily.precipitation_sum.some(value => Number(value) >= 5);
    if (rainChance >= 60 || hasRain) {
        return weatherText(
            "రాబోయే రోజుల్లో వర్ష సూచన ఉంది. పొలంలో నీరు నిల్వ కాకుండా పారుదల మార్గాలను పరిశీలించండి. పనులు చేసే ముందు తాజా స్థానిక వాతావరణ హెచ్చరికలను చూడండి.",
            "Rain is possible in the coming days. Check field drainage and local weather alerts before planning field work."
        );
    }
    if (Number.isFinite(maxTemp) && maxTemp >= 35) {
        return weatherText(
            "రాబోయే రోజుల్లో ఉష్ణోగ్రతలు ఎక్కువగా ఉండవచ్చు. పంటకు నీటి అవసరాన్ని పొలం పరిస్థితి ఆధారంగా పరిశీలించండి; స్థానిక వ్యవసాయ అధికారుల సూచనలు పాటించండి.",
            "Hot conditions may occur in the coming days. Monitor crop water needs based on field conditions and follow local agricultural guidance."
        );
    }
    return weatherText(
        "వాతావరణాన్ని రోజూ గమనించండి. నీరు పెట్టడం మరియు పొలం పనులను పంట దశ, నేల తేమ, స్థానిక అధికారిక సూచనల ఆధారంగా నిర్ణయించండి.",
        "Keep checking the forecast. Plan irrigation and field work according to crop stage, soil moisture and local official advisories."
    );
}

async function loadDistrictWeather() {
    const district = weatherDistrict.value;
    if (!district) {
        weatherStatus.textContent = weatherText("దయచేసి జిల్లాను ఎంచుకోండి.", "Please select a district.");
        weatherResult.innerHTML = "";
        return;
    }

    const coordinates = districtCoordinates[district];
    if (!coordinates) {
        weatherStatus.textContent = weatherText("ఈ జిల్లాకు వాతావరణ స్థానం అందుబాటులో లేదు.", "Weather location is not available for this district yet.");
        return;
    }

    weatherBtn.disabled = true;
    weatherStatus.textContent = weatherText("🌦️ వాతావరణ సమాచారం తీసుకుంటున్నాం...", "🌦️ Loading weather information...");
    weatherResult.innerHTML = "";

    try {
        const params = new URLSearchParams({
            latitude: coordinates[0],
            longitude: coordinates[1],
            current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
            daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max",
            timezone: "Asia/Kolkata",
            forecast_days: "5"
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
        if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
        const data = await response.json();
        if (!data.current || !data.daily || !Array.isArray(data.daily.time) || data.daily.time.length !== 5) {
            throw new Error("Weather response was incomplete.");
        }

        const current = data.current;
        const daily = data.daily;
        const condition = getWeatherDescription(current.weather_code);
        const lang = siteLanguage.value;
        const dayCards = daily.time.map((date, index) => {
            const dayCondition = getWeatherDescription(daily.weather_code[index]);
            const rain = daily.precipitation_probability_max[index];
            return `
                <div class="weather-day">
                    <strong>${escapeWeatherHTML(formatWeatherDate(date))}</strong>
                    <div class="weather-day-icon">${dayCondition[2]}</div>
                    <small>${lang === "te" ? dayCondition[0] : dayCondition[1]}</small>
                    <strong>${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°C</strong>
                    <small>${weatherText("వర్ష అవకాశం", "Rain chance")}: ${rain == null ? "—" : `${Math.round(rain)}%`}</small>
                    <small>${weatherText("వర్షపాతం", "Rainfall")}: ${daily.precipitation_sum[index] == null ? "—" : `${daily.precipitation_sum[index]} mm`}</small>
                </div>`;
        }).join("");

        const updatedTime = current.time ? new Date(current.time).toLocaleString(lang === "te" ? "te-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";
        weatherResult.innerHTML = `
            <div class="weather-current">
                <div class="weather-current-top">
                    <div>
                        <div class="weather-condition">${escapeWeatherHTML(district)}</div>
                        <div>${condition[2]} ${lang === "te" ? condition[0] : condition[1]}</div>
                        <div class="weather-temp">${Math.round(current.temperature_2m)}°C</div>
                        <small>${weatherText("అనుభూతి ఉష్ణోగ్రత", "Feels like")}: ${Math.round(current.apparent_temperature)}°C</small>
                    </div>
                    <div>${updatedTime ? `${weatherText("చివరిగా నవీకరించబడింది", "Updated")}: ${escapeWeatherHTML(updatedTime)}` : ""}</div>
                </div>
                <div class="weather-metrics">
                    <div class="weather-metric">💧 ${weatherText("తేమ", "Humidity")}<strong>${current.relative_humidity_2m}%</strong></div>
                    <div class="weather-metric">💨 ${weatherText("గాలి వేగం", "Wind speed")}<strong>${current.wind_speed_10m} km/h</strong></div>
                    <div class="weather-metric">🌧️ ${weatherText("ప్రస్తుత వర్షపాతం", "Current precipitation")}<strong>${current.precipitation} mm</strong></div>
                </div>
            </div>
            <h3 class="weather-forecast-title">${weatherText("5 రోజుల వాతావరణ అంచనా", "5-day weather forecast")}</h3>
            <div class="weather-forecast">${dayCards}</div>
            ${makeWeatherAlerts(daily)}
            <div class="weather-advice"><strong>${weatherText("వ్యవసాయ సూచన", "Farming note")}</strong><br>${makeWeatherAdvice(current, daily)}</div>
        `;
        weatherStatus.textContent = weatherText("✅ వాతావరణ సమాచారం విజయవంతంగా పొందబడింది.", "✅ Weather information loaded successfully.");
    } catch (error) {
        console.error("Weather error:", error);
        weatherStatus.textContent = weatherText(
            "వాతావరణ సమాచారం పొందలేకపోయాము. ఇంటర్నెట్ కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.",
            "Could not load weather. Check your internet connection and try again."
        );
    } finally {
        weatherBtn.disabled = false;
    }
}

if (weatherBtn) weatherBtn.addEventListener("click", loadDistrictWeather);

// Keep weather labels in the selected language when the user switches languages.
if (weatherDistrict && farmerDistrict) {
    weatherDistrict.addEventListener("change", () => {
        weatherStatus.textContent = "";
    });
}


// =============================================
// 6. CROP AGE-BASED CALENDAR AND AI GUIDANCE
// =============================================

const cropCalendarForm = document.getElementById("cropCalendarForm");
const calendarCrop = document.getElementById("calendarCrop");
const calendarOtherCrop = document.getElementById("calendarOtherCrop");
const calendarDistrict = document.getElementById("calendarDistrict");
const cropStartDate = document.getElementById("cropStartDate");
const calendarSubmit = document.getElementById("calendarSubmit");
const calendarStatus = document.getElementById("calendarStatus");
const calendarResult = document.getElementById("calendarResult");
const cropTimeline = document.getElementById("cropTimeline");

// A visual overview of the usual crop journey. It deliberately does not
// assign fixed day ranges because growth timing varies by crop and season.
function showCropTimeline(ageDays, startDate, lang, answer) {
    if (!cropTimeline) return;

    const isTelugu = lang === "te";
    const stages = isTelugu
        ? [
            ["విత్తడం / నాటడం", "పంట ప్రారంభించిన తేదీ"],
            ["మొలక / స్థాపన", "మొలకలు రావడం లేదా నారు స్థిరపడటం"],
            ["ఆకులు మరియు కాండం పెరుగుదల", "మొక్క పెరుగుదల మరియు బలపడటం"],
            ["పూత / కాయ లేదా గింజ అభివృద్ధి", "పంటను బట్టి పునరుత్పత్తి దశ"],
            ["పక్వం / కోత", "పంట రకం మరియు పరిస్థితులను బట్టి కోత సమయం"]
        ]
        : [
            ["Sowing / planting", "The date the crop was started"],
            ["Germination / establishment", "Seed emergence or transplant establishment"],
            ["Vegetative growth", "Leaf, stem and plant development"],
            ["Flowering / fruit or grain development", "The reproductive stage, depending on the crop"],
            ["Maturity / harvest", "Harvest timing depends on crop and field conditions"]
        ];

    // Read the AI's explicit stage estimate (1-5); do not guess from age alone.
    const stageMatch = String(answer || "").match(/\[CROP_STAGE\s*:\s*([1-5])\]/i);
    const currentStage = stageMatch ? Number(stageMatch[1]) : null;
    const heading = isTelugu ? "🌱 మీ పంట ప్రయాణం" : "🌱 Your Crop Growth Journey";
    const ageLabel = isTelugu ? `ఈ రోజు: ${ageDays} రోజుల పంట` : `Today: ${ageDays} days after sowing / transplanting`;
    const note = isTelugu
        ? (currentStage === null
            ? "గమనిక: ఇవి సాధారణ పంట దశలు మాత్రమే. AI ప్రస్తుత దశను స్పష్టంగా గుర్తించలేకపోయింది; అందువల్ల మొదటి దశ మాత్రమే పూర్తయినట్లు చూపించాం. ఖచ్చితమైన దశ కోసం స్థానిక వ్యవసాయ నిపుణుడిని సంప్రదించండి. పంట రకం, సీజన్ మరియు పరిస్థితులపై సమయం మారుతుంది."
            : "గమనిక: ప్రస్తుత దశ AI అంచనా మాత్రమే. ఇవి సాధారణ పంట దశలు; ప్రతి దశకు ఖచ్చితమైన రోజులు నిర్ణయించలేదు. పంట రకం, సీజన్ మరియు స్థానిక పరిస్థితులపై సమయం మారుతుంది.")
        : (currentStage === null
            ? "Note: These are general crop stages. The AI did not identify a clear current stage, so only planting is marked completed. Ask a local agriculture expert to confirm the stage. Timing varies with crop variety, season and field conditions."
            : "Note: The current stage is an AI estimate. These are general crop stages, not fixed day ranges. Timing varies with crop variety, season and local conditions.");

    cropTimeline.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = heading;
    const age = document.createElement("p");
    age.className = "timeline-age";
    age.textContent = ageLabel;
    const track = document.createElement("ol");
    track.className = "timeline-track";

    stages.forEach(([name, description], index) => {
        const item = document.createElement("li");
        const stageNumber = index + 1;
        let status = "upcoming";
        if (currentStage !== null) {
            status = stageNumber < currentStage ? "completed" : stageNumber === currentStage ? "current" : "upcoming";
        } else if (stageNumber === 1 && ageDays > 0) {
            status = "completed";
        }
        item.className = `timeline-step timeline-${status}`;
        const number = document.createElement("span");
        number.className = "timeline-number";
        number.textContent = String(stageNumber);
        const stageName = document.createElement("strong");
        stageName.textContent = name;
        const detail = document.createElement("span");
        detail.className = "timeline-description";
        detail.textContent = description;
        const statusLabel = document.createElement("span");
        statusLabel.className = "timeline-status";
        statusLabel.textContent = isTelugu
            ? (status === "completed" ? "పూర్తయింది" : status === "current" ? "ప్రస్తుత అంచనా దశ" : "తదుపరి దశ")
            : (status === "completed" ? "Completed" : status === "current" ? "Estimated current stage" : "Upcoming");
        item.append(number, stageName, detail, statusLabel);
        track.append(item);
    });

    const noteEl = document.createElement("p");
    noteEl.className = "timeline-note";
    noteEl.textContent = note;
    cropTimeline.append(title, age, track, noteEl);
    cropTimeline.hidden = false;
}

// Prevent selecting a date later than today, using the device's local date.
function getLocalDateInputValue() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

if (cropStartDate) {
    cropStartDate.max = getLocalDateInputValue();
}

if (calendarCrop && calendarOtherCrop) {
    calendarCrop.addEventListener("change", () => {
        const isOther = calendarCrop.value === "Other";
        calendarOtherCrop.required = isOther;
        calendarOtherCrop.disabled = !isOther;
        if (!isOther) calendarOtherCrop.value = "";
    });
    calendarOtherCrop.disabled = true;
}

function getCropAgeInDays(dateValue) {
    const [year, month, day] = dateValue.split("-").map(Number);
    const start = Date.UTC(year, month - 1, day);
    const todayParts = getLocalDateInputValue().split("-").map(Number);
    const today = Date.UTC(todayParts[0], todayParts[1] - 1, todayParts[2]);
    return Math.floor((today - start) / 86400000);
}

if (cropCalendarForm) {
    cropCalendarForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const lang = siteLanguage.value;
        const selectedCrop = calendarCrop.value;
        const cropName = selectedCrop === "Other"
            ? calendarOtherCrop.value.trim()
            : selectedCrop;
        const districtName = calendarDistrict.value;
        const startDate = cropStartDate.value;

        if (!selectedCrop || !cropName || !districtName || !startDate) {
            calendarStatus.textContent = lang === "te"
                ? "దయచేసి అన్ని వివరాలు నమోదు చేయండి."
                : "Please complete all the fields.";
            return;
        }

        if (startDate > getLocalDateInputValue()) {
            calendarStatus.textContent = lang === "te"
                ? "భవిష్యత్తు తేదీ ఎంచుకోలేరు. సరైన తేదీ నమోదు చేయండి."
                : "A future date is not allowed. Please enter a valid date.";
            return;
        }

        const ageDays = getCropAgeInDays(startDate);
        const formattedDate = new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", {
            day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
        }).format(new Date(`${startDate}T00:00:00Z`));

        const prompt = lang === "te"
            ? `రైతు తన ${cropName} పంటను ${formattedDate} నాడు విత్తాడు లేదా నాటాడు. ఈ రోజు నుండి లెక్కిస్తే పంట వయస్సు ${ageDays} రోజులు. జిల్లా: ${districtName}, ఆంధ్రప్రదేశ్. ఈ పంట వయస్సు ఆధారంగా ప్రస్తుతానికి అనుకూలమైన సాధారణ వ్యవసాయ క్యాలెండర్ మరియు తదుపరి సూచనలు తెలుగులో ఇవ్వండి. ముందుగా పంట వయస్సు, సాధ్యమైన పెరుగుదల దశను చెప్పండి. తర్వాత ఇప్పుడు చేయాల్సిన పనులు, వచ్చే 1-2 వారాల్లో గమనించాల్సిన విషయాలు, నీటి నిర్వహణపై సాధారణ సూచనలు, తెగుళ్లు/వ్యాధుల పరిశీలన, తదుపరి ముఖ్యమైన దశలను వేర్వేరుగా ఇవ్వండి. పంట రకం/విత్తన రకం, సీజన్, నేల, నీటి వనరు తెలియవని స్పష్టంగా చెప్పండి; అందువల్ల దశ అంచనా మాత్రమే అని తెలియజేయండి. ఖచ్చితమైన ఎరువు లేదా పురుగుమందు మోతాదులు, రసాయన మిశ్రమాలు సూచించవద్దు. అవసరమైతే స్థానిక వ్యవసాయ అధికారి లేదా KVKని సంప్రదించమని చెప్పండి. తెలియని వివరాలను కల్పించవద్దు. చివరగా తప్పనిసరిగా ఈ ఖచ్చితమైన గుర్తును ఇవ్వండి: [CROP_STAGE: N]. N స్థానంలో అంచనా ప్రస్తుత దశ సంఖ్య 1 నుంచి 5 వరకు పెట్టండి (1=విత్తడం/నాటడం, 2=మొలక/స్థాపన, 3=ఆకులు/కాండం పెరుగుదల, 4=పూత/కాయ/గింజ అభివృద్ధి, 5=పక్వం/కోత). దశను నమ్మకంగా అంచనా వేయలేకపోతే [CROP_STAGE: 1] ఇవ్వండి.`
            : `A farmer sowed or transplanted ${cropName} on ${formattedDate}. The crop is ${ageDays} days old as of today. District: ${districtName}, Andhra Pradesh. Give a practical, general crop-age-based calendar and next-step guidance in English. First state the crop age and likely growth stage. Then give separate sections for tasks to consider now, what to monitor over the next 1-2 weeks, general water-management considerations, pest/disease scouting, and the next important crop stages. Clearly state that variety, season, soil and irrigation details are unknown, so the stage is only an estimate. Do not give exact fertilizer or pesticide dosages, chemical mixtures, or unsupported treatment instructions. Recommend checking with the local agriculture officer or KVK when needed. Do not invent missing details. End with this exact marker: [CROP_STAGE: N]. Replace N with the estimated current stage number from 1 to 5 (1=planting, 2=germination/establishment, 3=vegetative growth, 4=flowering/fruit/grain development, 5=maturity/harvest). If you cannot estimate the stage confidently, use [CROP_STAGE: 1].`;

        const formData = new FormData();
        formData.append("language", lang);
        formData.append("crop", cropName);
        formData.append("district", districtName);
        formData.append("stage", `${ageDays} days after sowing/transplanting; estimate stage from crop age`);
        formData.append("question", prompt);

        calendarSubmit.disabled = true;
        calendarStatus.textContent = lang === "te"
            ? "🌱 మీ పంట వయస్సుకు తగిన సూచనలు సిద్ధం చేస్తున్నాం..."
            : "🌱 Preparing guidance for your crop age...";
        calendarResult.textContent = "";

        try {
            const response = await fetch("/api/ask", { method: "POST", body: formData });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not get crop guidance.");
            if (!data.answer) throw new Error("AI returned an empty response.");

            const heading = lang === "te"
                ? `🌾 ${cropName} — ${ageDays} రోజుల పంట`
                : `🌾 ${cropName} — ${ageDays}-day-old crop`;
            const cleanAnswer = String(data.answer).replace(/\s*\[CROP_STAGE\s*:\s*[1-5]\]\s*/i, "").trim();
            calendarResult.textContent = `${heading}\n${cleanAnswer}`;
            showCropTimeline(ageDays, startDate, lang, data.answer);
            calendarStatus.textContent = lang === "te"
                ? "✅ మీ పంట సూచనలు సిద్ధంగా ఉన్నాయి."
                : "✅ Your crop guidance is ready.";
        } catch (error) {
            console.error("Crop calendar error:", error);
            calendarStatus.textContent = lang === "te"
                ? "సూచనలు పొందలేకపోయాము. సర్వర్ నడుస్తోందో లేదో చూసి మళ్లీ ప్రయత్నించండి."
                : "Could not get guidance. Check that the server is running and try again.";
        } finally {
            calendarSubmit.disabled = false;
        }
    });
}
