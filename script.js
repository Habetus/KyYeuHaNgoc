
// =====================================
// ĐỔI NỘI DUNG Ở ĐÂY
// =====================================

const NEN = "nen.jpg";
const NHAC = "nhac.mp3";
const TO_NHAC = 0.3;

const questions = [
    {
        title: "MANH MỐI 1",
        content: `
            <p>Hãy giải bài toán sau:</p>
            <h2>log₂(x - 1) = 0</h2>
            <p>Hãy tìm x</p>
        `,
        answer: "2"
    },
    {
        title: "MANH MỐI 2",
        content: `
            <p>Hãy giải bài toán sau:</p>
            <p>Hà có một số đặc biệt trong tháng đầu tiên của năm, số đó được tính theo công thức:</p>

            <div class="math-formula">
                <span>∫</span>
                <span class="limits">
                    <span>1</span>
                    <span>0</span>
                </span>
                <span class="integrand">(3x² - 2x) dx + 1</span>
            </div>

            <p>Hãy tìm con số đó</p>
        `,
        answer: "1"
    },
    {
        title: "MANH MỐI 3",
        content: `
            <p>Một vật chuyển động thẳng có phương trình tọa độ theo thời gian:</p>

            <h2>s(t) = t² + 3t</h2>

            <p>
                Trong đó s tính bằng mét và t tính bằng giây.
            </p>

            <p>
                Vận tốc tức thời của vật tại thời điểm t = 2
                được xác định bằng đạo hàm của hàm tọa độ.
            </p>

            <p>Hãy tính giá trị:</p>

            <h2>2020 + s'(2)</h2>
        `,
        answer: "2027"
    }
];

let currentQuestion = 0;

const SAI = [
    "Sai!",
    "sắp thi đại học rồi mà ri à????"
];

// Ảnh tròn bay lên
const photoList = [
    "bb1.jpg",
    "bb2.jpg",
    "bb3.jpg",
    "bb4.jpg",
    "bb5.jpg",
    "bb6.jpg"
];

// Âm lượng nhạc thiệp
const TO_NHAC_THIEP = 0.7;


// =====================================
// KHAI BÁO
// =====================================

const $ = id => document.getElementById(id);

const transitionOverlay = $("transitionOverlay");
const tv = document.querySelector(".tv");
const sc = $("screen");
const ui = $("ui");
const scene = $("newScene");

const g = $("noise").getContext("2d");
const img = g.createImageData(240, 180);

const letterMusic = $("letterMusic");
const photoContainer = $("floatingPhotos");
const fireworksCanvas = $("fireworksCanvas");
const ctx = fireworksCanvas.getContext("2d");

let on = false;
let timer = null;
let ac = null;
let vol = null;
let muted = false;

let turn = [0, 0];

let photoInterval = null;
let fireworkInterval = null;

let musicFadeInterval = null;
let musicStarted = false;
let effectsStarted = false;

let particles = [];


// =====================================
// HIỆU ỨNG NHIỄU TIVI
// =====================================

function draw(t) {
    const d = img.data;
    const band = (t / 12) % 240 - 30;

    for (let y = 0, i = 0; y < 180; y++) {
        const b = Math.abs(y - band) < 14 ? 60 : 0;

        for (let x = 0; x < 240; x++, i += 4) {
            d[i] = d[i + 1] = d[i + 2] =
                Math.random() * 190 + b;

            d[i + 3] = 255;
        }
    }

    g.putImageData(img, 0, 0);

    requestAnimationFrame(draw);
}

requestAnimationFrame(draw);


// =====================================
// ÂM THANH TIVI
// =====================================

const bgm = new Audio(NHAC);

bgm.loop = true;
bgm.volume = TO_NHAC;

sc.style.setProperty(
    "--tv-background",
    `url("${NEN}")`
);

let lofi = false;

function music() {
    if (!on) {
        bgm.pause();
        return;
    }

    if (!lofi && ac && location.protocol !== "file:") {
        const f = ac.createBiquadFilter();

        f.type = "lowpass";
        f.frequency.value = 2500;

        ac.createMediaElementSource(bgm)
            .connect(f)
            .connect(ac.destination);

        lofi = true;
    }

    bgm.play().catch(() => { });
}

function level(v) {
    if (vol) {
        vol.gain.value = muted || !on ? 0 : v;
    }
}

function audio() {
    if (ac) {
        return ac.resume();
    }

    const A = window.AudioContext || window.webkitAudioContext;

    if (!A) return;

    ac = new A();

    const buf = ac.createBuffer(
        1,
        ac.sampleRate * 2,
        ac.sampleRate
    );

    const c = buf.getChannelData(0);

    for (let i = 0; i < c.length; i++) {
        c[i] = Math.random() * 2 - 1;
    }

    const s = ac.createBufferSource();

    s.buffer = buf;
    s.loop = true;

    vol = ac.createGain();

    s.connect(vol).connect(ac.destination);
    s.start();
}


// =====================================
// CÂU HỎI TOÁN
// =====================================

function question() {
    sc.classList.remove("result");
    sc.classList.add("dim");

    level(0.008);

    const q = questions[currentQuestion];

    ui.innerHTML = `
        <h1>${q.title}</h1>

        ${q.content}

        <input
            id="a"
            inputmode="numeric"
            placeholder="Nhập đáp án..."
            aria-label="Đáp án"
        >

        <button id="ok">Trả lời</button>
    `;

    const check = () => {
        const v = $("a").value.trim();

        if (v) {
            card(v === q.answer);
        }
    };

    $("ok").onclick = check;

    $("a").onkeydown = e => {
        if (e.key === "Enter") {
            check();
        }
    };
}


// =====================================
// HIỂN THỊ KẾT QUẢ ĐÚNG / SAI
// =====================================

function card(right) {
    clearTimeout(timer);

    sc.classList.add("result");
    sc.classList.remove("dim");

    level(0);

    if (right) {
        const isLast =
            currentQuestion === questions.length - 1;

        ui.innerHTML = `
            <div class="card good">
                <h1>CHÍNH XÁC!!!</h1>

                <p>
                    ${isLast
                ? "Bạn đã hoàn thành cả 3 thử thách!"
                : "Tuyệt vời! Cùng đến với câu tiếp theo nhé."
            }
                </p>

                <button id="next">
                    ${isLast ? "MỞ THIỆP" : "CÂU TIẾP THEO"}
                </button>
            </div>
        `;

        $("next").onclick = () => {
            if (isLast) {
                openLetter();
            } else {
                currentQuestion++;
                question();
            }
        };

    } else {
        ui.innerHTML = `
            <div class="card bad">
                <h1>${SAI[0]}</h1>

                <p>${SAI[1]}</p>

                <button id="again">Thử lại</button>
            </div>
        `;

        $("again").onclick = question;
    }
}


// =====================================
// NHẠC RIÊNG CHO THIỆP
// =====================================

letterMusic.loop = true;
letterMusic.volume = 0;

function startLetterMusic() {
    if (musicStarted) return;

    musicStarted = true;

    letterMusic.volume = 0;
    letterMusic.muted = muted;

    letterMusic.play().catch(error => {
        console.log("Không thể phát nhạc thiệp:", error);
        musicStarted = false;
    });
}

function fadeInLetterMusic() {
    clearInterval(musicFadeInterval);

    let volume = 0;

    musicFadeInterval = setInterval(() => {
        volume += 0.02;

        if (volume >= TO_NHAC_THIEP) {
            volume = TO_NHAC_THIEP;
            clearInterval(musicFadeInterval);
        }

        letterMusic.volume = muted ? 0 : volume;
    }, 100);
}


// =====================================
// ẢNH TRÒN BAY LÊN
// =====================================

function createFloatingPhoto() {
    if (!photoContainer || photoList.length === 0) return;

    const bubble = document.createElement("div");
    bubble.className = "floating-photo";

    const photo = document.createElement("img");

    photo.src = "./" + photoList[
        Math.floor(Math.random() * photoList.length)
    ];

    photo.alt = "Ảnh kỷ yếu";

    const size = 75 + Math.random() * 65;
    const left = Math.random() * 100;
    const duration = 10 + Math.random() * 7;
    const drift = (Math.random() - 0.5) * 180;

    bubble.style.left = left + "%";

    bubble.style.setProperty("--size", size + "px");
    bubble.style.setProperty("--duration", duration + "s");
    bubble.style.setProperty("--drift", drift + "px");

    bubble.appendChild(photo);
    photoContainer.appendChild(bubble);

    photo.addEventListener("error", () => {
        bubble.remove();
    });

    bubble.addEventListener("animationend", e => {
        if (e.animationName === "floatUp") {
            bubble.remove();
        }
    });
}

function startFloatingPhotos() {
    if (photoInterval) return;

    createFloatingPhoto();

    photoInterval = setInterval(() => {
        createFloatingPhoto();
    }, 900);
}


// =====================================
// PHÁO HOA
// =====================================

function resizeFireworks() {
    if (!fireworksCanvas) return;

    const rect = fireworksCanvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const ratio = window.devicePixelRatio || 1;

    fireworksCanvas.width = rect.width * ratio;
    fireworksCanvas.height = rect.height * ratio;

    ctx.setTransform(
        ratio, 0,
        0, ratio,
        0, 0
    );
}

window.addEventListener("resize", resizeFireworks);


function createFirework() {
    const rect = fireworksCanvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = Math.random() * rect.width;
    const y = 50 + Math.random() * rect.height * 0.55;

    const color = [
        "#ffdc70",
        "#ff6688",
        "#75dfff",
        "#c89bff",
        "#ffffff"
    ][Math.floor(Math.random() * 5)];

    for (let i = 0; i < 55; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3.5;

        particles.push({
            x,
            y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            alpha: 1,
            color,

            radius: 1 + Math.random() * 2
        });
    }
}


function animateFireworks() {
    if (!effectsStarted) return;

    const rect = fireworksCanvas.getBoundingClientRect();

    ctx.clearRect(0, 0, rect.width, rect.height);

    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;

        p.vy += 0.025;
        p.alpha -= 0.012;

        if (p.alpha <= 0) return false;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        return true;
    });

    ctx.globalAlpha = 1;

    requestAnimationFrame(animateFireworks);
}


function startFireworks() {
    if (fireworkInterval) return;

    resizeFireworks();

    createFirework();

    fireworkInterval = setInterval(() => {
        createFirework();
    }, 1300);

    animateFireworks();
}


// =====================================
// KHỞI ĐỘNG TOÀN BỘ HIỆU ỨNG THIỆP
// =====================================

function startLetterEffects() {
    if (effectsStarted) return;

    effectsStarted = true;

    resizeFireworks();

    startFireworks();
    startFloatingPhotos();

    fadeInLetterMusic();
}


// =====================================
// CHUYỂN SANG MÀN HÌNH THIỆP
// =====================================

function openLetter() {

    // Khởi động nhạc trong thao tác nhấn của người dùng
    startLetterMusic();

    // Dừng nhạc tivi và âm thanh nhiễu
    bgm.pause();
    level(0);

    // Làm mờ giao diện tivi
    tv.classList.add("fade-out");

    // Phủ đen toàn màn hình
    transitionOverlay.classList.add("black");

    // Chờ hiệu ứng chuyển cảnh
    setTimeout(() => {

        // Ẩn giao diện tivi
        tv.style.display = "none";

        // Hiện màn hình thiệp
        scene.style.display = "flex";

        // Đợi trình duyệt cập nhật kích thước
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {

                // Hiện thiệp
                scene.classList.add("show");

                // Khởi động hiệu ứng thiệp
                startLetterEffects();

                // Bỏ lớp phủ đen
                transitionOverlay.classList.remove("black");

            });
        });

    }, 1300);
}


// =====================================
// NÚT BẬT / TẮT TIVI
// =====================================

$("power").onclick = e => {

    on = !on;

    clearTimeout(timer);

    audio();

    e.target.style.transform =
        `rotate(${turn[0] += on ? 90 : -90}deg)`;

    sc.classList.remove("dim");

    sc.classList.toggle("on", on);

    ui.innerHTML = "";

    level(.1);

    if (on) {

        timer = setTimeout(() => {
            music();
            question();
        }, 1500);

    } else {

        bgm.pause();

    }
};


// =====================================
// NÚT TẮT / BẬT TIẾNG
// =====================================

$("vol").onclick = e => {

    muted = !muted;

    bgm.muted = muted;
    letterMusic.muted = muted;

    e.target.textContent =
        muted ? "Bật tiếng" : "Tắt tiếng";

    e.target.style.transform =
        `rotate(${turn[1] += muted ? -90 : 90}deg)`;

    if (sc.classList.contains("dim")) {
        level(.008);
    } else if (sc.classList.contains("result")) {
        level(0);
    } else {
        level(.1);
    }

    if (!muted && musicStarted) {
        letterMusic.volume = TO_NHAC_THIEP;
    }
};


// =====================================
// MÀN HÌNH BAN ĐẦU
// =====================================

ui.innerHTML = "<h1>Chạm vào màn hình để bật tivi</h1>";

sc.onclick = () => {

    if (!on) {
        $("power").click();
    }

};


// =====================================
// THỜI GIAN HIỆN TẠI
// =====================================

function updateCurrentTime() {
    const now = new Date();

    $("currentDate").textContent = now.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Ho_Chi_Minh"
    });

    $("currentClock").textContent = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Asia/Ho_Chi_Minh"
    });
}

updateCurrentTime();
setInterval(updateCurrentTime, 1000);


// =====================================
// ĐỒNG HỒ ĐẾM NGƯỢC
// =====================================

const targetDate = new Date("2027-01-02T09:30:00+07:00").getTime();

let countdownInterval;

function updateCountdown() {
    const distance = targetDate - Date.now();

    if (distance <= 0) {
        $("countdown").innerHTML = "ĐÃ ĐẾN NGÀY HẸN! ❤️";
        clearInterval(countdownInterval);
        return;
    }

    $("days").textContent = String(Math.floor(distance / 86400000)).padStart(2, "0");
    $("hours").textContent = String(Math.floor(distance / 3600000) % 24).padStart(2, "0");
    $("minutes").textContent = String(Math.floor(distance / 60000) % 60).padStart(2, "0");
    $("seconds").textContent = String(Math.floor(distance / 1000) % 60).padStart(2, "0");
}

updateCountdown();
countdownInterval = setInterval(updateCountdown, 1000);